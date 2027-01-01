
const Agent = require("../models/Agent");
const Chatbot = require("../models/Chatbot");
const Conversation = require("../models/Conversation");
const {
    notifyAssignment
} = require("../utils/socketEvents");


const assignAgent = async (conversationId) => {

    // Step 1: Find the conversation

    const conversation = await Conversation.findById(
        conversationId
    );

    if (!conversation) {
        throw new Error("Conversation not found");
    }


    // Step 2: Prevent duplicate assignment

    if (conversation.status !== "waiting_for_agent") {

        return {
            assigned: conversation.status === "assigned",
            agentId: conversation.assignedAgent,
            status: conversation.status
        };

    }


    // Step 3: Find the chatbot

    const chatbot = await Chatbot.findById(
        conversation.chatbot
    );

    if (!chatbot) {
        throw new Error("Chatbot not found");
    }


    // Step 4: Find eligible agents

    const eligibility = {

        company: chatbot.company,

        chatbots: chatbot._id,

        isActive: true,

        availability: "online",

        $expr: {
            $lt: ["$activeChats", "$maxChats"]
        }

    };


    const agents = await Agent.find(eligibility);


    // Step 5: Sort agents by utilization

    agents.sort((a, b) => {

        const loadA = a.activeChats / a.maxChats;

        const loadB = b.activeChats / b.maxChats;

        if (loadA !== loadB) {
            return loadA - loadB;
        }

        const timeA = a.lastAssignedAt
            ? new Date(a.lastAssignedAt).getTime()
            : 0;

        const timeB = b.lastAssignedAt
            ? new Date(b.lastAssignedAt).getTime()
            : 0;

        return timeA - timeB ||
            String(a._id).localeCompare(String(b._id));

    });


    // Step 6: Attempt to reserve an agent

    for (const agent of agents) {

        const reservedAgent = await Agent.findOneAndUpdate(

            {
                _id: agent._id,
                ...eligibility
            },

            {
                $inc: {
                    activeChats: 1
                },

                $set: {
                    lastAssignedAt: new Date()
                }
            },

            {
                new: true
            }

        );


        // Agent may have become unavailable

        if (!reservedAgent) {
            continue;
        }


        let updatedConversation;

        try {

            // Step 7: Assign conversation

            updatedConversation =
                await Conversation.findOneAndUpdate(

                    {
                        _id: conversationId,
                        status: "waiting_for_agent",
                        assignedAgent: null
                    },

                    {
                        $set: {
                            assignedAgent: reservedAgent._id,
                            status: "assigned",
                            assignedAt: new Date()
                        }
                    },

                    {
                        new: true
                    }

                );

        } catch (error) {

            // Release reserved capacity on failure

            await Agent.updateOne(

                {
                    _id: reservedAgent._id,
                    activeChats: { $gt: 0 }
                },

                {
                    $inc: { activeChats: -1 }
                }

            );

            throw error;

        }


        if (!updatedConversation) {

            // Another request may have assigned it

            await Agent.updateOne(

                {
                    _id: reservedAgent._id,
                    activeChats: { $gt: 0 }
                },

                {
                    $inc: { activeChats: -1 }
                }

            );

            const current =
                await Conversation.findById(conversationId);

            return {
                assigned: current?.status === "assigned",
                agentId: current?.assignedAgent || null,
                status: current?.status || "not_found"
            };

        }
        await notifyAssignment(
    updatedConversation._id
);

        return {

            assigned: true,

            status: "assigned",

            agentId: reservedAgent._id,

            agentName: reservedAgent.name,

            activeChats: reservedAgent.activeChats,

            maxChats: reservedAgent.maxChats

        };

    }


    // Step 8: No eligible agent available

    const current =
        await Conversation.findById(conversationId);

    return {

        assigned: current?.status === "assigned",

        status: current?.status || "not_found",

        agentId: current?.assignedAgent || null,

        message: current?.status === "waiting_for_agent"
            ? "No available agent. Conversation is waiting."
            : "Conversation status changed."

    };

};
const releaseAgent = async (agentId) => {

    if (!agentId) {
        return null;
    }

    return await Agent.findOneAndUpdate(

        {
            _id: agentId,
            activeChats: { $gt: 0 }
        },

        {
            $inc: {
                activeChats: -1
            }
        },

        {
            new: true
        }

    );

};

const processWaitingQueue = async (companyId) => {

    const chatbots = await Chatbot.find({

        company: companyId,

        status: "active"

    }).select("_id");


    const chatbotIds = chatbots.map(
        chatbot => chatbot._id
    );


    const waitingConversations =
        await Conversation.find({

            chatbot: { $in: chatbotIds },

            status: "waiting_for_agent"

        }).sort({

            escalatedAt: 1,

            _id: 1

        });


    const assignments = [];


    for (const conversation of waitingConversations) {

        const result = await assignAgent(
            conversation._id
        );


        if (result.assigned) {

            assignments.push({

                conversationId: conversation._id,

                agentId: result.agentId

            });

        }

    }


    return assignments;

};

module.exports = {
    assignAgent,
    releaseAgent,
    processWaitingQueue
};
