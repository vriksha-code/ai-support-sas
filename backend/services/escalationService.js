
const Conversation = require("../models/Conversation");

const { assignAgent } = require("./assignmentService");
const {
    notifyEscalation
} = require("../utils/socketEvents");


const escalateConversation = async (

    conversationId,

    reason = "insufficient_knowledge"

) => {

    const allowedReasons = [

        "insufficient_knowledge",

        "customer_request",

        "ai_error"

    ];


    if (!allowedReasons.includes(reason)) {

        throw new Error("Invalid escalation reason");

    }


    // Change active conversation to waiting

    let conversation =
        await Conversation.findOneAndUpdate(

            {
                _id: conversationId,
                status: "active"
            },

            {
                $set: {
                    status: "waiting_for_agent",
                    escalationReason: reason,
                    escalatedAt: new Date()
                }
            },

            {
                new: true
            }

        );


    if (!conversation) {

        conversation =
            await Conversation.findById(conversationId);

    }


    if (!conversation) {

        throw new Error("Conversation not found");

    }


    // Closed conversations cannot be escalated

    if (conversation.status === "closed") {

        return {

            escalated: false,

            assigned: false,

            status: "closed"

        };

    }


    // Already assigned

    if (conversation.status === "assigned") {

        return {

            escalated: true,

            assigned: true,

            status: "assigned",

            agentId: conversation.assignedAgent

        };

    }


    // Attempt automatic assignment

    const assignment = await assignAgent(
        conversation._id
    );

    if (assignment.status === "waiting_for_agent") {

    await notifyEscalation(
        conversation._id
    );

}

    return {

        escalated: [
            "assigned",
            "waiting_for_agent"
        ].includes(assignment.status),

        conversationId: conversation._id,

        reason: conversation.escalationReason,

        ...assignment

    };

};


module.exports = {
    escalateConversation
};
