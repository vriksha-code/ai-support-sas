
import {
    useState,
    useEffect,
    useCallback,
    useRef
} from "react";

import {
    MessagesSquare,
    CheckCircle,
    Headset,
    RefreshCw,
    User
} from "lucide-react";

import toast from "react-hot-toast";

import { useAgentAuth } from "../context/AgentAuthContext";

import AgentNavbar from "../components/AgentNavbar";

import AgentChatPanel from "../components/AgentChatPanel";

import ConversationStatus
    from "../components/ConversationStatus";

import { createAgentSocket } from "../socket/agentSocket";

import {
    getAgentDashboard,
    getAssignedConversations,
    getAgentMessages
} from "../api/agentPortalApi";
import { Link } from "react-router-dom";

import { Settings } from "lucide-react";


export default function AgentDashboard() {

    const {
        agent,
        refreshProfile
    } = useAgentAuth();

    const [stats, setStats] = useState({});

    const [conversations, setConversations] = useState([]);

    const [selectedId, setSelectedId] = useState(null);

    const [messages, setMessages] = useState([]);

    const [filter, setFilter] = useState("assigned");

    const [connected, setConnected] = useState(false);

    const [loading, setLoading] = useState(true);

    const [messageLoading, setMessageLoading] =
        useState(false);

    const [error, setError] = useState("");

    const [messageError, setMessageError] = useState("");

    const mountedRef = useRef(false);

    const dashboardRequest = useRef(null);

    const messageRequest = useRef(null);

    const selectedRef = useRef(null);

    const filterRef = useRef("assigned");

    const refreshTimer = useRef(null);


    // Fetch statistics and conversations

    const fetchDashboard = useCallback(async () => {

        if (!mountedRef.current) return;

        dashboardRequest.current?.abort();

        const controller = new AbortController();

        dashboardRequest.current = controller;

        setLoading(true);

        setError("");

        try {

            const [dashboard, list] = await Promise.all([

                getAgentDashboard(controller.signal),

                getAssignedConversations(
                    filterRef.current,
                    controller.signal
                )

            ]);

            if (
                controller.signal.aborted ||
                !mountedRef.current
            ) return;


            const sorted = [...list].sort((a, b) =>

                new Date(
                    b.lastMessageAt || b.createdAt || 0
                ).getTime()

                -

                new Date(
                    a.lastMessageAt || a.createdAt || 0
                ).getTime()

            );

            setStats(dashboard);

            setConversations(sorted);

            setSelectedId(previous =>

                sorted.some(item => item._id === previous)

                    ? previous

                    : sorted[0]?._id || null

            );

        } catch (error) {

            if (
                controller.signal.aborted ||
                !mountedRef.current
            ) return;

            setError(
                error.response?.data?.message ||
                error.message ||
                "Unable to load dashboard"
            );

        } finally {

            if (
                !controller.signal.aborted &&
                mountedRef.current
            ) {

                setLoading(false);

            }

        }

    }, []);


    // Fetch selected conversation messages

    const fetchMessages = useCallback(async id => {

        if (!id || !mountedRef.current) return;

        messageRequest.current?.abort();

        const controller = new AbortController();

        messageRequest.current = controller;

        setMessageLoading(true);

        setMessageError("");

        try {

            const data = await getAgentMessages(
                id,
                controller.signal
            );

            if (
                controller.signal.aborted ||
                !mountedRef.current ||
                selectedRef.current !== id
            ) return;


            const sorted = [...data].sort((a, b) =>

                new Date(a.createdAt || 0).getTime()

                -

                new Date(b.createdAt || 0).getTime()

            );

            setMessages(sorted);

        } catch (error) {

            if (
                controller.signal.aborted ||
                !mountedRef.current
            ) return;

            setMessageError(
                error.response?.data?.message ||
                error.message ||
                "Unable to load messages"
            );

        } finally {

            if (
                !controller.signal.aborted &&
                mountedRef.current
            ) {

                setMessageLoading(false);

            }

        }

    }, []);


    // Refresh after message or assignment changes

    const refreshAll = useCallback(async () => {

        if (!mountedRef.current) return;

        await fetchDashboard();

        if (!mountedRef.current) return;

        if (selectedRef.current) {

            fetchMessages(selectedRef.current);

        }

        refreshProfile().catch(() => {});

    }, [
        fetchDashboard,
        fetchMessages,
        refreshProfile
    ]);


    // Debounce multiple socket events

    const scheduleRefresh = useCallback(() => {

        clearTimeout(refreshTimer.current);

        refreshTimer.current = setTimeout(() => {

            refreshAll();

        }, 250);

    }, [refreshAll]);


    // Initialize dashboard

    useEffect(() => {

        mountedRef.current = true;

        fetchDashboard();

        return () => {

            mountedRef.current = false;

            dashboardRequest.current?.abort();

            messageRequest.current?.abort();

            clearTimeout(refreshTimer.current);

        };

    }, [fetchDashboard]);


    // Fetch messages when selected chat changes

    useEffect(() => {

        selectedRef.current = selectedId;

        messageRequest.current?.abort();

        setMessages([]);

        setMessageError("");

        setMessageLoading(false);

        if (selectedId) {

            fetchMessages(selectedId);

        }

        return () => {

            messageRequest.current?.abort();

        };

    }, [selectedId, fetchMessages]);


    // Initialize real-time Socket.IO connection

    useEffect(() => {

        const socket = createAgentSocket();


        socket.on("connect", () => {

            setConnected(true);

            scheduleRefresh();

        });


        socket.on("disconnect", () => {

            setConnected(false);

        });


        socket.on("connect_error", error => {

            setConnected(false);

            console.error(
                "Agent socket connection error:",
                error.message
            );

        });


        socket.on("conversation:assigned", () => {

            toast.success(
                "New customer conversation assigned!"
            );

            scheduleRefresh();

        });


        socket.on("message:new", () => {

            scheduleRefresh();

        });


        socket.on("conversation:closed", () => {

            scheduleRefresh();

        });


        socket.connect();


        return () => {

            socket.removeAllListeners();

            socket.disconnect();

        };

    }, [scheduleRefresh]);


    // Change between assigned and resolved chats

    const changeFilter = status => {

        if (filterRef.current === status) return;

        filterRef.current = status;

        setFilter(status);

        selectedRef.current = null;

        messageRequest.current?.abort();

        setSelectedId(null);

        setMessages([]);

        setConversations([]);

        fetchDashboard();

    };


    const selectConversation = id => {

        if (id === selectedId) return;

        selectedRef.current = id;

        messageRequest.current?.abort();

        setMessages([]);

        setMessageError("");

        setSelectedId(id);

    };


    const selectedConversation = conversations.find(
        item => item._id === selectedId
    );


    const dashboardStats = [

        {
            name: "Active Chats",
            value: stats.activeChats ??
                agent?.activeChats,
            icon: MessagesSquare
        },

        {
            name: "Resolved Chats",
            value: stats.resolvedChats ??
                stats.resolved,
            icon: CheckCircle
        },

        {
            name: "Available Slots",
            value: stats.availableSlots ??
                (
                    agent?.availability === "online"
                        ? Math.max(
                            0,
                            (agent?.maxChats || 0) -
                            (agent?.activeChats || 0)
                        )
                        : 0
                ),
            icon: Headset
        }

    ];


    return (

        <div className="min-h-screen bg-slate-50">

            <AgentNavbar

                connected={connected}

                onAvailabilityChange={refreshAll}

            />


            <main className="max-w-[1500px]
                mx-auto p-6 space-y-6">

                <div>

                    <h1 className="text-3xl font-bold">

                        Welcome back, {agent?.name}!

                    </h1>

                    <p className="text-slate-500 mt-2">

                        Manage your assigned customer conversations.

                    </p>

                </div>


                {!connected && (

                    <div className="bg-amber-50
                        text-amber-700 rounded-xl p-4
                        text-sm">

                        Real-time connection is unavailable.
                        Use Refresh to update conversations.

                    </div>

                )}


                {agent?.availability === "offline" && (

                    <div className="bg-indigo-50
                        text-indigo-700 rounded-xl p-4">

                        You are currently offline.
                        Click Go Online to receive new conversations.

                    </div>

                )}


                <div className="grid sm:grid-cols-3 gap-4">

                    {dashboardStats.map(stat => {

                        const Icon = stat.icon;

                        return (

                            <div
                                key={stat.name}
                                className="bg-white border
                                    border-slate-200
                                    rounded-xl p-5">

                                <div className="flex
                                    items-center justify-between">

                                    <p className="text-sm
                                        text-slate-500">

                                        {stat.name}

                                    </p>

                                    <Icon size={23}
                                        className="text-indigo-600" />

                                </div>

                                <h2 className="text-3xl
                                    font-bold mt-4">

                                    {stat.value ?? "—"}

                                </h2>

                            </div>

                        );

                    })}

                </div>


                {error && (

                    <p className="bg-red-50
                        text-red-600 p-4 rounded-xl">

                        {error}

                    </p>

                )}


                <div className="grid grid-cols-1
                    lg:grid-cols-[340px_minmax(0,1fr)]
                    gap-5">

                    <div className="bg-white border
                        border-slate-200 rounded-xl
                        overflow-hidden">

                        <div className="p-4 border-b
                            border-slate-200">

                            <div className="flex items-center
                                justify-between mb-4">

                                <h2 className="font-bold text-lg">

                                    My Conversations

                                </h2>

                                <button
                                    onClick={refreshAll}
                                    aria-label="Refresh dashboard">

                                    <RefreshCw
                                        size={20}
                                        className={loading
                                            ? "animate-spin"
                                            : ""}
                                    />

                                </button>

                            </div>


                            <div className="flex gap-2">

                                {[
                                    ["assigned", "Active"],
                                    ["closed", "Resolved"]
                                ].map(([value, label]) => (

                                    <button
                                        key={value}
                                        onClick={() =>
                                            changeFilter(value)
                                        }
                                        className={`flex-1
                                            rounded-lg py-2 text-sm ${
                                                filter === value
                                                    ? "bg-indigo-600 text-white"
                                                    : "bg-slate-100 text-slate-600"
                                            }`}>

                                        {label}

                                    </button>

                                ))}

                            </div>

                        </div>


                        <div className="max-h-[600px]
                            overflow-y-auto">

                            {loading &&
                                conversations.length === 0 && (

                                <p className="p-5 text-slate-500">

                                    Loading conversations...

                                </p>

                            )}


                            {!loading && !error &&
                                conversations.length === 0 && (

                                <div className="p-10 text-center">

                                    <Headset size={40}
                                        className="mx-auto
                                            text-slate-300 mb-3" />

                                    <p className="text-slate-500">

                                        No conversations found.

                                    </p>

                                </div>

                            )}


                            {conversations.map(conversation => (

                                <button
                                    key={conversation._id}
                                    onClick={() =>
                                        selectConversation(
                                            conversation._id
                                        )
                                    }
                                    className={`w-full p-4
                                        text-left border-b
                                        border-slate-100
                                        hover:bg-slate-50 ${
                                            selectedId === conversation._id
                                                ? "bg-indigo-50"
                                                : ""
                                        }`}>

                                    <div className="flex
                                        items-start gap-3">

                                        <div className="bg-indigo-100
                                            text-indigo-600 p-3
                                            rounded-full">

                                            <User size={20} />

                                        </div>

                                        <div className="min-w-0">

                                            <h3 className="font-semibold
                                                text-sm truncate">

                                                {conversation.title ||
                                                    "Customer Conversation"}

                                            </h3>

                                            <p className="text-xs
                                                text-slate-500 mt-1">

                                                {conversation.lastMessageAt
                                                    ? new Date(
                                                        conversation.lastMessageAt
                                                    ).toLocaleString()
                                                    : ""}

                                            </p>

                                            <div className="mt-2">

                                                <ConversationStatus
                                                    status={conversation.status}
                                                />

                                            </div>

                                        </div>

                                    </div>

                                </button>

                            ))}

                        </div>

                    </div>


                    <AgentChatPanel

                        key={selectedId || "empty"}

                        conversation={selectedConversation}

                        messages={messages}

                        loading={messageLoading}

                        error={messageError}

                        onRefresh={() =>
                            fetchMessages(selectedId)
                        }

                        onSuccess={refreshAll}

                    />

                </div>

            </main>

        </div>

    );

}
