
const Company = require("../models/Company");
const Chatbot = require("../models/Chatbot");
const Conversation = require("../models/Conversation");
const Agent = require("../models/Agent");
const mongoose = require("mongoose");


exports.getAnalytics = async (req, res) => {

    try {

        const { chatbotId } = req.params;

        const days = Number(req.query.days || 7);


        // Validate input

        if (!mongoose.isValidObjectId(chatbotId)) {

            return res.status(400).json({
                message: "Invalid chatbot ID"
            });

        }


        if (![7, 30, 90].includes(days)) {

            return res.status(400).json({
                message: "Days must be 7, 30 or 90"
            });

        }


        // Check chatbot

        const chatbot = await Chatbot.findById(chatbotId);

        if (!chatbot) {

            return res.status(404).json({
                message: "Chatbot not found"
            });

        }


        // Check company ownership

        const company = await Company.findOne({

            _id: chatbot.company,

            owner: req.user.id

        });


        if (!company) {

            return res.status(403).json({
                message: "Access denied"
            });

        }


        // Calculate date range using UTC

        const now = new Date();

        const startDate = new Date(now);

        startDate.setUTCHours(0, 0, 0, 0);

        startDate.setUTCDate(
            startDate.getUTCDate() - (days - 1)
        );


        // Common database filter

        const match = {

            chatbot: chatbot._id,

            createdAt: {
                $gte: startDate,
                $lte: now
            }

        };


        // Identify human escalations

        const wasEscalated = {

            $or: [

                {
                    $ne: [
                        { $ifNull: ["$escalatedAt", null] },
                        null
                    ]
                },

                {
                    $ne: [
                        { $ifNull: ["$assignedAgent", null] },
                        null
                    ]
                },

                {
                    $in: [
                        "$status",
                        ["waiting_for_agent", "assigned"]
                    ]
                }

            ]

        };


        // Aggregate conversation data

        const [result] = await Conversation.aggregate([

            { $match: match },

            {
                $addFields: {
                    wasEscalated
                }
            },

            {
                $facet: {

                    overview: [

                        {
                            $group: {

                                _id: null,

                                total: { $sum: 1 },

                                resolved: {

                                    $sum: {
                                        $cond: [
                                            { $eq: ["$status", "closed"] },
                                            1,
                                            0
                                        ]
                                    }

                                },

                                escalated: {

                                    $sum: {
                                        $cond: [
                                            "$wasEscalated",
                                            1,
                                            0
                                        ]
                                    }

                                },

                                aiResolved: {

                                    $sum: {

                                        $cond: [

                                            {
                                                $and: [

                                                    {
                                                        $eq: [
                                                            "$status",
                                                            "closed"
                                                        ]
                                                    },

                                                    {
                                                        $eq: [
                                                            "$wasEscalated",
                                                            false
                                                        ]
                                                    }

                                                ]
                                            },

                                            1,

                                            0

                                        ]

                                    }

                                }

                            }

                        }

                    ],


                    statusDistribution: [

                        {
                            $group: {

                                _id: "$status",

                                count: { $sum: 1 }

                            }
                        }

                    ],


                    dailyTrends: [

                        {
                            $group: {

                                _id: {

                                    $dateToString: {

                                        format: "%Y-%m-%d",

                                        date: "$createdAt",

                                        timezone: "UTC"

                                    }

                                },

                                total: { $sum: 1 },

                                escalated: {

                                    $sum: {
                                        $cond: [
                                            "$wasEscalated",
                                            1,
                                            0
                                        ]
                                    }

                                }

                            }

                        },

                        { $sort: { _id: 1 } }

                    ],


                    agentPerformance: [

                        {
                            $match: {

                                assignedAgent: {
                                    $ne: null
                                }

                            }
                        },

                        {
                            $group: {

                                _id: "$assignedAgent",

                                assigned: { $sum: 1 },

                                resolved: {

                                    $sum: {

                                        $cond: [

                                            {
                                                $eq: [
                                                    "$status",
                                                    "closed"
                                                ]
                                            },

                                            1,

                                            0

                                        ]

                                    }

                                },

                                active: {

                                    $sum: {

                                        $cond: [

                                            {
                                                $eq: [
                                                    "$status",
                                                    "assigned"
                                                ]
                                            },

                                            1,

                                            0

                                        ]

                                    }

                                }

                            }

                        }

                    ]

                }

            }

        ]);


        const overview = result?.overview?.[0] || {

            total: 0,

            resolved: 0,

            escalated: 0,

            aiResolved: 0

        };


        const percentage = (value, total) => {

            if (!total) return null;

            return Number(
                ((value / total) * 100).toFixed(1)
            );

        };


        // Fill missing dates with zero

        const dailyMap = new Map(

            (result?.dailyTrends || []).map(item => [

                item._id,

                item

            ])

        );


        const dailyTrends = [];

        for (let i = 0; i < days; i++) {

            const date = new Date(startDate);

            date.setUTCDate(date.getUTCDate() + i);

            const key = date.toISOString().slice(0, 10);

            const item = dailyMap.get(key);

            dailyTrends.push({

                date: key,

                total: item?.total || 0,

                escalated: item?.escalated || 0

            });

        }


        // Get agent names securely

        const performance = result?.agentPerformance || [];

        const agents = await Agent.find({

            company: company._id,

            $or: [

                { chatbots: chatbot._id },

                {
                    _id: {
                        $in: performance.map(item => item._id)
                    }
                }

            ]

        }).select("name availability isActive");


        const performanceMap = new Map(

            performance.map(item => [

                String(item._id),

                item

            ])

        );


        const agentPerformance = agents.map(agent => {

            const item = performanceMap.get(
                String(agent._id)
            );

            const assigned = item?.assigned || 0;

            const resolved = item?.resolved || 0;

            return {

                agentId: agent._id,

                name: agent.name,

                availability: agent.availability,

                isActive: agent.isActive,

                assigned,

                resolved,

                active: item?.active || 0,

                resolutionRate: percentage(
                    resolved,
                    assigned
                )

            };

        });


        agentPerformance.sort(
            (a, b) => b.resolved - a.resolved
        );


        const statusMap = {

            active: 0,

            waiting_for_agent: 0,

            assigned: 0,

            closed: 0

        };


        for (const item of result?.statusDistribution || []) {

            if (Object.hasOwn(statusMap, item._id)) {

                statusMap[item._id] = item.count;

            }

        }


        return res.status(200).json({

            chatbotId: chatbot._id,

            chatbotName: chatbot.name,

            period: {

                days,

                startDate,

                endDate: now,

                timezone: "UTC"

            },

            overview: {

                totalConversations: overview.total,

                resolvedConversations: overview.resolved,

                humanEscalations: overview.escalated,

                aiResolved: overview.aiResolved,

                aiResolutionRate: percentage(

                    overview.aiResolved,

                    overview.resolved

                ),

                escalationRate: percentage(

                    overview.escalated,

                    overview.total

                ),

                resolutionRate: percentage(

                    overview.resolved,

                    overview.total

                )

            },

            statusDistribution: statusMap,

            dailyTrends,

            agentPerformance

        });


    } catch (error) {

        console.error("Analytics error:", error);

        return res.status(500).json({

            message: "Unable to fetch analytics"

        });

    }

};
