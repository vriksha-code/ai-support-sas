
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
    Clock,
    Headset,
    CheckCircle
} from "lucide-react";

import { useCompany } from "../context/CompanyContext";

import { useChatbot } from "../context/ChatbotContext";

import {
    getConversations,
    getMessages
} from "../api/conversationApi";

import ConversationList
    from "../components/ConversationList";

import ConversationPanel
    from "../components/ConversationPanel";


export default function Conversations() {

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

            <p className="bg-red-50 text-red-600
                rounded-xl p-4">

                {error}

            </p>

        );

    }


    if (!selectedChatbot) {

        return (

            <div className="bg-white border
                border-slate-200 rounded-xl
                p-12 text-center">

                <Bot
                    size={45}
                    className="mx-auto
                        text-slate-300 mb-4"
                />

                <h2 className="text-xl font-bold">

                    No Chatbot Selected

                </h2>

                <p className="text-slate-500 mt-2">

                    Select a chatbot to view conversations.

                </p>

                <Link
                    to="/chatbots"
                    className="inline-block mt-5
                        bg-indigo-600 text-white
                        rounded-lg px-5 py-3">

                    Manage Chatbots

                </Link>

            </div>

        );

    }


    return (

        <ConversationWorkspace

            key={selectedChatbot._id}

            chatbot={selectedChatbot}

            company={selectedCompany}

        />

    );

}


