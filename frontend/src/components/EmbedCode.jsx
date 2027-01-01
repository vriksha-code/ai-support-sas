
import { useState } from "react";

import {
    Code2,
    Copy,
    Check
} from "lucide-react";

import toast from "react-hot-toast";


export default function EmbedCode({

    code,
    isPublic,
    chatbotId

}) {

    const [copied, setCopied] = useState(false);


    const copyCode = async () => {

        if (!code) return;

        try {

            await navigator.clipboard.writeText(code);

            setCopied(true);

            toast.success("Integration code copied");

        } catch {

            toast.error(
                "Unable to copy. Please copy the code manually."
            );

        }

    };


    return (

        <div className="bg-white border
            border-slate-200 rounded-2xl p-6">

            <div className="flex items-center gap-3">

                <div className="bg-indigo-100
                    text-indigo-600 rounded-xl p-3">

                    <Code2 size={23} />

                </div>

                <div>

                    <h2 className="text-lg font-bold">

                        Website Integration Code

                    </h2>

                    <p className="text-sm text-slate-500">

                        Install your chatbot on any
                        permitted website.

                    </p>

                </div>

            </div>


            {!isPublic && (

                <div className="bg-amber-50
                    text-amber-700 rounded-xl
                    p-4 text-sm mt-5">

                    Your chatbot is currently private.
                    Publish it before using the widget
                    on a customer website.

                </div>

            )}


            <div className="relative bg-slate-950
                rounded-xl mt-5 p-5">

                <div className="flex items-center
                    justify-between mb-4">

                    <span className="text-xs
                        text-slate-400">

                        HTML

                    </span>

                    <button

                        disabled={!code}

                        onClick={copyCode}

                        className="flex items-center gap-2
                            bg-slate-800 text-white
                            rounded-lg px-3 py-2 text-sm
                            disabled:opacity-50"

                    >

                        {copied
                            ? <Check size={16} />
                            : <Copy size={16} />}

                        {copied ? "Copied" : "Copy Code"}

                    </button>

                </div>


                <pre className="text-green-400
                    text-sm whitespace-pre-wrap
                    break-all overflow-x-auto">

                    {code ||
                        "Integration code is not available yet."}

                </pre>

            </div>


            <div className="mt-6">

                <h3 className="font-semibold">

                    Installation Instructions

                </h3>

                <ol className="list-decimal pl-5
                    mt-3 space-y-3 text-sm
                    text-slate-600">

                    <li>

                        Add your website origin to
                        Allowed Domains.

                    </li>

                    <li>

                        Save your widget settings.

                    </li>

                    <li>

                        Publish your chatbot.

                    </li>

                    <li>

                        Copy the integration code above.

                    </li>

                    <li>

                        Paste the code before the closing
                        {" </body> "} tag of your website.

                    </li>

                    <li>

                        Save and reload your website.

                    </li>

                </ol>

            </div>


            <div className="bg-slate-50
                rounded-xl p-4 mt-6">

                <p className="text-xs text-slate-500">

                    Chatbot ID

                </p>

                <p className="font-mono text-sm
                    break-all mt-1">

                    {chatbotId}

                </p>

            </div>

        </div>

    );

}
