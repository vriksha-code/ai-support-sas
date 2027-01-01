
import { useState } from "react";

import { X, Building2 } from "lucide-react";

import toast from "react-hot-toast";

import { useCompany } from "../context/CompanyContext";


export default function CompanyModal({
    company,
    onClose
}) {

    const { addCompany, editCompany } = useCompany();

    const isEditing = Boolean(company);

    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({

        name: company?.name || "",

        description: company?.description || "",

        website: company?.website || ""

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

            return toast.error("Company name is required");

        }

        if (form.website.trim()) {

            try {

                const url = new URL(form.website.trim());

                if (!["http:", "https:"].includes(url.protocol)) {

                    throw new Error("Invalid protocol");

                }

            } catch {

                return toast.error(
                    "Enter a valid website URL"
                );

            }

        }

        setLoading(true);

        const companyData = {

            name: form.name.trim(),

            description: form.description.trim(),

            website: form.website.trim()

        };

        try {

            if (isEditing) {

                await editCompany(
                    company._id,
                    companyData
                );

                toast.success(
                    "Company updated successfully"
                );

            } else {

                await addCompany(companyData);

                toast.success(
                    "Company created successfully"
                );

            }

            onClose();

        } catch (error) {

            toast.error(

                error.response?.data?.message ||

                error.message ||

                "Unable to save company"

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
                aria-labelledby="company-modal-title"
                className="bg-white rounded-2xl
                    shadow-xl w-full max-w-lg
                    max-h-[90vh] overflow-y-auto p-6">

                <div className="flex items-center
                    justify-between mb-6">

                    <div className="flex items-center gap-3">

                        <div className="p-3 rounded-xl
                            bg-indigo-50 text-indigo-600">

                            <Building2 size={24} />

                        </div>

                        <div>

                            <h2 id="company-modal-title"
                                className="text-xl font-bold">

                                {isEditing
                                    ? "Edit Company"
                                    : "Create Company"}

                            </h2>

                            <p className="text-sm text-slate-500">

                                Manage your company details

                            </p>

                        </div>

                    </div>

                    <button
                        type="button"
                        disabled={loading}
                        onClick={onClose}
                        aria-label="Close modal"
                    >

                        <X size={22} />

                    </button>

                </div>


                <form onSubmit={handleSubmit}
                    className="space-y-5">

                    <div>

                        <label htmlFor="company-name"
                            className="text-sm font-medium">

                            Company name *

                        </label>

                        <input
                            id="company-name"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="Enter company name"
                            required
                            maxLength={100}
                            className="w-full mt-2 border
                                border-slate-200 rounded-lg
                                px-4 py-3 outline-none
                                focus:border-indigo-500"
                        />

                    </div>


                    <div>

                        <label htmlFor="company-website"
                            className="text-sm font-medium">

                            Website

                        </label>

                        <input
                            id="company-website"
                            type="url"
                            name="website"
                            value={form.website}
                            onChange={handleChange}
                            placeholder="https://company.com"
                            className="w-full mt-2 border
                                border-slate-200 rounded-lg
                                px-4 py-3 outline-none
                                focus:border-indigo-500"
                        />

                    </div>


                    <div>

                        <label htmlFor="company-description"
                            className="text-sm font-medium">

                            Description

                        </label>

                        <textarea
                            id="company-description"
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            rows={4}
                            maxLength={500}
                            placeholder="Describe your company"
                            className="w-full mt-2 border
                                border-slate-200 rounded-lg
                                px-4 py-3 outline-none
                                focus:border-indigo-500"
                        />

                    </div>


                    <div className="flex justify-end
                        gap-3 pt-4 border-t border-slate-100">

                        <button
                            type="button"
                            disabled={loading}
                            onClick={onClose}
                            className="px-5 py-2.5 rounded-lg
                                border border-slate-200"
                        >

                            Cancel

                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="px-5 py-2.5 rounded-lg
                                bg-indigo-600 text-white
                                font-medium hover:bg-indigo-700"
                        >

                            {loading
                                ? "Saving..."
                                : isEditing
                                    ? "Save Changes"
                                    : "Create Company"}

                        </button>

                    </div>

                </form>

            </div>

        </div>

    );

}
