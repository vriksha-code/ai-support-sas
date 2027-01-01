
import { useAuth } from "../context/AuthContext";

import CompanySwitcher from "./CompanySwitcher";
import ChatbotSwitcher from "./ChatbotSwitcher";

export default function Navbar() {

    const { user } = useAuth();


    return (

        <header className="h-[72px] bg-white/95 backdrop-blur border-b border-slate-200 flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 sticky top-0 z-30">
            <div className="hidden sm:block pl-0 lg:pl-0">
                <h2 className="font-semibold text-[14px]">Owner workspace</h2>
                <p className="text-[11px] text-slate-400 mt-0.5">Customer support operations</p>
            </div>
            <div className="flex items-center gap-2 flex-wrap ml-auto pl-12 sm:pl-0">
                <CompanySwitcher />
                <ChatbotSwitcher />
                <div className="hidden md:flex h-8 w-px bg-slate-200 mx-1" />
                <div className="hidden md:flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center text-sm font-semibold">
                        {user?.name?.charAt(0)
                            ?.toUpperCase() || "U"}
                    </div>
                </div>
            </div>
        </header>

    );

}
