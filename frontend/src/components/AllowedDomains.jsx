
import { useState } from "react";

import {
    Globe,
    Plus,
    Trash2,
    ShieldCheck
} from "lucide-react";

import toast from "react-hot-toast";


export default function AllowedDomains({

    domains = [],
    onChange,
    disabled

}) {

    const [domain, setDomain] = useState("");


    const addDomain = e => {

        e.preventDefault();

        const value = domain.trim();

        if (!value) {

            toast.error("Enter a website origin");

            return;

        }


        try {

            const url = new URL(value);


            if (
                !["http:", "https:"].includes(url.protocol) ||
                url.pathname !== "/" ||
                url.search ||
                url.hash ||
                url.username ||
                url.password
            ) {

                throw new Error("Invalid website origin");

            }


            const origin = url.origin;


            if (domains.includes(origin)) {

                toast.error("Domain already exists");

                return;

            }


            onChange([...domains, origin]);

            setDomain("");


        } catch {

            toast.error(
                "Enter a valid origin such as https://example.com"
            );

        }

    };


    const removeDomain = value => {

        onChange(
            domains.filter(item => item !== value)
        );

    };


    return (

        <div className="bg-white border
            border-slate-200 rounded-2xl p-6">

            <div className="flex items-center gap-3">

                <div className="bg-green-100
                    text-green-600 rounded-xl p-3">

                    <ShieldCheck size={23} />

                </div>

                <div>

                    <h2 className="text-lg font-bold">

                        Allowed Domains

                    </h2>

                    <p className="text-sm text-slate-500">

                        Manage websites permitted to embed
                        your chatbot.

                    </p>

                </div>

            </div>


            <form onSubmit={addDomain}
                className="flex gap-3 mt-5">

                <input

                    value={domain}

                    disabled={disabled}

                    onChange={e =>
                        setDomain(e.target.value)
                    }

                    placeholder="https://example.com"

                    className="flex-1 min-w-0 border
                        border-slate-200 rounded-xl
                        px-4 py-3 outline-none
                        focus:border-indigo-500"

                />

                <button

                    type="submit"

                    disabled={disabled}

                    className="bg-indigo-600 text-white
                        rounded-xl px-4 flex items-center
                        gap-2 disabled:opacity-50"

                >

                    <Plus size={18} />

                    Add

                </button>

            </form>


            <div className="space-y-3 mt-5">

                {domains.map(value => (

                    <div

                        key={value}

                        className="flex items-center
                            justify-between gap-3
                            border border-slate-200
                            rounded-xl p-3"

                    >

                        <div className="flex items-center
                            gap-3 min-w-0">

                            <Globe size={20}
                                className="text-indigo-600
                                    shrink-0" />

                            <span className="text-sm break-all">

                                {value}

                            </span>

                        </div>


                        <button

                            type="button"

                            disabled={disabled}

                            onClick={() => removeDomain(value)}

                            aria-label={`Remove ${value}`}

                            className="text-red-500
                                hover:text-red-700"

                        >

                            <Trash2 size={18} />

                        </button>

                    </div>

                ))}


                {domains.length === 0 && (

                    <div className="bg-slate-50
                        rounded-xl p-5 text-center
                        text-sm text-slate-500">

                        No allowed domains added yet.

                    </div>

                )}

            </div>


            <div className="bg-slate-50 rounded-xl
                p-4 mt-5 text-sm text-slate-600">

                Add at least one allowed website origin
                before publishing your chatbot.

                Include http:// or https:// and the port
                number when required. Do not include
                website paths.

            </div>

        </div>

    );

}
