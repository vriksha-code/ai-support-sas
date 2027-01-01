
import {
    useState,
    useEffect,
    useRef
} from "react";

import {
    Send,
    Bot,
    Headset,
    MessageSquare,
    CheckCircle,
    RefreshCw
} from "lucide-react";

import toast from "react-hot-toast";

import ConversationStatus from "./ConversationStatus";

import {
    sendAgentMessage,
    resolveConversation
} from "../api/agentPortalApi";


export default function AgentChatPanel({

    conversation,
    messages,
    loading,
    error,
    onRefresh,
    onSuccess

}) {

    const [reply, setReply] = useState("");

    const [processing, setProcessing] = useState(false);

    const bottomRef = useRef(null);


    useEffect(() => {

        bottomRef.current?.scrollIntoView({

            behavior: "smooth",

            block: "nearest"

        });

    }, [messages]);


    const handleSend = async e => {

        e.preventDefault();

        const content = reply.trim();

        if (!content || processing || !conversation) {
            return;
        }

        if (conversation.status !== "assigned") {
            return;
        }

        setProcessing(true);

        try {

            await sendAgentMessage(
                conversation._id,
                content
            );

            setReply("");

            onSuccess();

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to send message"
            );

        } finally {

            setProcessing(false);

        }

    };


    const handleResolve = async () => {

        if (processing || !conversation) return;

        if (conversation.status !== "assigned") return;

        if (!window.confirm(
            "Resolve this conversation?"
        )) return;

        setProcessing(true);

        try {

            await resolveConversation(conversation._id);

            toast.success("Conversation resolved");

            onSuccess();

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to resolve conversation"
            );

        } finally {

            setProcessing(false);

        }

    };


    if (!conversation) {

        return (

                <div className="bg-white border
                border-slate-200 rounded-2xl
                min-h-[600px] flex flex-col
                items-center justify-center">

                <MessageSquare size={55}
                    className="text-slate-300 mb-4" />

                <h2 className="font-bold text-xl">

                    Select a Conversation

                </h2>

                <p className="text-slate-500 mt-2">

                    Customer messages will appear here.

                </p>

            </div>

        );

    }


    const canReply =
        conversation.status === "assigned";


    return (

        <div className="bg-white border
            border-slate-200 rounded-xl
            overflow-hidden min-w-0">

            <div className="p-5 border-b
                border-slate-200 flex
                items-center justify-between gap-3">

                <div>

                    <h2 className="font-bold text-lg">

                        {conversation.title ||
                            "Customer Conversation"}

                    </h2>

                    <div className="mt-2">

                        <ConversationStatus
                            status={conversation.status}
                        />

                    </div>

                </div>

                <button
                    onClick={onRefresh}
                    disabled={loading}
                    aria-label="Refresh messages">

                    <RefreshCw size={20}
                        className={loading
                            ? "animate-spin"
                            : ""} />

                </button>

            </div>


            <div className="h-[480px] overflow-y-auto
                bg-slate-50 p-5 space-y-4">

                {error && (

                    <p className="bg-red-50 text-red-600
                        p-3 rounded-lg">

                        {error}

                    </p>

                )}

                {loading && messages.length === 0 && (

                    <p className="text-slate-500">
                        Loading messages...
                    </p>

                )}

                {!loading && !error &&
                    messages.length === 0 && (

                    <p className="text-slate-500">
                        No messages yet.
                    </p>

                )}


                {messages.map(message => {

                    const isAgent =
                        message.role === "agent";

                    const isAI =
                        message.role === "assistant";

                    const sender = isAgent

                        ? message.senderAgent?.name ||
                            "Human Agent"

                        : isAI
                            ? "AI Assistant"
                            : "Customer";


                    return (

                        <div
                            key={message._id}
                            className={`flex gap-2 ${
                                isAgent
                                    ? "justify-end"
                                    : "justify-start"
                            }`}>

                            {isAI && (

                                <Bot size={22}
                                    className="text-indigo-600
                                        shrink-0" />

                            )}

                            <div className="max-w-[82%]">

                                <div className={`px-4 py-3
                                    rounded-2xl ${
                                        isAgent
                                            ? "bg-indigo-600 text-white"
                                            : isAI
                                                ? "bg-indigo-50 border border-indigo-100"
                                                : "bg-white border border-slate-200"
                                    }`}>

                                    <p className="text-xs
                                        font-semibold opacity-80 mb-1">

                                        {sender}

                                    </p>

                                    <p className="text-sm
                                        whitespace-pre-wrap break-words">

                                        {message.content}

                                    </p>

                                </div>

                                <p className="text-xs
                                    text-slate-400 mt-1">

                                    {message.createdAt
                                        ? new Date(
                                            message.createdAt
                                        ).toLocaleTimeString()
                                        : ""}

                                </p>

                            </div>

                        </div>

                    );

                })}

                <div ref={bottomRef} />

            </div>


            {canReply ? (

                <div className="p-4 border-t
                    border-slate-200">

                    <form onSubmit={handleSend}
                        className="flex gap-3">

                        <input
                            value={reply}
                            onChange={e =>
                                setReply(e.target.value)
                            }
                            placeholder="Type your reply..."
                            disabled={processing}
                            className="flex-1 min-w-0
                                border border-slate-200
                                rounded-xl px-4 py-3
                                outline-none
                                focus:border-indigo-500"
                        />

                        <button
                            type="submit"
                            disabled={
                                processing || !reply.trim()
                            }
                            className="bg-indigo-600
                                text-white rounded-xl px-5
                                disabled:opacity-50">

                            <Send size={20} />

                        </button>

                    </form>


                    <button
                        onClick={handleResolve}
                        disabled={processing}
                        className="mt-4 flex items-center
                            gap-2 bg-green-600 text-white
                            rounded-lg px-4 py-2.5
                            disabled:opacity-50">

                        <CheckCircle size={18} />

                        Resolve Conversation

                    </button>

                </div>

            ) : (

                <div className="p-4 bg-slate-100
                    text-center text-slate-500 text-sm">

                    This conversation is read-only.

                </div>

            )}

        </div>

    );

}
