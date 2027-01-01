
import {
    MessageSquare,
    Search,
    RefreshCw,
    User
} from "lucide-react";

import ConversationStatus from "./ConversationStatus";


export default function ConversationList({

    conversations,
    selectedId,
    onSelect,
    search,
    setSearch,
    filter,
    setFilter,
    loading,
    onRefresh

}) {

    return (

        <div className="bg-white border
            border-slate-200 rounded-xl
            overflow-hidden flex flex-col
            min-w-0">

            <div className="p-4 border-b
                border-slate-100 space-y-3">

                <div className="flex items-center
                    justify-between">

                    <h2 className="font-bold text-lg">

                        Conversations

                    </h2>

                    <button
                        onClick={onRefresh}
                        disabled={loading}
                        aria-label="Refresh conversations"
                        className="p-2 rounded-lg
                            hover:bg-slate-100">

                        <RefreshCw
                            size={18}
                            className={
                                loading ? "animate-spin" : ""
                            }
                        />

                    </button>

                </div>


                <div className="flex items-center gap-2
                    border border-slate-200
                    rounded-lg px-3">

                    <Search
                        size={18}
                        className="text-slate-400"
                    />

                    <input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search conversations..."
                        aria-label="Search conversations"
                        className="w-full py-2.5
                            outline-none text-sm"
                    />

                </div>


                <select
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                    aria-label="Conversation status"
                    className="w-full border
                        border-slate-200 rounded-lg
                        px-3 py-2.5 text-sm">

                    <option value="all">All Conversations</option>

                    <option value="active">AI Handling</option>

                    <option value="waiting_for_agent">
                        Waiting for Agent
                    </option>

                    <option value="assigned">
                        Agent Assigned
                    </option>

                    <option value="closed">Resolved</option>

                </select>

            </div>


            <div className="overflow-y-auto
                max-h-[650px] min-h-[400px]">

                {loading && conversations.length === 0 && (

                    <p className="p-5 text-sm text-slate-500">
                        Loading conversations...
                    </p>

                )}


                {!loading && conversations.length === 0 && (

                    <div className="text-center p-10">

                        <MessageSquare
                            size={40}
                            className="mx-auto
                                text-slate-300 mb-3"
                        />

                        <p className="text-sm text-slate-500">

                            No conversations found.

                        </p>

                    </div>

                )}


                {conversations.map(conversation => (

                    <button
                        key={conversation._id}
                        onClick={() => onSelect(conversation._id)}
                        className={`w-full text-left p-4
                            border-b border-slate-100
                            hover:bg-slate-50 ${
                                selectedId === conversation._id
                                    ? "bg-indigo-50 border-l-4 border-l-indigo-600"
                                    : ""
                            }`}>

                        <div className="flex items-start gap-3">

                            <div className="w-10 h-10
                                shrink-0 bg-indigo-100
                                text-indigo-600 rounded-full
                                flex items-center justify-center">

                                <User size={20} />

                            </div>


                            <div className="flex-1 min-w-0">

                                <div className="flex
                                    justify-between gap-2">

                                    <p className="font-semibold
                                        text-sm truncate">

                                        {conversation.title ||
                                            `Customer ${(
                                                conversation.visitorId ||
                                                conversation._id
                                            ).slice(-6)}`}

                                    </p>

                                </div>


                                <p className="text-xs
                                    text-slate-500 mt-1">

                                    {conversation.lastMessageAt
                                        ? new Date(
                                            conversation.lastMessageAt
                                        ).toLocaleString()
                                        : "No messages yet"}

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

    );

}
