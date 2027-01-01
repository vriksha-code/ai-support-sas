import { useCompany } from "../context/CompanyContext";
import { useChatbot } from "../context/ChatbotContext";

import { Link } from "react-router-dom";

import {
    Building2,
    Bot,
    Headset,
    MessagesSquare,
    ArrowRight,
    Copy
} from "lucide-react";


import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function Dashboard() {

    const { user } = useAuth();

    const {
    companies,
    selectedCompany,
    loading,
    error
} = useCompany();

const {
    chatbots,
    loading: chatbotLoading,
    error: chatbotError
} = useChatbot();

   

    const stats = [
        {
            name: "Total Companies",
            value: loading ? "..." : error ? "—" : companies.length,
            icon: Building2
        },
        {
            name: "Total Chatbots",
            value: "—",
            icon: Bot
        },
        {
            name: "Total Agents",
            value: "—",
            icon: Headset
        },
        {
            name: "Conversations",
            value: "—",
            icon: MessagesSquare
        },
        {
    name: "Company Chatbots",
    value: chatbotLoading
        ? "..."
        : chatbotError
            ? "—"
            : chatbots.length,
    icon: Bot
}
    ];

    return (
        <div className="page-shell space-y-7">
            <div className="page-heading">
                <div>
                    <p className="text-[13px] font-medium text-indigo-600 mb-2">Overview</p>
                    <h1>Welcome back, {user?.name?.split(" ")[0] || "Owner"}</h1>
                    <p className="text-sm text-slate-500 mt-2">Monitor your support workspace and recent activity.</p>
                </div>
                {selectedCompany && (
                    <div className="surface-card px-4 py-3 min-w-64">
                        <p className="text-[11px] uppercase tracking-wider text-slate-400">Active workspace</p>
                        <p className="text-sm font-semibold mt-1">{selectedCompany.name}</p>
                        <div className="mt-3 flex items-center justify-between gap-4 border-t border-slate-100 pt-3">
                            <div>
                                <p className="text-[10px] uppercase tracking-wider text-slate-400">Company code</p>
                                <p className="mt-1 font-mono text-xs font-medium text-slate-700">
                                    {selectedCompany.companyCode || "Pending migration"}
                                </p>
                            </div>
                            <button
                                type="button"
                                disabled={!selectedCompany.companyCode}
                                onClick={async () => {
                                    try {
                                        await navigator.clipboard.writeText(selectedCompany.companyCode);
                                        toast.success("Company code copied");
                                    } catch {
                                        toast.error("Unable to copy company code");
                                    }
                                }}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <Copy size={13} />
                                Copy company code
                            </button>
                        </div>
                    </div>
                )}
            </div>
            {error && (
                <p className="bg-red-50 border border-red-100 text-red-700 rounded-xl px-4 py-3 text-sm">{error}</p>
            )}
            <div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-4">
                {stats.map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <div key={stat.name} className="surface-card p-5">
                            <div className="flex items-center justify-between">
                                <p className="text-[12px] font-medium text-slate-500">{stat.name}</p>
                                <div className="h-9 w-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                                    <Icon size={18} strokeWidth={1.8} />
                                </div>
                            </div>
                            <h2 className="text-[28px] leading-none font-semibold mt-5 tracking-tight">{stat.value}</h2>
                        </div>
                    );
                })}
            </div>
            <div className="surface-card p-5 sm:p-6">
                <div className="flex items-center justify-between mb-5">
                    <div>
                        <h2 className="text-[16px] font-semibold">Companies</h2>
                        <p className="text-[12px] text-slate-400 mt-1">Your workspace directories</p>
                    </div>
                    <Link to="/companies" className="flex items-center gap-1.5 text-indigo-600 text-[13px] font-semibold">
                        Manage <ArrowRight size={15} />
                    </Link>
                </div>
                {loading && <div className="h-28 rounded-xl bg-slate-100 animate-pulse" />}
                {!loading && !error && companies.length === 0 && (
                    <div className="border border-dashed border-slate-200 rounded-xl py-10 text-center text-sm text-slate-500">No companies yet.</div>
                )}
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
                    {companies.map((company) => (
                        <div key={company._id} className="rounded-xl border border-slate-200 p-4 hover:border-slate-300 transition-colors">
                            <div className="h-9 w-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center mb-4">
                                <Building2 size={18} />
                            </div>
                            <h3 className="font-semibold text-[14px]">{company.name}</h3>
                            <p className="text-[12px] text-slate-500 mt-1.5 line-clamp-2">{company.description || "No description provided"}</p>
                            <p className="text-[11px] text-slate-400 mt-3 truncate">{company.website || "No website added"}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>

    );

}
