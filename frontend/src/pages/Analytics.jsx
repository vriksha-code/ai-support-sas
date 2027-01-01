
import {

    useState,
    useEffect,
    useCallback,
    useRef

} from "react";

import { Link } from "react-router-dom";

import {

    MessagesSquare,
    Bot,
    Headset,
    CheckCircle,
    TrendingUp,
    RefreshCw,
    CalendarDays,
    BarChart3

} from "lucide-react";


import { useCompany } from "../context/CompanyContext";

import { useChatbot } from "../context/ChatbotContext";

import { getAnalytics } from "../api/analyticsApi";

import AnalyticsStatCard
    from "../components/AnalyticsStatCard";

import ConversationTrendChart
    from "../components/ConversationTrendChart";

import ConversationStatusChart
    from "../components/ConversationStatusChart";

import AgentPerformanceTable
    from "../components/AgentPerformanceTable";



export default function Analytics() {

    const { selectedCompany } = useCompany();

    const {

        selectedChatbot,

        loading,

        error

    } = useChatbot();


    if (loading) {

        return <p>Loading chatbot...</p>;

    }


    if (error) {

        return (

            <p className="text-red-600">

                {error}

            </p>

        );

    }


    if (!selectedChatbot) {

        return (

            <div className="bg-white rounded-2xl
                border border-slate-200 p-12
                text-center">

                <BarChart3
                    size={50}
                    className="mx-auto text-slate-300 mb-4"
                />

                <h2 className="text-xl font-bold">

                    No Chatbot Selected

                </h2>

                <p className="text-slate-500 mt-2">

                    Create or select a chatbot
                    to view analytics.

                </p>

                <Link

                    to="/chatbots"

                    className="inline-block mt-5
                        bg-indigo-600 text-white
                        px-5 py-3 rounded-xl"

                >

                    Manage Chatbots

                </Link>

            </div>

        );

    }


    return (

        <AnalyticsWorkspace

            key={selectedChatbot._id}

            chatbot={selectedChatbot}

            company={selectedCompany}

        />

    );

}



function AnalyticsWorkspace({

    chatbot,

    company

}) {

    const [days, setDays] = useState(7);

    const [data, setData] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const requestRef = useRef(null);


    const fetchAnalytics = useCallback(async () => {

        requestRef.current?.abort();

        const controller = new AbortController();

        requestRef.current = controller;

        setLoading(true);

        setError("");


        try {

            const result = await getAnalytics(

                chatbot._id,

                days,

                controller.signal

            );


            if (controller.signal.aborted) return;

            setData(result);


        } catch (error) {

            if (controller.signal.aborted) return;

            setData(null);

            setError(

                error.response?.data?.message ||

                error.message ||

                "Unable to load analytics"

            );


        } finally {

            if (!controller.signal.aborted) {

                setLoading(false);

            }

        }

    }, [chatbot._id, days]);


    useEffect(() => {

        setData(null);

        fetchAnalytics();

        return () => {

            requestRef.current?.abort();

        };

    }, [fetchAnalytics]);


    const overview = data?.overview || {};


    const formatRate = value => {

        return value == null

            ? "N/A"

            : `${value}%`;

    };


    const stats = [

        {

            title: "Total Conversations",

            value: overview.totalConversations,

            icon: MessagesSquare,

            description: "Conversations created in this period"

        },

        {

            title: "AI Resolution Rate",

            value: formatRate(overview.aiResolutionRate),

            icon: Bot,

            description: "Closed without human escalation"

        },

        {

            title: "Human Escalations",

            value: overview.humanEscalations,

            icon: Headset,

            description: "Conversations requiring human support"

        },

        {

            title: "Resolved Conversations",

            value: overview.resolvedConversations,

            icon: CheckCircle,

            description: "Conversations currently closed"

        },

        {

            title: "Escalation Rate",

            value: formatRate(overview.escalationRate),

            icon: Headset,

            description: "Percentage escalated to human support"

        },

        {

            title: "Overall Resolution Rate",

            value: formatRate(overview.resolutionRate),

            icon: TrendingUp,

            description: "Percentage of conversations closed"

        }

    ];


    return (

        <div className="space-y-6">

            <div className="flex flex-wrap
                items-center justify-between gap-4">

                <div>

                    <h1 className="text-3xl font-bold">

                        Support Analytics

                    </h1>

                    <p className="text-slate-500 mt-2">

                        {company?.name} / {chatbot.name}

                    </p>

                </div>


                <div className="flex items-center gap-3">

                    <div className="flex items-center
                        gap-2 bg-white border
                        border-slate-200
                        rounded-xl px-4 py-3">

                        <CalendarDays size={19} />

                        <select

                            value={days}

                            onChange={e =>
                                setDays(Number(e.target.value))
                            }

                            className="outline-none
                                bg-transparent text-sm"

                        >

                            <option value={7}>
                                Last 7 days
                            </option>

                            <option value={30}>
                                Last 30 days
                            </option>

                            <option value={90}>
                                Last 90 days
                            </option>

                        </select>

                    </div>


                    <button

                        onClick={fetchAnalytics}

                        disabled={loading}

                        className="flex items-center gap-2
                            bg-indigo-600 text-white
                            px-4 py-3 rounded-xl
                            disabled:opacity-50"

                    >

                        <RefreshCw

                            size={18}

                            className={
                                loading ? "animate-spin" : ""
                            }

                        />

                        Refresh

                    </button>

                </div>

            </div>


            {error && (

                <div className="bg-red-50 text-red-600
                    rounded-xl p-4">

                    {error}

                </div>

            )}


            {loading && !data && (

                <div className="grid sm:grid-cols-2
                    xl:grid-cols-3 gap-4">

                    {Array.from({ length: 6 }).map((_, i) => (

                        <div

                            key={i}

                            className="h-36 bg-slate-200
                                rounded-2xl animate-pulse"

                        />

                    ))}

                </div>

            )}


            {data && (

                <>

                    <div className="grid sm:grid-cols-2
                        xl:grid-cols-3 gap-4">

                        {stats.map(stat => (

                            <AnalyticsStatCard

                                key={stat.title}

                                {...stat}

                            />

                        ))}

                    </div>


                    <div className="grid grid-cols-1
                        xl:grid-cols-[1.5fr_1fr] gap-5">

                        <ConversationTrendChart

                            data={data.dailyTrends}

                        />

                        <ConversationStatusChart

                            distribution={
                                data.statusDistribution
                            }

                        />

                    </div>


                    <AgentPerformanceTable

                        agents={data.agentPerformance}

                    />


                    <p className="text-xs text-slate-500">

                        Metrics are based on conversations
                        created during the selected UTC date
                        range. AI resolution is estimated
                        from closed conversations without
                        human escalation.

                    </p>

                </>

            )}

        </div>

    );

}
