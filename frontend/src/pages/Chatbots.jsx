
import { useState } from "react";

import { Link } from "react-router-dom";

import {

    Bot,
    Plus,
    Pencil,
    Trash2,
    Search,
    Power,
    Globe,
    MessageSquare,
    CheckCircle2,
    RefreshCw

} from "lucide-react";

import toast from "react-hot-toast";

import { useCompany } from "../context/CompanyContext";

import { useChatbot } from "../context/ChatbotContext";

import ChatbotModal from "../components/ChatbotModal";

import DeleteChatbotModal from "../components/DeleteChatbotModal";

import TestChatbotModal from "../components/TestChatbotModal";


export default function Chatbots() {

    const { selectedCompanyId } = useCompany();

    // Reset page-local state whenever company changes

    return (

        <ChatbotsWorkspace key={selectedCompanyId || "none"} />

    );

}


function ChatbotsWorkspace() {

    const {

        selectedCompany,

        loading: companyLoading

    } = useCompany();


    const {

        chatbots,

        selectedChatbotId,

        switchChatbot,

        toggleChatbotStatus,

        togglePublish,

        fetchChatbots,

        loading,

        error

    } = useChatbot();


    const [search, setSearch] = useState("");

    const [filter, setFilter] = useState("all");

    const [showModal, setShowModal] = useState(false);

    const [editingBot, setEditingBot] = useState(null);

    const [deletingBot, setDeletingBot] = useState(null);

    const [testingBot, setTestingBot] = useState(null);

    const [busyId, setBusyId] = useState("");


    const filteredChatbots = chatbots.filter(bot => {

        const matchesSearch = bot.name
            .toLowerCase()
            .includes(search.toLowerCase().trim());

        const matchesFilter =
            filter === "all" ||
            bot.status === filter;

        return matchesSearch && matchesFilter;

    });


    const activeCount = chatbots.filter(
        bot => bot.status === "active"
    ).length;

    const publishedCount = chatbots.filter(
        bot => bot.isPublic
    ).length;


    const handleCreate = () => {

        setEditingBot(null);

        setShowModal(true);

    };


    const handleEdit = (bot) => {

        setEditingBot(bot);

        setShowModal(true);

    };


    const handleStatus = async (bot) => {

        if (busyId) return;

        if (bot.status === "active") {

            const confirmed = window.confirm(

                bot.isPublic
                    ? "Deactivate and unpublish this chatbot?"
                    : "Deactivate this chatbot?"

            );

            if (!confirmed) return;

        }

        setBusyId(bot._id);

        try {

            await toggleChatbotStatus(bot);

            toast.success(

                bot.status === "active"
                    ? "Chatbot deactivated"
                    : "Chatbot activated"

            );

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to update status"
            );

        } finally {

            setBusyId("");

        }

    };


    
