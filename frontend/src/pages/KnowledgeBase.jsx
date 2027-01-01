
import {
    useState,
    useEffect,
    useCallback,
    useRef
} from "react";

import { Link } from "react-router-dom";

import {
    BookOpen,
    FileText,
    FileSpreadsheet,
    UploadCloud,
    Plus,
    Search,
    Eye,
    Pencil,
    Trash2,
    RefreshCw,
    Bot,
    Database
} from "lucide-react";

import { useCompany } from "../context/CompanyContext";

import { useChatbot } from "../context/ChatbotContext";

import { getKnowledge } from "../api/knowledgeApi";

import KnowledgeModal from "../components/KnowledgeModal";

import UploadKnowledgeModal
    from "../components/UploadKnowledgeModal";

import ViewKnowledgeModal
    from "../components/ViewKnowledgeModal";

import DeleteKnowledgeModal
    from "../components/DeleteKnowledgeModal";


// Main page

export default function KnowledgeBase() {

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

            <div className="bg-red-50
                text-red-600 rounded-xl p-4">

                {error}

            </div>

        );

    }


    if (!selectedChatbot) {

        return (

            <div className="bg-white border
                border-slate-200 rounded-xl
                p-12 text-center">

                <Bot size={48}
                    className="mx-auto
                        text-slate-300 mb-4" />

                <h2 className="text-xl font-bold">

                    No Chatbot Selected

                </h2>

                <p className="text-slate-500 mt-2">

                    Create or select a chatbot
                    before adding knowledge.

                </p>

                <Link
                    to="/chatbots"
                    className="inline-block mt-5
                        px-5 py-3 bg-indigo-600
                        text-white rounded-lg"
                >

                    Manage Chatbots

                </Link>

            </div>

        );

    }


    return (

        <KnowledgeWorkspace

            key={selectedChatbot._id}

            chatbot={selectedChatbot}

            company={selectedCompany}

        />

    );

}


// Chatbot-specific knowledge workspace

