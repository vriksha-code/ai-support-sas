
import { useState } from "react";

import { AlertTriangle } from "lucide-react";

import toast from "react-hot-toast";

import { useCompany } from "../context/CompanyContext";


export default function DeleteCompanyModal({
    company,
    onClose
}) {

    const { removeCompany } = useCompany();

    const [loading, setLoading] = useState(false);

    const [confirmation, setConfirmation] = useState("");


    const handleDelete = async () => {

        if (confirmation !== company.name) return;

        setLoading(true);

        try {

            await removeCompany(company._id);

            toast.success("Company deleted successfully");

            onClose();

        } catch (error) {

            toast.error(

                error.response?.data?.message ||

                error.message ||

                "Unable to delete company"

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
                aria-labelledby="delete-title"
                className="bg-white rounded-2xl
                    p-6 w-full max-w-md shadow-xl">

                <div className="w-12 h-12 rounded-full
                    bg-red-100 text-red-600
                    flex items-center justify-center mb-4">

                    <AlertTriangle size={26} />

                </div>

                <h2 id="delete-title"
                    className="text-xl font-bold">

                    Delete Company?

                </h2>

                <p className="text-slate-500 text-sm mt-3">

                    You are about to permanently delete

                    {" "}

                    <strong>{company.name}</strong>.

                    This action cannot be undone.

                </p>

                <p className="text-sm mt-5">

                    Type <strong>{company.name}</strong> to confirm.

                </p>

                <input

                    aria-label="Confirm company name"

                    value={confirmation}

                    onChange={(e) =>
                        setConfirmation(e.target.value)
                    }

                    placeholder={company.name}

                    className="w-full border border-slate-200
                        rounded-lg px-4 py-3 mt-2
                        outline-none focus:border-red-500"

                />

                <div className="flex justify-end
                    gap-3 mt-6">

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
                            confirmation !== company.name
                        }

                        onClick={handleDelete}

                        className="px-4 py-2.5
                            bg-red-600 text-white rounded-lg"

                    >

                        {loading ? "Deleting..." : "Delete Company"}

                    </button>

                </div>

            </div>

        </div>

    );

}
