
import { useState } from "react";
import { NavLink } from "react-router-dom";

import {
    Bot,
    LayoutDashboard,
    Building2,
    BookOpen,
    Headset,
    MessagesSquare,
    BarChart3,
    Code2,
    Settings,
    LogOut
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const menuItems = [
    { name: "Overview", path: "/dashboard", icon: LayoutDashboard },
    { name: "Companies", path: "/companies", icon: Building2 },
    { name: "Chatbots", path: "/chatbots", icon: Bot },
    { name: "Knowledge Base", path: "/knowledge", icon: BookOpen },
    { name: "Agents", path: "/agents", icon: Headset },
    {
        name: "Conversations",
        path: "/conversations",
        icon: MessagesSquare
    },
    { name: "Analytics", path: "/analytics", icon: BarChart3 },
    { name: "Integration", path: "/integration", icon: Code2 },
    { name: "Settings", path: "/settings", icon: Settings }
];

export default function Sidebar() {
    const { logout } = useAuth();
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <>
        <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden fixed left-4 top-4 z-40 h-10 w-10 rounded-xl border border-slate-200 bg-white shadow-sm flex items-center justify-center"
            aria-label="Open navigation"
        >
            <LayoutDashboard size={19} />
        </button>
        {mobileOpen && (
            <button
                className="lg:hidden fixed inset-0 z-40 bg-slate-950/20"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
            />
        )}
        <aside className={`${collapsed ? "lg:w-20" : "lg:w-64"} ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"} fixed lg:sticky top-0 z-50 h-screen w-64 bg-white border-r border-slate-200 flex flex-col shrink-0 transition-all duration-200`}>
            <div className="h-[72px] px-5 flex items-center justify-between border-b border-slate-100">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="h-9 w-9 shrink-0 rounded-xl bg-slate-950 text-white flex items-center justify-center">
                        <Bot size={20} />
                    </div>
                    {!collapsed && (
                        <div className="min-w-0">
                            <h1 className="font-semibold text-[15px] tracking-tight">AI Support</h1>
                            <p className="text-[11px] text-slate-400">Owner workspace</p>
                        </div>
                    )}
                </div>
                <button onClick={() => setCollapsed(!collapsed)} className="hidden lg:flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100" aria-label="Collapse sidebar">
                    <span className="text-lg">{collapsed ? "›" : "‹"}</span>
                </button>
            </div>
            <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={() => setMobileOpen(false)}
                            className={({ isActive }) =>
                                `flex items-center ${collapsed ? "lg:justify-center" : ""} gap-3 px-3.5 h-11 rounded-xl text-[13px] font-medium transition-colors
                                ${isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"}`
                            }
                        >
                            <Icon size={18} strokeWidth={1.8} />
                            {!collapsed && <span>{item.name}</span>}
                        </NavLink>
                    );
                })}
            </nav>
            <div className="p-3 border-t border-slate-100">
                <button onClick={logout} className={`flex items-center ${collapsed ? "lg:justify-center" : ""} gap-3 px-3.5 h-11 w-full rounded-xl text-[13px] font-medium text-slate-500 hover:bg-red-50 hover:text-red-600`}>
                    <LogOut size={18} />
                    {!collapsed && <span>Log out</span>}
                </button>
            </div>
        </aside>
        </>
    );
}