function KnowledgeWorkspace({ chatbot, company }) {

    const [records, setRecords] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [search, setSearch] = useState("");

    const [filter, setFilter] = useState("all");

    const [page, setPage] = useState(1);

    const [modal, setModal] = useState(null);

    const [selectedRecord, setSelectedRecord] =
        useState(null);

    const requestRef = useRef(null);

    const mountedRef = useRef(false);

    const pageSize = 10;


    // Fetch knowledge

    const fetchRecords = useCallback(async () => {

        if (!mountedRef.current) return;

        requestRef.current?.abort();

        const controller = new AbortController();

        requestRef.current = controller;

        setLoading(true);

        setError("");

        try {

            const data = await getKnowledge(

                chatbot._id,

                controller.signal

            );

            if (
                controller.signal.aborted ||
                !mountedRef.current
            ) return;

            setRecords(data);

        } catch (error) {

            if (
                controller.signal.aborted ||
                !mountedRef.current
            ) return;

            setError(

                error.response?.data?.message ||

                error.message ||

                "Unable to fetch knowledge"

            );

        } finally {

            if (
                !controller.signal.aborted &&
                mountedRef.current
            ) {

                setLoading(false);

            }

        }

    }, [chatbot._id]);


    // Fetch when workspace mounts

    useEffect(() => {

        mountedRef.current = true;

        fetchRecords();

        return () => {

            mountedRef.current = false;

            requestRef.current?.abort();

        };

    }, [fetchRecords]);


    // Search and filter

    const filteredRecords = records.filter(record => {

        const query = search.toLowerCase().trim();

        const matchesSearch =

            (record.title || "")
                .toLowerCase()
                .includes(query)

            ||

            (record.content || "")
                .toLowerCase()
                .includes(query);

        const matchesFilter =

            filter === "all" ||

            (record.sourceType || "text") === filter;

        return matchesSearch && matchesFilter;

    });


    // Pagination

    const totalPages = Math.max(

        1,

        Math.ceil(filteredRecords.length / pageSize)

    );

    const currentPage = Math.min(page, totalPages);

    const visibleRecords = filteredRecords.slice(

        (currentPage - 1) * pageSize,

        currentPage * pageSize

    );


    // Statistics

    const textCount = records.filter(

        record => (record.sourceType || "text") === "text"

    ).length;

    const pdfCount = records.filter(

        record => record.sourceType === "pdf"

    ).length;

    const csvCount = records.filter(

        record => record.sourceType === "csv"

    ).length;


    // Modal helpers

    const openModal = (type, record = null) => {

        setSelectedRecord(record);

        setModal(type);

    };


    const closeModal = () => {

        setModal(null);

        setSelectedRecord(null);

    };


    const handleSuccess = () => {

        if (!mountedRef.current) return;

        closeModal();

        setPage(1);

        fetchRecords();

    };


    const stats = [

        {
            name: "Total Records",
            value: records.length,
            icon: Database
        },

        {
            name: "Text Records",
            value: textCount,
            icon: BookOpen
        },

        {
            name: "PDF Records",
            value: pdfCount,
            icon: FileText
        },

        {
            name: "CSV Records",
            value: csvCount,
            icon: FileSpreadsheet
        }

    ];


    const actions = [

        {
            title: "Add Text",
            description: "Add FAQs, policies and product details",
            icon: FileText,
            type: "create"
        },

        {
            title: "Upload PDF",
            description: "Import documents and product catalogues",
            icon: UploadCloud,
            type: "pdf"
        },

        {
            title: "Upload CSV",
            description: "Import multiple products together",
            icon: FileSpreadsheet,
            type: "csv"
        }

    ];


    return (

        <div className="space-y-6">

            {/* Page heading */}

            <div className="flex items-center
                justify-between flex-wrap gap-4">

                <div>

                    <h1 className="text-3xl font-bold">

                        Knowledge Base

                    </h1>

                    <p className="text-slate-500 mt-2">

                        Manage information used by your AI chatbot.

                    </p>

                </div>

                <button
                    onClick={() => openModal("create")}
                    className="flex items-center gap-2
                        bg-slate-950 text-white
                        px-5 py-3 rounded-xl font-medium"
                >

                    <Plus size={20} />

                    Add Knowledge

                </button>

            </div>


            {/* Current chatbot */}

            <div className="bg-indigo-50 border
                border-indigo-100 rounded-xl
                p-4 flex items-center gap-3">

                <Bot size={28}
                    className="text-indigo-600" />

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
                xl:grid-cols-4 gap-4">

                {stats.map(stat => {

                    const Icon = stat.icon;

                    return (

                        <div
                            key={stat.name}
                            className="bg-white border
                                border-slate-200 rounded-xl p-5"
                        >

                            <div className="flex items-center
                                justify-between gap-2">

                                <p className="text-sm text-slate-500">

                                    {stat.name}

                                </p>

                                <Icon size={22}
                                    className="text-indigo-600" />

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


            {/* Add knowledge options */}

            <div className="grid md:grid-cols-3 gap-4">

                {actions.map(action => {

                    const Icon = action.icon;

                    return (

                        <button
                            key={action.type}
                            onClick={() => openModal(action.type)}
                            className="bg-white border
                                border-slate-200 rounded-xl
                                p-5 text-left
                                hover:border-indigo-500
                                transition-colors"
                        >

                            <div className="w-12 h-12
                                bg-indigo-50 text-indigo-600
                                rounded-xl flex items-center
                                justify-center mb-4">

                                <Icon size={25} />

                            </div>

                            <h2 className="font-bold text-lg">

                                {action.title}

                            </h2>

                            <p className="text-sm
                                text-slate-500 mt-2">

                                {action.description}

                            </p>

                        </button>

                    );

                })}

            </div>


            {/* Knowledge records */}

            <div className="bg-white border
                border-slate-200 rounded-xl p-5">

                <h2 className="text-xl font-bold mb-5">

                    Knowledge Records

                </h2>


                {/* Search and filter */}

                <div className="flex flex-wrap
                    items-center gap-3 mb-5">

                    <div className="flex items-center
                        gap-3 border border-slate-200
                        rounded-lg px-4 flex-1 min-w-48">

                        <Search size={19}
                            className="text-slate-400" />

                        <input
                            aria-label="Search knowledge"
                            value={search}
                            onChange={e => {

                                setSearch(e.target.value);

                                setPage(1);

                            }}
                            placeholder="Search knowledge..."
                            className="w-full py-3 outline-none"
                        />

                    </div>

                    <select
                        aria-label="Filter knowledge source"
                        value={filter}
                        onChange={e => {

                            setFilter(e.target.value);

                            setPage(1);

                        }}
                        className="border border-slate-200
                            rounded-lg px-4 py-3 outline-none"
                    >

                        <option value="all">All Sources</option>

                        <option value="text">Text</option>

                        <option value="pdf">PDF</option>

                        <option value="csv">CSV</option>

                    </select>

                    <button
                        disabled={loading}
                        onClick={fetchRecords}
                        aria-label="Refresh knowledge"
                        className="border border-slate-200
                            rounded-lg p-3"
                    >

                        <RefreshCw
                            size={20}
                            className={loading ? "animate-spin" : ""}
                        />

                    </button>

                </div>


                {/* Error */}

                {error && (

                    <div className="bg-red-50
                        text-red-600 rounded-lg p-4 mb-4">

                        {error}

                    </div>

                )}


                {/* Loading */}

                {loading && (

                    <div className="space-y-3">

                        {[1, 2, 3].map(item => (

                            <div
                                key={item}
                                className="h-20 bg-slate-100
                                    rounded-lg animate-pulse"
                            />

                        ))}

                    </div>

                )}


                {/* Empty state */}

                {!loading &&
                    !error &&
                    filteredRecords.length === 0 && (

                    <div className="text-center py-14">

                        <BookOpen size={45}
                            className="mx-auto
                                text-slate-300 mb-4" />

                        <h3 className="font-bold text-lg">

                            {records.length === 0
                                ? "No Knowledge Yet"
                                : "No Matching Records"}

                        </h3>

                        <p className="text-slate-500 mt-2">

                            {records.length === 0
                                ? "Add text or upload files to train your chatbot."
                                : "Try a different search or filter."}

                        </p>

                    </div>

                )}


                {/* Knowledge table */}

                {!loading &&
                    !error &&
                    visibleRecords.length > 0 && (

                    <div className="overflow-x-auto">

                        <table className="w-full text-left
                            min-w-[650px]">

                            <thead>

                                <tr className="bg-slate-50
                                    text-sm text-slate-500">

                                    <th className="p-4">

                                        Knowledge

                                    </th>

                                    <th className="p-4">

                                        Source

                                    </th>

                                    <th className="p-4">

                                        Created

                                    </th>

                                    <th className="p-4">

                                        Actions

                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {visibleRecords.map(record => {

                                    const source =
                                        record.sourceType || "text";

                                    const Icon =
                                        source === "csv"
                                            ? FileSpreadsheet
                                            : FileText;

                                    return (

                                        <tr
                                            key={record._id}
                                            className="border-b
                                                border-slate-100
                                                hover:bg-slate-50"
                                        >

                                            <td className="p-4">

                                                <div className="flex
                                                    items-center gap-3">

                                                    <div className="p-3
                                                        bg-indigo-50
                                                        text-indigo-600
                                                        rounded-lg">

                                                        <Icon size={20} />

                                                    </div>

                                                    <div className="min-w-0">

                                                        <p className="font-medium
                                                            break-words">

                                                            {record.title}

                                                        </p>

                                                        <p className="text-xs
                                                            text-slate-500
                                                            max-w-72 truncate">

                                                            {record.content}

                                                        </p>

                                                    </div>

                                                </div>

                                            </td>


                                            <td className="p-4">

                                                <span className="text-xs
                                                    font-medium uppercase
                                                    bg-slate-100 text-slate-600
                                                    px-3 py-1 rounded-md">

                                                    {source}

                                                </span>

                                            </td>


                                            <td className="p-4
                                                text-sm text-slate-500">

                                                {record.createdAt
                                                    ? new Date(
                                                        record.createdAt
                                                    ).toLocaleDateString()
                                                    : "—"}

                                            </td>


                                            <td className="p-4">

                                                <div className="flex gap-2">

                                                    <button
                                                        onClick={() =>
                                                            openModal("view", record)
                                                        }
                                                        title="View knowledge"
                                                        aria-label="View knowledge"
                                                        className="p-2
                                                            text-slate-500
                                                            hover:bg-slate-100
                                                            rounded-lg"
                                                    >

                                                        <Eye size={18} />

                                                    </button>

                                                    <button
                                                        onClick={() =>
                                                            openModal("edit", record)
                                                        }
                                                        title="Edit knowledge"
                                                        aria-label="Edit knowledge"
                                                        className="p-2
                                                            text-indigo-600
                                                            hover:bg-indigo-50
                                                            rounded-lg"
                                                    >

                                                        <Pencil size={18} />

                                                    </button>

                                                    <button
                                                        onClick={() =>
                                                            openModal("delete", record)
                                                        }
                                                        title="Delete knowledge"
                                                        aria-label="Delete knowledge"
                                                        className="p-2
                                                            text-red-500
                                                            hover:bg-red-50
                                                            rounded-lg"
                                                    >

                                                        <Trash2 size={18} />

                                                    </button>

                                                </div>

                                            </td>

                                        </tr>

                                    );

                                })}

                            </tbody>

                        </table>

                    </div>

                )}


                {/* Pagination */}

                {!loading &&
                    !error &&
                    filteredRecords.length > 0 && (

                    <div className="flex items-center
                        justify-between flex-wrap
                        gap-3 mt-5">

                        <p className="text-sm text-slate-500">

                            Showing{" "}

                            {(currentPage - 1) * pageSize + 1}

                            {" "}to{" "}

                            {Math.min(
                                currentPage * pageSize,
                                filteredRecords.length
                            )}

                            {" "}of{" "}

                            {filteredRecords.length} records

                        </p>

                        <div className="flex items-center gap-3">

                            <button
                                disabled={currentPage === 1}
                                onClick={() =>
                                    setPage(currentPage - 1)
                                }
                                className="border border-slate-200
                                    rounded-lg px-3 py-2
                                    text-sm disabled:opacity-40"
                            >

                                Previous

                            </button>

                            <span className="text-sm">

                                {currentPage} / {totalPages}

                            </span>

                            <button
                                disabled={currentPage === totalPages}
                                onClick={() =>
                                    setPage(currentPage + 1)
                                }
                                className="border border-slate-200
                                    rounded-lg px-3 py-2
                                    text-sm disabled:opacity-40"
                            >

                                Next

                            </button>

                        </div>

                    </div>

                )}

            </div>


            {/* Modals */}

            {(modal === "create" || modal === "edit") && (

                <KnowledgeModal

                    chatbot={chatbot}

                    knowledge={selectedRecord}

                    onClose={closeModal}

                    onSuccess={handleSuccess}

                />

            )}


            {(modal === "pdf" || modal === "csv") && (

                <UploadKnowledgeModal

                    chatbot={chatbot}

                    type={modal}

                    onClose={closeModal}

                    onSuccess={handleSuccess}

                />

            )}


            {modal === "view" && selectedRecord && (

                <ViewKnowledgeModal

                    knowledge={selectedRecord}

                    onClose={closeModal}

                />

            )}


            {modal === "delete" && selectedRecord && (

                <DeleteKnowledgeModal

                    knowledge={selectedRecord}

                    onClose={closeModal}

                    onSuccess={handleSuccess}

                />

            )}

        </div>

    );

}
