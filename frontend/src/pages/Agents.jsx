import {
    useState,
    useEffect,
    useCallback,
    useRef
} from "react";

import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import {
    Headset,
    Plus,
    Pencil,
    UserX,
    UserCheck,
    Search,
    RefreshCw
} from "lucide-react";

import { useCompany } from "../context/CompanyContext";
import { useChatbot } from "../context/ChatbotContext";

import { getAgents, activateAgent } from "../api/agentApi";

import AgentModal from "../components/AgentModal";
import DeactivateAgentModal
    from "../components/DeactivateAgentModal";


export default function Agents() {

    const {
        selectedCompany,
        loading
    } = useCompany();

    if (loading) return <p>Loading company...</p>;

    if (!selectedCompany) {

        return (

            <div className="bg-white rounded-xl p-10 text-center">

                <h2 className="font-bold text-xl">
                    No Company Selected
                </h2>

                <Link to="/companies"
                    className="text-indigo-600">

                    Manage Companies

                </Link>

            </div>

        );

    }

    return (

        <AgentWorkspace
            key={selectedCompany._id}
            company={selectedCompany}
        />

    );

}


function AgentWorkspace({ company }) {

    const {
        chatbots,
        loading: chatbotLoading,
        error: chatbotError
    } = useChatbot();

    const [agents, setAgents] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [search, setSearch] = useState("");

    const [filter, setFilter] = useState("all");

    const [showModal, setShowModal] = useState(false);

    const [editingAgent, setEditingAgent] = useState(null);

    const [deactivatingAgent, setDeactivatingAgent] =
        useState(null);

    const [activatingAgentId, setActivatingAgentId] =
        useState(null);

    const activationRef = useRef(false);

    const requestRef = useRef(null);

    const mountedRef = useRef(false);


    const fetchAgents = useCallback(async () => {

        if (!mountedRef.current) return;

        requestRef.current?.abort();

        const controller = new AbortController();

        requestRef.current = controller;

        setLoading(true);

        setError("");

        try {

            const data = await getAgents(
                company._id,
                controller.signal
            );

            if (!controller.signal.aborted &&
                mountedRef.current) {

                setAgents(data);

            }

        } catch (error) {

            if (!controller.signal.aborted &&
                mountedRef.current) {

                setError(
                    error.response?.data?.message ||
                    error.message ||
                    "Unable to fetch agents"
                );

            }

        } finally {

            if (!controller.signal.aborted &&
                mountedRef.current) {

                setLoading(false);

            }

        }

    }, [company._id]);


    useEffect(() => {

        mountedRef.current = true;

        fetchAgents();

        return () => {

            mountedRef.current = false;

            requestRef.current?.abort();

        };

    }, [fetchAgents]);


    const filteredAgents = agents.filter(agent => {

        const query = search.toLowerCase().trim();

        const matchesSearch =
            agent.name.toLowerCase().includes(query) ||
            agent.email.toLowerCase().includes(query);

        const matchesFilter =
            filter === "all" ||
            (filter === "inactive"
                ? !agent.isActive
                : agent.isActive &&
                  agent.availability === filter);

        return matchesSearch && matchesFilter;

    });


    const onlineAgents = agents.filter(agent =>
        agent.isActive &&
        agent.availability === "online"
    );


    const activeChats = agents.reduce(
        (total, agent) =>
            total + (agent.activeChats || 0),
        0
    );


    const availableSlots = onlineAgents.reduce(
        (total, agent) =>
            total + Math.max(
                0,
                agent.maxChats - agent.activeChats
            ),
        0
    );


    const stats = [

        { name: "Total Agents", value: agents.length },

        { name: "Online Agents", value: onlineAgents.length },

        { name: "Active Chats", value: activeChats },

        { name: "Available Slots", value: availableSlots }

    ];


    const handleSuccess = () => {

        if (!mountedRef.current) return;

        setShowModal(false);

        setEditingAgent(null);

        setDeactivatingAgent(null);

        fetchAgents();

    };


    const handleActivate = async (agent) => {

        if (!mountedRef.current ||
            activationRef.current ||
            agent.isActive) return;

        activationRef.current = true;

        setActivatingAgentId(agent._id);

        try {

            await activateAgent(agent._id);

            if (!mountedRef.current) return;

            toast.success("Agent activated successfully");

            await fetchAgents();

        } catch (error) {

            if (mountedRef.current) {

                toast.error(
                    error.response?.data?.message ||
                    "Unable to activate agent"
                );

            }

        } finally {

            activationRef.current = false;

            if (mountedRef.current) {

                setActivatingAgentId(null);

            }

        }

    };


    const getChatbotName = bot => {

        if (typeof bot === "object") {

            return bot.name ||
                chatbots.find(
                    item => item._id === bot._id
                )?.name ||
                "Unknown chatbot";

        }

        return chatbots.find(
            item => item._id === bot
        )?.name || "Unknown chatbot";

    };


    return (

        <div className="space-y-6">

            <div className="flex items-center
                justify-between flex-wrap gap-4">

                <div>

                    <h1 className="text-3xl font-bold">
                        Support Agents
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Manage support agents for {company.name}
                    </p>

                </div>

                <div className="flex flex-wrap items-center gap-3">

    {/* Copy Agent Login Link */}

    <button
        onClick={async () => {

            const loginUrl =
                `${window.location.origin}/agent/login?companyId=${encodeURIComponent(company._id)}&companyName=${encodeURIComponent(company.name)}`;

            try {
                await navigator.clipboard.writeText(loginUrl);

                toast.success("Agent login link copied");

            } catch {
                toast.error("Unable to copy login link");
            }
        }}
        className="border border-indigo-200
            text-indigo-600 px-4 py-3 rounded-xl"
    >
        Copy Agent Login Link
    </button>


    {/* Existing Add Agent Button */}

    <button
        disabled={chatbotLoading ||
            Boolean(chatbotError) ||
            chatbots.length === 0}
        onClick={() => {
            setEditingAgent(null);
            setShowModal(true);
        }}
        className="flex items-center gap-2
            bg-indigo-600 text-white
            px-5 py-3 rounded-xl
            disabled:opacity-50"
    >
        <Plus size={20} />

        Add Agent

    </button>

</div>
            </div>


            {!chatbotLoading && chatbots.length === 0 && (

                <p className="bg-indigo-50 text-indigo-700
                    rounded-lg p-4">

                    Create a chatbot before adding agents.

                    {" "}

                    <Link to="/chatbots" className="underline">
                        Manage Chatbots
                    </Link>

                </p>

            )}


            <div className="grid sm:grid-cols-2
                xl:grid-cols-4 gap-4">

                {stats.map(stat => (

                    <div key={stat.name}
                        className="bg-white border
                            border-slate-200 rounded-xl p-5">

                        <p className="text-sm text-slate-500">
                            {stat.name}
                        </p>

                        <h2 className="text-3xl font-bold mt-3">

                            {loading
                                ? "..."
                                : error ? "—" : stat.value}

                        </h2>

                    </div>

                ))}

            </div>


            <div className="flex flex-wrap gap-3">

                <div className="flex items-center gap-3
                    bg-white border border-slate-200
                    rounded-xl px-4 flex-1 min-w-48">

                    <Search size={19}
                        className="text-slate-400" />

                    <input
                        aria-label="Search agents"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search agents..."
                        className="w-full py-3 outline-none"
                    />

                </div>

                <select
                    aria-label="Filter agents"
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                    className="bg-white border
                        border-slate-200 rounded-xl px-4">

                    <option value="all">All Agents</option>
                    <option value="online">Online</option>
                    <option value="offline">Offline</option>
                    <option value="busy">Busy</option>
                    <option value="inactive">Deactivated</option>

                </select>

                <button
                    onClick={fetchAgents}
                    disabled={loading}
                    aria-label="Refresh agents"
                    className="bg-white border
                        border-slate-200 rounded-xl p-3">

                    <RefreshCw size={20}
                        className={loading ? "animate-spin" : ""} />

                </button>

            </div>


            {(error || chatbotError) && (

                <p className="bg-red-50 text-red-600
                    rounded-xl p-4">

                    {error || chatbotError}

                </p>

            )}


            {loading && <p>Loading agents...</p>}


            {!loading && !error &&
                filteredAgents.length === 0 && (

                <div className="bg-white border
                    border-slate-200 rounded-xl
                    p-12 text-center">

                    <Headset size={45}
                        className="mx-auto text-slate-300 mb-4" />

                    <h2 className="font-bold text-xl">

                        {agents.length === 0
                            ? "No Agents Yet"
                            : "No Matching Agents"}

                    </h2>

                </div>

            )}


            {!loading && !error && (

                <div className="grid md:grid-cols-2
                    xl:grid-cols-3 gap-5">

                    {filteredAgents.map(agent => {

                        const status = agent.isActive
                            ? agent.availability
                            : "deactivated";

                        const capacity = agent.maxChats > 0
                            ? Math.min(
                                100,
                                agent.activeChats /
                                agent.maxChats * 100
                            )
                            : 0;

                        return (

                            <div key={agent._id}
                                className="bg-white border
                                    border-slate-200
                                    rounded-xl p-5">

                                <div className="flex items-center
                                    justify-between gap-2">

                                    <div className="w-12 h-12
                                        bg-indigo-100 text-indigo-600
                                        rounded-full flex items-center
                                        justify-center font-bold">

                                        {agent.name.charAt(0)
                                            .toUpperCase()}

                                    </div>

                                    <span className={`text-xs
                                        px-3 py-1 rounded-full
                                        capitalize ${
                                            status === "online"
                                            ? "bg-green-50 text-green-700"
                                            : status === "busy"
                                            ? "bg-amber-50 text-amber-700"
                                            : "bg-slate-100 text-slate-500"
                                        }`}>

                                        {status}

                                    </span>

                                </div>


                                <h2 className="font-bold
                                    text-lg mt-4">

                                    {agent.name}

                                </h2>

                                <p className="text-sm
                                    text-slate-500 break-all">

                                    {agent.email}

                                </p>


                                <div className="mt-5">

                                    <div className="flex
                                        justify-between text-sm">

                                        <span>Active Chats</span>

                                        <span>
                                            {agent.activeChats}/
                                            {agent.maxChats}
                                        </span>

                                    </div>

                                    <div className="h-2
                                        bg-slate-100 rounded-full
                                        overflow-hidden mt-2">

                                        <div
                                            className="h-full
                                                bg-indigo-600"
                                            style={{
                                                width: `${capacity}%`
                                            }}
                                        />

                                    </div>

                                </div>


                                <div className="mt-5">

                                    <p className="text-sm
                                        font-medium mb-2">

                                        Assigned Chatbots

                                    </p>

                                    <div className="flex
                                        flex-wrap gap-2">

                                        {(agent.chatbots || [])
                                            .map(bot => (

                                            <span
                                                key={
                                                    typeof bot === "string"
                                                    ? bot
                                                    : bot._id
                                                }
                                                className="text-xs
                                                    bg-indigo-50
                                                    text-indigo-600
                                                    rounded-md px-2 py-1">

                                                {getChatbotName(bot)}

                                            </span>

                                        ))}

                                    </div>

                                </div>


                                <div className="flex
                                    justify-between border-t
                                    border-slate-100 mt-5 pt-4">

                                    <button
                                        disabled={!agent.isActive ||
                                            chatbotLoading ||
                                            Boolean(chatbotError)}
                                        onClick={() => {

                                            setEditingAgent(agent);

                                            setShowModal(true);

                                        }}
                                        className="flex items-center
                                            gap-2 text-sm text-indigo-600
                                            disabled:opacity-40">

                                        <Pencil size={17} />

                                        Edit Agent

                                    </button>

                                    {agent.isActive ? (

                                        <button
                                            type="button"
                                            disabled={activatingAgentId !== null}
                                            onClick={() =>
                                                setDeactivatingAgent(agent)
                                            }
                                            className="flex items-center
                                                gap-2 text-sm text-red-600
                                                disabled:opacity-40">

                                            <UserX size={17} />

                                            Deactivate

                                        </button>

                                    ) : (

                                        <button
                                            type="button"
                                            disabled={activatingAgentId !== null}
                                            onClick={() =>
                                                handleActivate(agent)
                                            }
                                            className="flex items-center
                                                gap-2 text-sm text-green-600
                                                disabled:opacity-40">

                                            {activatingAgentId === agent._id
                                                ? <RefreshCw size={17}
                                                    className="animate-spin" />
                                                : <UserCheck size={17} />}

                                            {activatingAgentId === agent._id
                                                ? "Activating..."
                                                : "Reactivate"}

                                        </button>

                                    )}

                                </div>

                            </div>

                        );

                    })}

                </div>

            )}


            {showModal && (

                <AgentModal
                    company={company}
                    chatbots={chatbots}
                    agent={editingAgent}
                    onClose={() => setShowModal(false)}
                    onSuccess={handleSuccess}
                />

            )}


            {deactivatingAgent && (

                <DeactivateAgentModal
                    agent={deactivatingAgent}
                    onClose={() => setDeactivatingAgent(null)}
                    onSuccess={handleSuccess}
                />

            )}

        </div>

    );

}
