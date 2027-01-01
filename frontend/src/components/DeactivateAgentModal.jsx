
import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import toast from "react-hot-toast";

import { deactivateAgent } from "../api/agentApi";


export default function DeactivateAgentModal({
    agent,
    onClose,
    onSuccess
}) {

    const [loading, setLoading] = useState(false);

    const handleDeactivate = async () => {

        if (loading) return;

        setLoading(true);

        try {

            await deactivateAgent(agent._id);

            toast.success("Agent deactivated");

            onSuccess();

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to deactivate agent"
            );

        } finally {

            setLoading(false);

        }

    };


    return (

        <div className="fixed inset-0 z-50 bg-black/40
            flex items-center justify-center p-4">

            <div role="dialog"
                aria-modal="true"
                aria-labelledby="deactivate-title"
                className="bg-white rounded-2xl p-6
                    w-full max-w-md shadow-xl">

                <AlertTriangle
                    size={32}
                    className="text-red-600 mb-4"
                />

                <h2 id="deactivate-title"
                    className="text-xl font-bold">

                    Deactivate Agent?

                </h2>

                <p className="text-sm text-slate-500 mt-3">

                    {agent.name} will no longer be eligible
                    to receive new customer conversations.

                    Previous conversations will be preserved.

                </p>

                {agent.activeChats > 0 && (

                    <p className="bg-amber-50 text-amber-700
                        p-3 rounded-lg mt-4 text-sm">

                        This agent must resolve all active
                        conversations before deactivation.

                    </p>

                )}

                <div className="flex justify-end gap-3 mt-6">

                    <button
                        disabled={loading}
                        onClick={onClose}
                        className="border rounded-lg px-4 py-2">

                        Cancel

                    </button>

                    <button
                        disabled={loading || agent.activeChats > 0}
                        onClick={handleDeactivate}
                        className="bg-red-600 text-white
                            rounded-lg px-4 py-2
                            disabled:opacity-50">

                        {loading
                            ? "Processing..."
                            : "Deactivate"}

                    </button>

                </div>

            </div>

        </div>

    );

}
