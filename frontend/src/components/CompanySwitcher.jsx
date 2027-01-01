
import { Building2 } from "lucide-react";

import { useCompany } from "../context/CompanyContext";


export default function CompanySwitcher() {

    const {
        companies,
        selectedCompanyId,
        switchCompany,
        loading
    } = useCompany();


    return (

        <div className="flex items-center gap-2
            border border-slate-200 rounded-lg
            px-3 py-2 bg-white">

            <Building2
                size={18}
                className="text-indigo-600 shrink-0"
            />

            <select

                aria-label="Select company"

                value={selectedCompanyId}

                disabled={loading || companies.length === 0}

                onChange={(e) =>
                    switchCompany(e.target.value)
                }

                className="text-sm font-medium
                    outline-none bg-transparent
                    max-w-48"

            >

                {companies.length === 0 && (

                    <option value="">

                        {loading
                            ? "Loading companies..."
                            : "No companies"}

                    </option>

                )}

                {companies.map(company => (

                    <option
                        key={company._id}
                        value={company._id}
                    >

                        {company.name}

                    </option>

                ))}

            </select>

        </div>

    );

}