function ConversationWorkspace({ chatbot, company }) {

    const [conversations, setConversations] =
        useState([]);

    const [selectedId, setSelectedId] =
        useState(null);

    const [messages, setMessages] =
        useState([]);

    const [search, setSearch] =
        useState("");

    const [filter, setFilter] =
        useState("all");

    const [loading, setLoading] =
        useState(true);

    const [messageLoading, setMessageLoading] =
        useState(false);

    const [error, setError] =
        useState("");

    const [messageError, setMessageError] =
        useState("");

    const listRequest = useRef(null);

    const messageRequest = useRef(null);

    const mountedRef = useRef(false);

    const selectedRef = useRef(null);


    // Fetch conversation list

    const fetchConversations = useCallback(async () => {

        if (!mountedRef.current) return;

        listRequest.current?.abort();

        const controller = new AbortController();

        listRequest.current = controller;

        setLoading(true);

        setError("");

        try {

            const data = await getConversations(
                chatbot._id,
                controller.signal
            );

            if (controller.signal.aborted ||
                !mountedRef.current) return;

            const sorted = [...data].sort((a, b) =>

                new Date(
                    b.lastMessageAt || b.createdAt || 0
                ).getTime()

                -

                new Date(
                    a.lastMessageAt || a.createdAt || 0
                ).getTime()

            );

            setConversations(sorted);

            setSelectedId(previous =>

                sorted.some(item => item._id === previous)
                    ? previous
                    : sorted[0]?._id || null

            );

        } catch (error) {

            if (controller.signal.aborted ||
                !mountedRef.current) return;

            setError(
                error.response?.data?.message ||
                error.message ||
                "Unable to fetch conversations"
            );

        } finally {

            if (!controller.signal.aborted &&
                mountedRef.current) {

                setLoading(false);

            }

        }

    }, [chatbot._id]);


    // Fetch message history

    const fetchMessages = useCallback(async (id) => {

        if (!id || !mountedRef.current) return;

        messageRequest.current?.abort();

        const controller = new AbortController();

        messageRequest.current = controller;

        setMessageLoading(true);

        setMessageError("");

        try {

            const data = await getMessages(
                id,
                controller.signal
            );

            if (controller.signal.aborted ||
                !mountedRef.current) return;

            if (selectedRef.current !== id) return;

            const sorted = [...data].sort((a, b) =>

                new Date(a.createdAt || 0).getTime()

                -

                new Date(b.createdAt || 0).getTime()

            );

            setMessages(sorted);

        } catch (error) {

            if (controller.signal.aborted ||
                !mountedRef.current) return;

            setMessageError(
                error.response?.data?.message ||
                error.message ||
                "Unable to fetch messages"
            );

        } finally {

            if (!controller.signal.aborted &&
                mountedRef.current) {

                setMessageLoading(false);

            }

        }

    }, []);


    // Load conversations on mount

    useEffect(() => {

        mountedRef.current = true;

        fetchConversations();

        return () => {

            mountedRef.current = false;

            listRequest.current?.abort();

            messageRequest.current?.abort();

        };

    }, [fetchConversations]);


    // Load messages when conversation changes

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


    const handleSelect = id => {

        if (id === selectedId) return;

        messageRequest.current?.abort();

        selectedRef.current = id;

        setMessages([]);

        setMessageError("");

        setSelectedId(id);

    };


    const selectedConversation = conversations.find(
        item => item._id === selectedId
    );


    const filteredConversations = conversations.filter(
        conversation => {

            const query = search.toLowerCase().trim();

            const matchesSearch = [

                conversation.title,
                conversation.visitorId,
                conversation._id

            ].some(value =>
                String(value || "")
                    .toLowerCase()
                    .includes(query)
            );

            const matchesFilter =
                filter === "all" ||
                conversation.status === filter;

            return matchesSearch && matchesFilter;

        }
    );


    const countStatus = status =>

        conversations.filter(
            item => item.status === status
        ).length;


    const stats = [

        {
            name: "Total Conversations",
            value: conversations.length,
            icon: MessagesSquare
        },

        {
            name: "AI Handling",
            value: countStatus("active"),
            icon: Bot
        },

        {
            name: "Waiting for Agent",
            value: countStatus("waiting_for_agent"),
            icon: Clock
        },

        {
            name: "Agent Assigned",
            value: countStatus("assigned"),
            icon: Headset
        },

        {
            name: "Resolved",
            value: countStatus("closed"),
            icon: CheckCircle
        }

    ];


    const handleSuccess = async (conversationId) => {

        if (!mountedRef.current) return;

        await fetchConversations();

        if (
            mountedRef.current &&
            selectedRef.current === conversationId
        ) {

            fetchMessages(conversationId);

        }

    };


    return (

        <div className="space-y-6">

            <div>

                <h1 className="text-3xl font-bold">

                    Conversations

                </h1>

                <p className="text-slate-500 mt-2">

                    Monitor AI and human support conversations.

                </p>

            </div>


            {/* Current workspace */}

            <div className="bg-indigo-50 border
                border-indigo-100 rounded-xl
                p-4 flex items-center gap-3">

                <Bot
                    size={28}
                    className="text-indigo-600"
                />

                <div>

                    <p className="text-sm text-indigo-600">

                        {company?.name}

                    </p>

                    <h2 className="font-bold text-indigo-900">

                        {chatbot.name}

                    </h2>

                </div>

            </div>


            {/* Statistics */}

            <div className="grid sm:grid-cols-2
                xl:grid-cols-5 gap-4">

                {stats.map(stat => {

                    const Icon = stat.icon;

                    return (

                        <div
                            key={stat.name}
                            className="bg-white border
                                border-slate-200
                                rounded-xl p-4">

                            <div className="flex items-center
                                justify-between gap-2">

                                <p className="text-xs
                                    text-slate-500">

                                    {stat.name}

                                </p>

                                <Icon
                                    size={20}
                                    className="text-indigo-600"
                                />

                            </div>

                            <h2 className="text-3xl
                                font-bold mt-4">

                                {loading
                                    ? "..."
                                    : error
                                        ? "—"
                                        : stat.value}

                            </h2>

                        </div>

                    );

                })}

            </div>


            {error && (

                <p className="bg-red-50 text-red-600
                    rounded-lg p-4">

                    {error}

                </p>

            )}


            {/* Conversation workspace */}

            <div className="grid grid-cols-1
                xl:grid-cols-[340px_minmax(0,1fr)]
                gap-5">

                <ConversationList

                    conversations={filteredConversations}

                    selectedId={selectedId}

                    onSelect={handleSelect}

                    search={search}

                    setSearch={setSearch}

                    filter={filter}

                    setFilter={setFilter}

                    loading={loading}

                    onRefresh={fetchConversations}

                />


                <ConversationPanel

                    key={selectedId || "empty"}

                    conversation={selectedConversation}

                    messages={messages}

                    loading={messageLoading}

                    error={messageError}

                    onRefresh={() =>
                        fetchMessages(selectedId)
                    }

                    onSuccess={handleSuccess}

                />

            </div>

        </div>

    );

}
