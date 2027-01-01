
import {
    useEffect,
    useRef,
    useState
} from "react";

import {
    Bot,
    Headset,
    MessageSquare,
    RefreshCw,
    CheckCircle,
    User
} from "lucide-react";

import toast from "react-hot-toast";

import ConversationStatus from "./ConversationStatus";

import {
    closeConversation,
    escalateConversation
} from "../api/conversationApi";


export default function ConversationPanel({

    conversation,
    messages,
    loading,
    error,
    onRefresh,
    onSuccess

}) {

    const bottomRef = useRef(null);

    const [processing, setProcessing] = useState(false);


    useEffect(() => {

        bottomRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });

    }, [messages]);


    const handleEscalation = async () => {

        if (processing || !conversation) return;

        if (conversation.status !== "active") return;

        setProcessing(true);

        try {

            await escalateConversation(conversation._id);

            toast.success("Human support requested");

            onSuccess(conversation._id);

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Escalation failed"
            );

        } finally {

            setProcessing(false);

        }

    };


    const handleClose = async () => {

        if (processing || !conversation) return;

        if (conversation.status === "closed") return;

        const confirmed = window.confirm(
            "Are you sure you want to close this conversation?"
        );

        if (!confirmed) return;

        setProcessing(true);

        try {

            await closeConversation(conversation._id);

            toast.success("Conversation closed");

            onSuccess(conversation._id);

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to close conversation"
            );

        } finally {

            setProcessing(false);

        }

    };


    if (!conversation) {

        return (

            <div className="bg-white border
                border-slate-200 rounded-xl
                min-h-[600px] flex flex-col
                items-center justify-center">

                <MessageSquare
                    size={55}
                    className="text-slate-300 mb-4"
                />

                <h2 className="text-xl font-bold">

                    Select a Conversation

                </h2>

                <p className="text-slate-500 mt-2">

                    View customer and support messages.

                </p>

            </div>

        );

    }


    const agentName =
        conversation.assignedAgent?.name;


    return (

        <div className="bg-white border
            border-slate-200 rounded-xl
            overflow-hidden flex flex-col
            min-w-0">

            {/* Header */}

            <div className="p-5 border-b
                border-slate-200">

                <div className="flex items-start
                    justify-between gap-3">

                    <div>

                        <h2 className="font-bold text-lg">

                            {conversation.title ||
                                "Customer Conversation"}

                        </h2>

                        <p className="text-xs
                            text-slate-500 mt-1 break-all">

                            ID: {conversation._id}

                        </p>

                        <div className="mt-3">

                            <ConversationStatus
                                status={conversation.status}
                            />

                        </div>

                        {agentName && (

                            <p className="text-sm
                                text-indigo-600 mt-2">

                                Assigned Agent: {agentName}

                            </p>

                        )}

                    </div>

                    <button
                        onClick={onRefresh}
                        disabled={loading}
                        aria-label="Refresh messages"
                        className="p-2 rounded-lg
                            hover:bg-slate-100">

                        <RefreshCw
                            size={20}
                            className={
                                loading ? "animate-spin" : ""
                            }
                        />

                    </button>

                </div>

            </div>


            {/* Message history */}

            <div className="bg-slate-50 p-5
                h-[500px] overflow-y-auto
                space-y-5">

                {error && (

                    <p className="bg-red-50 text-red-600
                        rounded-lg p-3 text-sm">

                        {error}

                    </p>

                )}


                {loading && messages.length === 0 && (

                    <p className="text-center
                        text-slate-500 text-sm">

                        Loading messages...

                    </p>

                )}


                {!loading && !error &&
                    messages.length === 0 && (

                    <p className="text-center
                        text-slate-500 text-sm">

                        No messages in this conversation.

                    </p>

                )}


                {messages.map(message => {

                    const isCustomer =
                        message.role === "user";

                    const isAgent =
                        message.role === "agent";

                    const Icon = isCustomer
                        ? User
                        : isAgent
                            ? Headset
                            : Bot;

                    const sender = isCustomer
                        ? "Customer"
                        : isAgent
                            ? message.senderAgent?.name ||
                                "Human Agent"
                            : "AI Assistant";

                    return (

                        <div
                            key={message._id}
                            className={`flex items-start gap-2 ${
                                isCustomer
                                    ? "justify-end"
                                    : "justify-start"
                            }`}>

                            {!isCustomer && (

                                <div className={`w-9 h-9
                                    shrink-0 rounded-full
                                    flex items-center
                                    justify-center ${
                                        isAgent
                                            ? "bg-green-100 text-green-700"
                                            : "bg-indigo-100 text-indigo-600"
                                    }`}>

                                    <Icon size={19} />

                                </div>

                            )}


                            <div className="max-w-[82%]">

                                <div className={`rounded-2xl
                                    px-4 py-3 ${
                                        isCustomer
                                            ? "bg-indigo-600 text-white"
                                            : isAgent
                                                ? "bg-green-50 border border-green-200"
                                                : "bg-white border border-slate-200"
                                    }`}>

                                    <p className={`text-xs
                                        font-semibold mb-1 ${
                                            isCustomer
                                                ? "text-indigo-100"
                                                : "text-slate-500"
                                        }`}>

                                        {sender}

                                    </p>

                                    <p className="text-sm
                                        whitespace-pre-wrap
                                        break-words">

                                        {message.content}

                                    </p>

                                </div>


                                <p className={`text-xs
                                    text-slate-400 mt-1 ${
                                        isCustomer
                                            ? "text-right"
                                            : ""
                                    }`}>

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


            {/* Conversation actions */}

            <div className="p-4 border-t
                border-slate-200">

                <div className="flex flex-wrap gap-3">

                    {conversation.status === "active" && (

                        <button
                            disabled={processing}
                            onClick={handleEscalation}
                            className="flex items-center gap-2
                                border border-indigo-200
                                text-indigo-600 rounded-lg
                                px-4 py-2.5 text-sm
                                disabled:opacity-50">

                            <Headset size={18} />

                            Request Human Support

                        </button>

                    )}


                    {conversation.status !== "closed" && (

                        <button
                            disabled={processing}
                            onClick={handleClose}
                            className="flex items-center gap-2
                                bg-green-600 text-white
                                rounded-lg px-4 py-2.5
                                text-sm disabled:opacity-50">

                            <CheckCircle size={18} />

                            Close Conversation

                        </button>

                    )}

                </div>


                <p className="text-xs
                    text-slate-400 mt-3">

                    Owner monitoring mode.
                    Agents reply from their own workspace.

                </p>

            </div>

        </div>

    );

}
