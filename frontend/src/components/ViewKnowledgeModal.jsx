
import { BookOpen, X } from "lucide-react";


export default function ViewKnowledgeModal({

    knowledge,
    onClose

}) {

    return (

        <div className="fixed inset-0 z-50
            bg-black/40 flex items-center
            justify-center p-4">

            <div role="dialog"
                aria-modal="true"
                aria-labelledby="view-knowledge-title"
                className="bg-white rounded-2xl
                    shadow-xl w-full max-w-2xl
                    max-h-[85vh] overflow-y-auto p-6">

                <div className="flex items-start
                    justify-between gap-4 mb-5">

                    <div className="flex items-center gap-3">

                        <div className="p-3 rounded-xl
                            bg-indigo-50 text-indigo-600">

                            <BookOpen size={25} />

                        </div>

                        <div>

                            <h2 id="view-knowledge-title"
                                className="text-xl font-bold
                                    break-words">

                                {knowledge.title}

                            </h2>

                            <p className="text-sm
                                text-slate-500 uppercase">

                                {knowledge.sourceType || "text"}

                            </p>

                        </div>

                    </div>

                    <button
                        onClick={onClose}
                        aria-label="Close"
                    >

                        <X size={22} />

                    </button>

                </div>


                <div className="bg-slate-50
                    border border-slate-200
                    rounded-xl p-5 text-sm
                    whitespace-pre-wrap break-words">

                    {knowledge.content}

                </div>


                <div className="mt-5 text-xs text-slate-500">

                    Created:{" "}

                    {knowledge.createdAt
                        ? new Date(
                            knowledge.createdAt
                        ).toLocaleString()
                        : "Unknown"}

                </div>


                <div className="flex justify-end mt-5">

                    <button
                        onClick={onClose}
                        className="px-5 py-2.5
                            bg-indigo-600 text-white rounded-lg"
                    >

                        Close

                    </button>

                </div>

            </div>

        </div>

    );

}
