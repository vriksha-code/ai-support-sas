
import { useState } from "react";
import { X, Headset } from "lucide-react";
import toast from "react-hot-toast";

import {
    createAgent,
    updateAgent
} from "../api/agentApi";


export default function AgentModal({
    company,
    chatbots,
    agent,
    onClose,
    onSuccess
}) {

    const isEditing = Boolean(agent);

    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({

        name: agent?.name || "",

        email: agent?.email || "",

        password: "",

        maxChats: agent?.maxChats || 3,

        chatbotIds: (agent?.chatbots || []).map(
            bot => typeof bot === "string"
                ? bot
                : bot._id
        )

    });


    const handleChange = e => {

        setForm(previous => ({
            ...previous,
            [e.target.name]: e.target.value
        }));

    };


    const toggleChatbot = id => {

        setForm(previous => ({

            ...previous,

            chatbotIds: previous.chatbotIds.includes(id)
                ? previous.chatbotIds.filter(
                    item => item !== id
                )
                : [...previous.chatbotIds, id]

        }));

    };


    const handleSubmit = async e => {

        e.preventDefault();

        if (loading) return;

        if (!form.name.trim()) {
            return toast.error("Name is required");
        }

        if (!isEditing && form.password.length < 8) {
            return toast.error(
                "Password must contain at least 8 characters"
            );
        }

        if (form.chatbotIds.length === 0) {
            return toast.error(
                "Select at least one chatbot"
            );
        }

        const maxChats = Number(form.maxChats);

        if (!Number.isInteger(maxChats) || maxChats < 1) {
            return toast.error("Invalid maximum chats");
        }

        setLoading(true);

        try {

            if (isEditing) {

                await updateAgent(agent._id, {

                    name: form.name.trim(),

                    chatbotIds: form.chatbotIds,

                    maxChats

                });

                toast.success("Agent updated");

            } else {

                await createAgent({

                    name: form.name.trim(),

                    email: form.email.trim(),

                    password: form.password,

                    companyId: company._id,

                    chatbotIds: form.chatbotIds,

                    maxChats

                });

                toast.success("Agent created");

            }

            onSuccess();

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to save agent"
            );

        } finally {

            setLoading(false);

        }

    };


    const inputClass = "w-full mt-2 border border-slate-200 rounded-lg px-4 py-3 outline-none focus:border-indigo-500";


    return (

        <div className="fixed inset-0 z-50 bg-black/40
            flex items-center justify-center p-4">

            <div role="dialog"
                aria-modal="true"
                aria-labelledby="agent-title"
                className="bg-white rounded-2xl shadow-xl
                    w-full max-w-xl max-h-[90vh]
                    overflow-y-auto p-6">

                <div className="flex items-center
                    justify-between mb-6">

                    <div className="flex items-center gap-3">

                        <Headset className="text-indigo-600"
                            size={30} />

                        <div>

                            <h2 id="agent-title"
                                className="text-xl font-bold">

                                {isEditing
                                    ? "Edit Agent"
                                    : "Create Agent"}

                            </h2>

                            <p className="text-sm text-slate-500">
                                {company.name}
                            </p>

                        </div>

                    </div>

                    <button disabled={loading}
                        onClick={onClose}
                        aria-label="Close">

                        <X size={22} />

                    </button>

                </div>


                <form onSubmit={handleSubmit}
                    className="space-y-4">

                    <label className="block text-sm font-medium">

                        Full Name

                        <input
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            required
                            className={inputClass}
                        />

                    </label>


                    <label className="block text-sm font-medium">

                        Email

                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            required
                            disabled={isEditing}
                            className={inputClass}
                        />

                    </label>


                    {!isEditing && (

                        <label className="block text-sm font-medium">

                            Initial Password

                            <input
                                type="password"
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                autoComplete="new-password"
                                minLength={8}
                                required
                                className={inputClass}
                            />

                        </label>

                    )}


                    <label className="block text-sm font-medium">

                        Maximum Simultaneous Chats

                        <input
                            type="number"
                            name="maxChats"
                            min={Math.max(1, agent?.activeChats || 0)}
                            step={1}
                            value={form.maxChats}
                            onChange={handleChange}
                            required
                            className={inputClass}
                        />

                    </label>


                    <div>

                        <p className="text-sm font-medium mb-3">
                            Assign Chatbots
                        </p>

                        <div className="space-y-2">

                            {chatbots.map(bot => (

                                <label
                                    key={bot._id}
                                    className="flex items-center
                                        gap-3 border border-slate-200
                                        rounded-lg p-3">

                                    <input
                                        type="checkbox"
                                        checked={form.chatbotIds
                                            .includes(bot._id)}
                                        disabled={
                                            loading ||
                                            (isEditing &&
                                            agent.activeChats > 0)
                                        }
                                        onChange={() =>
                                            toggleChatbot(bot._id)
                                        }
                                    />

                                    <span>{bot.name}</span>

                                </label>

                            ))}

                            {chatbots.length === 0 && (
                                <p className="text-sm text-slate-500">
                                    Create a chatbot first.
                                </p>
                            )}

                        </div>

                        {isEditing && agent.activeChats > 0 && (
                            <p className="text-xs text-amber-600 mt-2">
                                Chatbot assignments cannot be changed
                                while the agent has active conversations.
                            </p>
                        )}

                    </div>


                    <div className="flex justify-end gap-3 pt-4">

                        <button
                            type="button"
                            disabled={loading}
                            onClick={onClose}
                            className="border rounded-lg px-5 py-3">

                            Cancel

                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-indigo-600 text-white
                                rounded-lg px-5 py-3
                                disabled:opacity-50">

                            {loading ? "Saving..." : "Save Agent"}

                        </button>

                    </div>

                </form>

            </div>

        </div>

    );

}
