
import { useState } from "react";

import { AlertTriangle } from "lucide-react";

import toast from "react-hot-toast";

import { useChatbot } from "../context/ChatbotContext";


export default function DeleteChatbotModal({
    chatbot,
    onClose
}) {

    const { removeChatbot } = useChatbot();

    const [confirmation, setConfirmation] = useState("");

    const [loading, setLoading] = useState(false);


    const handleDelete = async () => {

        if (confirmation !== chatbot.name) return;

        setLoading(true);

        try {

            await removeChatbot(chatbot._id);

            toast.success("Chatbot deleted successfully");

            onClose();

        } catch (error) {

            toast.error(

                error.response?.data?.message ||

                error.message ||

                "Unable to delete chatbot"

            );

        } finally {

            setLoading(false);

        }

    };


    return (

        <div className="fixed inset-0 z-50
            bg-black/40 flex items-center
            justify-center p-4">

            <div role="dialog"
                aria-modal="true"
                aria-labelledby="delete-bot-title"
                className="bg-white rounded-2xl
                    p-6 w-full max-w-md shadow-xl">

                <div className="w-12 h-12 bg-red-100
                    text-red-600 rounded-full flex
                    items-center justify-center mb-4">

                    <AlertTriangle size={26} />

                </div>

                <h2 id="delete-bot-title"
                    className="text-xl font-bold">

                    Delete Chatbot?

                </h2>

                <p className="text-sm text-slate-500 mt-3">

                    You are about to permanently delete

                    {" "}

                    <strong>{chatbot.name}</strong>.

                    This action cannot be undone.

                </p>

                <p className="text-sm mt-5">

                    Type <strong>{chatbot.name}</strong>
                    {" "}to confirm.

                </p>

                <input
                    aria-label="Confirm chatbot name"
                    value={confirmation}
                    onChange={(e) =>
                        setConfirmation(e.target.value)
                    }
                    placeholder={chatbot.name}
                    className="w-full border border-slate-200
                        rounded-lg px-4 py-3 mt-2 outline-none
                        focus:border-red-500"
                />

                <div className="flex justify-end gap-3 mt-6">

                    <button
                        disabled={loading}
                        onClick={onClose}
                        className="px-4 py-2.5 border
                            border-slate-200 rounded-lg"
                    >

                        Cancel

                    </button>

                    <button
                        disabled={
                            loading ||
                            confirmation !== chatbot.name
                        }
                        onClick={handleDelete}
                        className="px-4 py-2.5 bg-red-600
                            text-white rounded-lg"
                    >

                        {loading ? "Deleting..." : "Delete Chatbot"}

                    </button>

                </div>

            </div>

        </div>

    );

}