const handlePublish = async (bot) => {

    if (busyId) return;

    if (!bot.isPublic) {

        if (bot.status !== "active") {

            return toast.error(
                "Activate the chatbot before publishing"
            );

        }

        if (!bot.allowedDomains?.length) {

            return toast.error(
                "Configure allowed domains before publishing"
            );

        }

    } else {

        const confirmed = window.confirm(
            "Unpublish this chatbot?"
        );

        if (!confirmed) return;

    }

    setBusyId(bot._id);

    try {

        await togglePublish(bot);

        toast.success(
            bot.isPublic
                ? "Chatbot unpublished"
                : "Chatbot published"
        );

    } catch (error) {

        toast.error(
            error.response?.data?.message ||
            error.message ||
            "Unable to update publishing status"
        );

    } finally {

        setBusyId("");

    }

};



    if (companyLoading) {

        return <p>Loading company...</p>;

    }


    if (!selectedCompany) {

        return (

            <div className="bg-white border
                border-slate-200 rounded-xl
                p-12 text-center">

                <Bot size={48}
                    className="mx-auto text-slate-300 mb-4" />

                <h2 className="text-xl font-bold">

                    No Company Selected

                </h2>

                <p className="text-slate-500 mt-2">

                    Create or select a company first.

                </p>

                <Link
                    to="/companies"
                    className="inline-block mt-5 px-5 py-3
                        bg-indigo-600 text-white rounded-lg"
                >

                    Manage Companies

                </Link>

            </div>

        );

    }


    return (

        <div className="space-y-6">

            {/* Page heading */}

            <div className="flex items-center
                justify-between flex-wrap gap-4">

                <div>

                    <h1 className="text-3xl font-bold">

                        Chatbots

                    </h1>

                    <p className="text-slate-500 mt-2">

                        Manage AI assistants for

                        {" "}

                        <strong>{selectedCompany.name}</strong>

                    </p>

                </div>

                <button
                    onClick={handleCreate}
                    className="flex items-center gap-2
                        bg-slate-950 text-white
                        px-5 py-3 rounded-xl font-medium
                        hover:bg-indigo-700"
                >

                    <Plus size={20} />

                    Create Chatbot

                </button>

            </div>


            {/* Statistics */}

            <div className="grid sm:grid-cols-3 gap-4">

                {[

                    {
                        name: "Total Chatbots",
                        value: chatbots.length,
                        color: "text-indigo-600"
                    },

                    {
                        name: "Active Chatbots",
                        value: activeCount,
                        color: "text-green-600"
                    },

                    {
                        name: "Published Chatbots",
                        value: publishedCount,
                        color: "text-blue-600"
                    }

                ].map(stat => (

                    <div
                        key={stat.name}
                        className="bg-white border
                            border-slate-200 rounded-xl p-5"
                    >

                        <p className="text-sm text-slate-500">

                            {stat.name}

                        </p>

                        <h2 className={`text-3xl
                            font-bold mt-2 ${stat.color}`}>

                            {loading ? "..." : error ? "—" : stat.value}

                        </h2>

                    </div>

                ))}

            </div>


            {/* Search and filter */}

            <div className="flex items-center
                flex-wrap gap-3">

                <div className="flex items-center gap-3
                    bg-white border border-slate-200
                    rounded-xl px-4 flex-1 min-w-48">

                    <Search size={19}
                        className="text-slate-400" />

                    <input
                        aria-label="Search chatbots"
                        value={search}
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                        placeholder="Search chatbots..."
                        className="w-full py-3 outline-none"
                    />

                </div>

                <select
                    aria-label="Filter chatbot status"
                    value={filter}
                    onChange={(e) =>
                        setFilter(e.target.value)
                    }
                    className="bg-white border
                        border-slate-200 rounded-xl
                        px-4 py-3 outline-none"
                >

                    <option value="all">All Status</option>

                    <option value="active">Active</option>

                    <option value="inactive">Inactive</option>

                </select>

                <button
                    disabled={loading || Boolean(busyId)}
                    onClick={() =>
                        fetchChatbots().catch(() => {})
                    }
                    aria-label="Refresh chatbots"
                    className="bg-white border
                        border-slate-200 rounded-xl p-3"
                >

                    <RefreshCw
                        size={20}
                        className={loading ? "animate-spin" : ""}
                    />

                </button>

            </div>


            {/* Error */}

            {error && (

                <div className="bg-red-50 text-red-600
                    rounded-xl p-4">

                    {error}

                    <p className="text-sm mt-1">

                        Refresh the chatbot list before retrying changes.

                    </p>

                </div>

            )}


            {/* Loading */}

            {loading && (

                <div className="grid md:grid-cols-2
                    xl:grid-cols-3 gap-5">

                    {[1, 2, 3].map(item => (

                        <div
                            key={item}
                            className="h-64 bg-slate-200
                                rounded-xl animate-pulse"
                        />

                    ))}

                </div>

            )}


            {/* Empty state */}

            {!loading &&
                !error &&
                filteredChatbots.length === 0 && (

                <div className="bg-white border
                    border-dashed border-slate-300
                    rounded-xl py-16 text-center">

                    <Bot size={48}
                        className="mx-auto text-slate-300 mb-4" />

                    <h2 className="text-lg font-semibold">

                        {chatbots.length === 0
                            ? "No chatbots yet"
                            : "No matching chatbots"}

                    </h2>

                    <p className="text-slate-500 mt-2">

                        {chatbots.length === 0
                            ? "Create your first AI assistant."
                            : "Try changing your search or filter."}

                    </p>

                    {chatbots.length === 0 && (

                        <button
                            onClick={handleCreate}
                            className="mt-5 px-5 py-3
                                bg-slate-950 text-white rounded-lg"
                        >

                            Create Chatbot

                        </button>

                    )}

                </div>

            )}


            {/* Chatbot cards */}

            {!loading && !error && (

                <div className="grid md:grid-cols-2
                    xl:grid-cols-3 gap-5">

                    {filteredChatbots.map(bot => {

                        const isSelected =
                            bot._id === selectedChatbotId;

                        const isActive =
                            bot.status === "active";

                        const isBusy = Boolean(busyId);

                        return (

                            <div
                                key={bot._id}
                                className={`bg-white border
                                    rounded-xl p-5
                                    ${isSelected
                                        ? "border-indigo-500"
                                        : "border-slate-200"
                                    }`}
                            >

                                <div className="flex
                                    items-start justify-between">

                                    <div className="w-12 h-12
                                        bg-indigo-50 rounded-xl
                                        text-indigo-600 flex
                                        items-center justify-center">

                                        <Bot size={26} />

                                    </div>

                                    <span className={`text-xs
                                        font-medium px-2 py-1 rounded-md
                                        ${isActive
                                            ? "bg-green-50 text-green-700"
                                            : "bg-slate-100 text-slate-500"
                                        }`}>

                                        {isActive
                                            ? "Active"
                                            : "Inactive"}

                                    </span>

                                </div>


                                <h2 className="text-xl
                                    font-bold mt-4">

                                    {bot.name}

                                </h2>

                                <p className="text-sm
                                    text-slate-500 mt-2
                                    min-h-10 break-words">

                                    {bot.description ||
                                        "No description provided"}

                                </p>


                                <div className="flex
                                    items-center gap-2 mt-4
                                    text-sm text-slate-500">

                                    <Globe size={16} />

                                    {bot.isPublic
                                        ? "Published"
                                        : "Private"}

                                </div>


                                {/* Select chatbot */}

                                <button
                                    disabled={isSelected || isBusy}
                                    onClick={() => {

                                        switchChatbot(bot._id);

                                        toast.success(
                                            `Selected ${bot.name}`
                                        );

                                    }}
                                    className="w-full mt-4
                                        flex items-center justify-center
                                        gap-2 border border-indigo-200
                                        rounded-lg px-3 py-2
                                        text-sm text-indigo-600"
                                >

                                    {isSelected && (
                                        <CheckCircle2 size={16} />
                                    )}

                                    {isSelected
                                        ? "Selected Chatbot"
                                        : "Select Chatbot"}

                                </button>


                                {/* Test and publish */}

                                <div className="grid grid-cols-2
                                    gap-2 mt-3">

                                    <button
                                        disabled={isBusy}
                                        onClick={() =>
                                            setTestingBot(bot)
                                        }
                                        className="flex items-center
                                            justify-center gap-2
                                            bg-indigo-50 text-indigo-600
                                            rounded-lg py-2 text-sm"
                                    >

                                        <MessageSquare size={16} />

                                        Test Bot

                                    </button>

                                    <button
                                        disabled={isBusy}
                                        onClick={() =>
                                            handlePublish(bot)
                                        }
                                        className="flex items-center
                                            justify-center gap-2
                                            border border-slate-200
                                            rounded-lg py-2 text-sm"
                                    >

                                        <Globe size={16} />

                                        {bot.isPublic
                                            ? "Unpublish"
                                            : "Publish"}

                                    </button>

                                </div>


                                {/* Actions */}

                                <div className="flex
                                    items-center justify-between
                                    gap-2 border-t border-slate-100
                                    mt-4 pt-4">

                                    <button
                                        disabled={isBusy}
                                        onClick={() =>
                                            handleStatus(bot)
                                        }
                                        className={`flex items-center
                                            gap-2 text-sm font-medium
                                            ${isActive
                                                ? "text-amber-600"
                                                : "text-green-600"
                                            }`}
                                    >

                                        <Power size={17} />

                                        {isActive
                                            ? "Deactivate"
                                            : "Activate"}

                                    </button>

                                    <div className="flex gap-2">

                                        <button
                                            disabled={isBusy}
                                            onClick={() =>
                                                handleEdit(bot)
                                            }
                                            aria-label={`Edit ${bot.name}`}
                                            title="Edit chatbot"
                                            className="p-2 rounded-lg
                                                hover:bg-slate-100
                                                text-slate-500"
                                        >

                                            <Pencil size={18} />

                                        </button>

                                        <button
                                            disabled={isBusy}
                                            onClick={() =>
                                                setDeletingBot(bot)
                                            }
                                            aria-label={`Delete ${bot.name}`}
                                            title="Delete chatbot"
                                            className="p-2 rounded-lg
                                                hover:bg-red-50
                                                text-red-500"
                                        >

                                            <Trash2 size={18} />

                                        </button>

                                    </div>

                                </div>

                            </div>

                        );

                    })}

                </div>

            )}


            {/* Modals */}

            {showModal && (

                <ChatbotModal
                    chatbot={editingBot}
                    onClose={() => {

                        setShowModal(false);

                        setEditingBot(null);

                    }}
                />

            )}


            {deletingBot && (

                <DeleteChatbotModal
                    chatbot={deletingBot}
                    onClose={() => setDeletingBot(null)}
                />

            )}


            {testingBot && (

                <TestChatbotModal
                    chatbot={testingBot}
                    onClose={() => setTestingBot(null)}
                />

            )}

        </div>

    );

}
