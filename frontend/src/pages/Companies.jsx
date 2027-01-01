
import { useState } from "react";

import {

    Building2,

    Plus,

    Pencil,

    Trash2,

    Globe,

    Search,

    CheckCircle2,

    RefreshCw

} from "lucide-react";

import { useCompany } from "../context/CompanyContext";

import CompanyModal from "../components/CompanyModal";

import DeleteCompanyModal from "../components/DeleteCompanyModal";

import toast from "react-hot-toast";


export default function Companies() {

    const {

        companies,

        selectedCompanyId,

        switchCompany,

        fetchCompanies,

        loading,

        error

    } = useCompany();


    const [search, setSearch] = useState("");

    const [showModal, setShowModal] = useState(false);

    const [editingCompany, setEditingCompany] = useState(null);

    const [deletingCompany, setDeletingCompany] = useState(null);


    const filteredCompanies = companies.filter(company =>

        company.name.toLowerCase().includes(
            search.toLowerCase().trim()
        )

    );


    const handleCreate = () => {

        setEditingCompany(null);

        setShowModal(true);

    };


    const handleEdit = (company) => {

        setEditingCompany(company);

        setShowModal(true);

    };


    const handleSwitch = (company) => {

        switchCompany(company._id);

        toast.success(`Switched to ${company.name}`);

    };


    return (

        <div className="space-y-6">

            {/* Page heading */}

            <div className="flex items-center
                justify-between flex-wrap gap-4">

                <div>

                    <h1 className="text-3xl font-bold">

                        Companies

                    </h1>

                    <p className="text-slate-500 mt-2">

                        Create and manage your business workspaces.

                    </p>

                </div>

                <button

                    onClick={handleCreate}

                    className="flex items-center gap-2
                        bg-indigo-600 hover:bg-indigo-700
                        text-white px-5 py-3 rounded-xl
                        font-medium"

                >

                    <Plus size={20} />

                    Add Company

                </button>

            </div>


            {/* Summary cards */}

            <div className="grid sm:grid-cols-2 gap-4">

                <div className="bg-white border
                    border-slate-200 rounded-xl p-5">

                    <p className="text-sm text-slate-500">

                        Total Companies

                    </p>

                    <h2 className="text-3xl font-bold mt-2">

                        {loading ? "..." : error ? "—" : companies.length}

                    </h2>

                </div>

                <div className="bg-white border
                    border-slate-200 rounded-xl p-5">

                    <p className="text-sm text-slate-500">

                        Current Workspace

                    </p>

                    <h2 className="text-xl font-bold mt-3">

                        {companies.find(
                            company =>
                                company._id === selectedCompanyId
                        )?.name || "No company selected"}

                    </h2>

                </div>

            </div>


            {/* Search and refresh */}

            <div className="flex items-center gap-3">

                <div className="flex items-center gap-3
                    bg-white border border-slate-200
                    rounded-xl px-4 flex-1 max-w-md">

                    <Search size={19}
                        className="text-slate-400" />

                    <input

                        aria-label="Search companies"

                        value={search}

                        onChange={(e) =>
                            setSearch(e.target.value)
                        }

                        placeholder="Search companies..."

                        className="w-full py-3 outline-none"

                    />

                </div>

                <button

                    disabled={loading}

                    onClick={() =>
                        fetchCompanies().catch(() => {})
                    }

                    aria-label="Refresh companies"

                    className="p-3 border border-slate-200
                        rounded-xl bg-white"

                >

                    <RefreshCw size={20}
                        className={loading ? "animate-spin" : ""} />

                </button>

            </div>


            {/* Error state */}

            {error && (

                <div className="bg-red-50 text-red-600
                    rounded-xl p-4">

                    {error}

                </div>

            )}


            {/* Loading state */}

            {loading && (

                <div className="grid md:grid-cols-2
                    xl:grid-cols-3 gap-5">

                    {[1, 2, 3].map(item => (

                        <div

                            key={item}

                            className="h-56 bg-slate-200
                                animate-pulse rounded-xl"

                        />

                    ))}

                </div>

            )}


            {/* Empty state */}

            {!loading &&
                !error &&
                filteredCompanies.length === 0 && (

                <div className="bg-white border
                    border-dashed border-slate-300
                    rounded-xl py-16 text-center">

                    <Building2 size={48}
                        className="mx-auto text-slate-300 mb-4" />

                    <h2 className="text-lg font-semibold">

                        {search
                            ? "No matching companies"
                            : "No companies yet"}

                    </h2>

                    <p className="text-slate-500 mt-2">

                        {search
                            ? "Try a different search term."
                            : "Create your first company to get started."}

                    </p>

                    {!search && (

                        <button

                            onClick={handleCreate}

                            className="mt-5 px-5 py-3
                                bg-indigo-600 text-white rounded-lg"

                        >

                            Create Company

                        </button>

                    )}

                </div>

            )}


            {/* Company cards */}

            {!loading && !error && (

                <div className="grid md:grid-cols-2
                    xl:grid-cols-3 gap-5">

                    {filteredCompanies.map(company => {

                        const isSelected =
                            company._id === selectedCompanyId;

                        return (

                            <div

                                key={company._id}

                                className={`bg-white rounded-xl
                                    border p-5 transition
                                    ${isSelected
                                        ? "border-indigo-500"
                                        : "border-slate-200"
                                    }`}

                            >

                                <div className="flex
                                    items-start justify-between">

                                    <div className="w-12 h-12
                                        bg-indigo-50 rounded-xl
                                        text-indigo-600 flex
                                        items-center justify-center">

                                        <Building2 size={26} />

                                    </div>

                                    {isSelected && (

                                        <span className="flex
                                            items-center gap-1
                                            text-green-700
                                            text-xs font-medium">

                                            <CheckCircle2 size={15} />

                                            Selected

                                        </span>

                                    )}

                                </div>


                                <h2 className="text-xl
                                    font-bold mt-4">

                                    {company.name}

                                </h2>

                                <p className="text-sm
                                    text-slate-500 mt-2
                                    min-h-10 break-words">

                                    {company.description ||
                                        "No description provided"}

                                </p>


                                <div className="flex
                                    items-center gap-2
                                    text-sm text-slate-500 mt-4">

                                    <Globe size={16}
                                        className="shrink-0" />

                                    <span className="truncate">

                                        {company.website ||
                                            "No website added"}

                                    </span>

                                </div>


                                <div className="flex
                                    items-center gap-2 mt-5
                                    pt-4 border-t border-slate-100">

                                    <button

                                        disabled={isSelected}

                                        onClick={() =>
                                            handleSwitch(company)
                                        }

                                        className="flex-1
                                            border border-indigo-200
                                            text-indigo-600
                                            rounded-lg px-3 py-2
                                            text-sm font-medium"

                                    >

                                        {isSelected
                                            ? "Current Workspace"
                                            : "Switch Company"}

                                    </button>

                                    <button

                                        onClick={() =>
                                            handleEdit(company)
                                        }

                                        title="Edit company"

                                        aria-label={`Edit ${company.name}`}

                                        className="p-2 rounded-lg
                                            text-slate-500
                                            hover:bg-slate-100"

                                    >

                                        <Pencil size={18} />

                                    </button>

                                    <button

                                        onClick={() =>
                                            setDeletingCompany(company)
                                        }

                                        title="Delete company"

                                        aria-label={`Delete ${company.name}`}

                                        className="p-2 rounded-lg
                                            text-red-500
                                            hover:bg-red-50"

                                    >

                                        <Trash2 size={18} />

                                    </button>

                                </div>

                            </div>

                        );

                    })}

                </div>

            )}


            {/* Create and edit modal */}

            {showModal && (

                <CompanyModal

                    company={editingCompany}

                    onClose={() => {

                        setShowModal(false);

                        setEditingCompany(null);

                    }}

                />

            )}


            {/* Delete confirmation modal */}

            {deletingCompany && (

                <DeleteCompanyModal

                    company={deletingCompany}

                    onClose={() =>
                        setDeletingCompany(null)
                    }

                />

            )}

        </div>

    );

}
