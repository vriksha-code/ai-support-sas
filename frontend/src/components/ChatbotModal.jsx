
import { useState } from "react";

import { Bot, X } from "lucide-react";

import toast from "react-hot-toast";

import { useCompany } from "../context/CompanyContext";

import { useChatbot } from "../context/ChatbotContext";


export default function ChatbotModal({
    chatbot,
    onClose
}) {

    const { selectedCompany } = useCompany();

    const { addChatbot, editChatbot } = useChatbot();

    const isEditing = Boolean(chatbot);

    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({

        name: chatbot?.name || "",

        description: chatbot?.description || "",

        instructions: chatbot?.instructions ||
            "You are a helpful customer support assistant. " +
            "Answer using the provided company knowledge. " +
            "Do not invent information."

    });


    const handleChange = (e) => {

        setForm(previous => ({

            ...previous,

            [e.target.name]: e.target.value

        }));

    };


    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!form.name.trim()) {

            return toast.error("Chatbot name is required");

        }

        if (!form.instructions.trim()) {

            return toast.error("Instructions are required");

        }

        setLoading(true);

        const data = {

            name: form.name.trim(),

            description: form.description.trim(),

            instructions: form.instructions.trim()

        };

        try {

            if (isEditing) {

                await editChatbot(chatbot._id, data);

                toast.success("Chatbot updated");

            } else {

                await addChatbot(data);

                toast.success("Chatbot created");

            }

            onClose();

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to save chatbot"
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
                aria-labelledby="chatbot-modal-title"
                className="bg-white rounded-2xl
                    shadow-xl w-full max-w-xl
                    max-h-[90vh] overflow-y-auto p-6">

                <div className="flex items-center
                    justify-between mb-6">

                    <div className="flex items-center gap-3">

                        <div className="p-3 bg-indigo-50
                            rounded-xl text-indigo-600">

                            <Bot size={26} />

                        </div>

                        <div>

                            <h2 id="chatbot-modal-title"
                                className="text-xl font-bold">

                                {isEditing
                                    ? "Edit Chatbot"
                                    : "Create Chatbot"}

                            </h2>

                            <p className="text-sm text-slate-500">

                                Company: {selectedCompany?.name}

                            </p>

                        </div>

                    </div>

                    <button
                        type="button"
                        disabled={loading}
                        onClick={onClose}
                        aria-label="Close"
                    >

                        <X size={22} />

                    </button>

                </div>


                <form onSubmit={handleSubmit}
                    className="space-y-5">

                    <div>

                        <label htmlFor="bot-name"
                            className="text-sm font-medium">

                            Chatbot name *

                        </label>

                        <input
                            id="bot-name"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            required
                            maxLength={100}
                            placeholder="Mobile Support Bot"
                            className="w-full mt-2 border
                                border-slate-200 rounded-lg
                                px-4 py-3 outline-none
                                focus:border-indigo-500"
                        />

                    </div>


                    <div>

                        <label htmlFor="bot-description"
                            className="text-sm font-medium">

                            Description

                        </label>

                        <textarea
                            id="bot-description"
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            rows={3}
                            maxLength={500}
                            placeholder="What does this chatbot do?"
                            className="w-full mt-2 border
                                border-slate-200 rounded-lg
                                px-4 py-3 outline-none
                                focus:border-indigo-500"
                        />

                    </div>


                    <div>

                        <label htmlFor="bot-instructions"
                            className="text-sm font-medium">

                            AI Instructions *

                        </label>

                        <textarea
                            id="bot-instructions"
                            name="instructions"
                            value={form.instructions}
                            onChange={handleChange}
                            rows={6}
                            required
                            maxLength={5000}
                            className="w-full mt-2 border
                                border-slate-200 rounded-lg
                                px-4 py-3 outline-none
                                focus:border-indigo-500"
                        />

                        <p className="text-xs
                            text-slate-500 mt-2">

                            Define how the AI should respond
                            to customer questions.

                        </p>

                    </div>


                    <div className="flex justify-end
                        gap-3 pt-4 border-t border-slate-100">

                        <button
                            type="button"
                            disabled={loading}
                            onClick={onClose}
                            className="px-5 py-2.5 border
                                border-slate-200 rounded-lg"
                        >

                            Cancel

                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="px-5 py-2.5
                                bg-indigo-600 text-white
                                rounded-lg font-medium"
                        >

                            {loading
                                ? "Saving..."
                                : isEditing
                                    ? "Save Changes"
                                    : "Create Chatbot"}

                        </button>

                    </div>

                </form>

            </div>

        </div>

    );

}
