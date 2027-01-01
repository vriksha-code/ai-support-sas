
import { useState } from "react";

import { useNavigate } from "react-router-dom";

import {
    Headset,
    LogOut
} from "lucide-react";

import toast from "react-hot-toast";

import { useAgentAuth } from "../context/AgentAuthContext";


export default function AgentNavbar({
    connected,
    onAvailabilityChange
}) {

    const {
        agent,
        logout,
        changeAvailability
    } = useAgentAuth();

    const navigate = useNavigate();

    const [processing, setProcessing] = useState(false);


    const isOnline = agent?.availability === "online";


    const toggleAvailability = async () => {

        if (processing) return;

        setProcessing(true);

        try {

            const nextStatus =
                isOnline ? "offline" : "online";

            await changeAvailability(nextStatus);

            toast.success(`You are now ${nextStatus}`);

            onAvailabilityChange?.();

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to change availability"
            );

        } finally {

            setProcessing(false);

        }

    };


    const handleLogout = async () => {

        setProcessing(true);

        try {

            await logout();

            navigate("/agent/login", {
                replace: true
            });

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Unable to logout. Resolve active chats first."
            );

        } finally {

            setProcessing(false);

        }

    };


    return (

        <header className="h-[72px] bg-white border-b border-slate-200 px-5 sm:px-7 flex items-center justify-between flex-wrap gap-4 sticky top-0 z-30">

            <div className="flex items-center gap-3">

                <div className="bg-slate-950 text-white rounded-xl p-3">

                    <Headset size={25} />

                </div>

                <div>

                    <h1 className="font-bold text-lg">
                        Agent Workspace
                    </h1>

                    <p className="text-xs text-slate-500">

                        {connected
                            ? "Live connection active"
                            : "Live connection disconnected"}

                    </p>

                </div>

            </div>


            <div className="flex items-center
                flex-wrap gap-4">

                <div>

                    <p className="font-semibold">
                        {agent?.name}
                    </p>

                    <p className="text-xs text-slate-500
                        capitalize">

                        {agent?.availability}

                    </p>

                </div>


                <button
                    disabled={processing}
                    onClick={toggleAvailability}
                    className={`px-4 py-2.5 rounded-lg
                        text-sm font-medium
                        disabled:opacity-50 ${
                            isOnline
                                ? "bg-green-100 text-green-700"
                                : "bg-slate-200 text-slate-700"
                        }`}>

                    {isOnline
                        ? "Go Offline"
                        : "Go Online"}

                </button>


                <button
                    disabled={processing}
                    onClick={handleLogout}
                    className="flex items-center gap-2
                        text-red-600 text-sm">

                    <LogOut size={19} />

                    Logout

                </button>

            </div>

        </header>

    );

}
