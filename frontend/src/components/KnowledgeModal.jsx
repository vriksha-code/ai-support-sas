
import { useState } from "react";

import { BookOpen, X } from "lucide-react";

import toast from "react-hot-toast";

import {
    createKnowledge,
    updateKnowledge
} from "../api/knowledgeApi";


export default function KnowledgeModal({

    chatbot,
    knowledge,
    onClose,
    onSuccess

}) {

    const isEditing = Boolean(knowledge);

    const [title, setTitle] = useState(
        knowledge?.title || ""
    );

    const [content, setContent] = useState(
        knowledge?.content || ""
    );

    const [loading, setLoading] = useState(false);


    const handleSubmit = async (e) => {

        e.preventDefault();

        if (loading) return;

        if (!title.trim() || !content.trim()) {

            return toast.error(
                "Title and content are required"
            );

        }

        setLoading(true);

        try {

            if (isEditing) {

                await updateKnowledge(
                    knowledge._id,
                    {
                        title: title.trim(),
                        content: content.trim()
                    }
                );

                toast.success("Knowledge updated");

            } else {

                await createKnowledge({

                    chatbotId: chatbot._id,

                    title: title.trim(),

                    content: content.trim()

                });

                toast.success("Knowledge added");

            }

            onSuccess();

        } catch (error) {

            toast.error(

                error.response?.data?.message ||

                error.message ||

                "Unable to save knowledge"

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
                aria-labelledby="knowledge-title"
                className="bg-white rounded-2xl
                    shadow-xl w-full max-w-2xl
                    max-h-[90vh] overflow-y-auto p-6">

                <div className="flex items-center
                    justify-between mb-6">

                    <div className="flex items-center gap-3">

                        <div className="p-3 rounded-xl
                            bg-indigo-50 text-indigo-600">

                            <BookOpen size={26} />

                        </div>

                        <div>

                            <h2 id="knowledge-title"
                                className="text-xl font-bold">

                                {isEditing
                                    ? "Edit Knowledge"
                                    : "Add Knowledge"}

                            </h2>

                            <p className="text-sm text-slate-500">

                                Chatbot: {chatbot.name}

                            </p>

                        </div>

                    </div>

                    <button
                        disabled={loading}
                        onClick={onClose}
                        aria-label="Close"
                    >

                        <X size={22} />

                    </button>

                </div>


                <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                >

                    <div>

                        <label htmlFor="record-title"
                            className="text-sm font-medium">

                            Title *

                        </label>

                        <input
                            id="record-title"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            required
                            disabled={loading}
                            placeholder="Product name or policy title"
                            className="w-full mt-2 border
                                border-slate-200 rounded-lg
                                px-4 py-3 outline-none
                                focus:border-indigo-500"
                        />

                    </div>


                    <div>

                        <label htmlFor="record-content"
                            className="text-sm font-medium">

                            Knowledge Content *

                        </label>

                        <textarea
                            id="record-content"
                            value={content}
                            onChange={e => setContent(e.target.value)}
                            required
                            disabled={loading}
                            rows={12}
                            placeholder="Enter product details, FAQs, policies..."
                            className="w-full mt-2 border
                                border-slate-200 rounded-lg
                                px-4 py-3 outline-none
                                focus:border-indigo-500"
                        />

                        <p className="text-xs
                            text-slate-500 mt-2">

                            {content.length} characters

                        </p>

                    </div>


                    <div className="bg-indigo-50
                        text-indigo-700 rounded-lg
                        p-3 text-sm">

                        Your backend will process this content
                        and generate searchable embeddings.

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
                                rounded-lg disabled:opacity-50"
                        >

                            {loading
                                ? "Processing knowledge..."
                                : "Save Knowledge"}

                        </button>

                    </div>

                </form>

            </div>

        </div>

    );

}
