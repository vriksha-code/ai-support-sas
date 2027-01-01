
import { useState } from "react";

import { AlertTriangle } from "lucide-react";

import toast from "react-hot-toast";

import { deleteKnowledge } from "../api/knowledgeApi";


export default function DeleteKnowledgeModal({

    knowledge,
    onClose,
    onSuccess

}) {

    const [confirmation, setConfirmation] = useState("");

    const [loading, setLoading] = useState(false);


    const handleDelete = async () => {

        if (confirmation !== "DELETE" || loading) {

            return;

        }

        setLoading(true);

        try {

            await deleteKnowledge(knowledge._id);

            toast.success("Knowledge deleted");

            onSuccess();

        } catch (error) {

            toast.error(

                error.response?.data?.message ||

                error.message ||

                "Unable to delete knowledge"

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
                aria-labelledby="delete-knowledge-title"
                className="bg-white rounded-2xl
                    p-6 w-full max-w-md shadow-xl">

                <div className="w-12 h-12
                    bg-red-100 text-red-600
                    rounded-full flex items-center
                    justify-center mb-4">

                    <AlertTriangle size={26} />

                </div>

                <h2 id="delete-knowledge-title"
                    className="text-xl font-bold">

                    Delete Knowledge?

                </h2>

                <p className="text-sm text-slate-500 mt-3">

                    You are about to permanently delete

                    {" "}

                    <strong>{knowledge.title}</strong>.

                    The chatbot may no longer be able
                    to answer questions using this information.

                </p>

                <p className="text-sm mt-5">

                    Type <strong>DELETE</strong> to confirm.

                </p>

                <input
                    aria-label="Confirm deletion"
                    value={confirmation}
                    onChange={e => setConfirmation(e.target.value)}
                    disabled={loading}
                    placeholder="DELETE"
                    className="w-full mt-2 border
                        border-slate-200 rounded-lg
                        px-4 py-3 outline-none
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
                            confirmation !== "DELETE"
                        }
                        onClick={handleDelete}
                        className="px-4 py-2.5 bg-red-600
                            text-white rounded-lg
                            disabled:opacity-50"
                    >

                        {loading ? "Deleting..." : "Delete"}

                    </button>

                </div>

            </div>

        </div>

    );

}
