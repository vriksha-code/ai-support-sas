
import { useState } from "react";

import {
    Bot,
    MessageCircle,
    X,
    Send
} from "lucide-react";


export default function WidgetPreview({

    config,
    chatbotName

}) {

    const [isOpen, setIsOpen] = useState(true);

    const isLeft =
        config.position === "bottom-left";


    return (

        <div className="bg-white border
            border-slate-200 rounded-2xl p-6">

            <h2 className="text-lg font-bold">

                Live Preview

            </h2>

            <p className="text-sm text-slate-500 mt-1">

                See how your chatbot will appear
                on your website.

            </p>


            <div className="relative bg-slate-100
                border border-slate-200 rounded-xl
                h-[470px] mt-5 overflow-hidden">

                {/* Demo Website */}

                <div className="bg-white border-b
                    border-slate-200 p-4">

                    <div className="flex gap-2">

                        <div className="w-3 h-3
                            bg-red-400 rounded-full" />

                        <div className="w-3 h-3
                            bg-yellow-400 rounded-full" />

                        <div className="w-3 h-3
                            bg-green-400 rounded-full" />

                    </div>

                    <div className="bg-slate-100
                        rounded-lg mt-3 px-3 py-2
                        text-xs text-slate-500">

                        yourcompany.com

                    </div>

                </div>


                <div className="p-6 space-y-4">

                    <div className="h-5 w-1/2
                        bg-slate-200 rounded" />

                    <div className="h-3 w-full
                        bg-slate-200 rounded" />

                    <div className="h-3 w-3/4
                        bg-slate-200 rounded" />

                    <div className="grid grid-cols-2 gap-3">

                        <div className="h-24
                            bg-slate-200 rounded-xl" />

                        <div className="h-24
                            bg-slate-200 rounded-xl" />

                    </div>

                </div>


                {/* Chat Window */}

                {isOpen && (

                    <div className={`absolute bottom-20
                        w-[calc(100%-32px)] max-w-[310px]
                        bg-white shadow-xl rounded-2xl
                        overflow-hidden ${
                            isLeft ? "left-4" : "right-4"
                        }`}>

                        <div

                            style={{
                                backgroundColor:
                                    config.primaryColor
                            }}

                            className="text-white p-4
                                flex items-center
                                justify-between"

                        >

                            <div className="flex
                                items-center gap-2">

                                <Bot size={24} />

                                <div>

                                    <h3 className="font-semibold">

                                        {chatbotName}

                                    </h3>

                                    <p className="text-xs
                                        opacity-80">

                                        AI Customer Support

                                    </p>

                                </div>

                            </div>


                            <button
                                onClick={() => setIsOpen(false)}
                                aria-label="Close preview">

                                <X size={19} />

                            </button>

                        </div>


                        <div className="h-40 p-4
                            bg-slate-50 overflow-y-auto">

                            <div className="bg-white
                                border border-slate-200
                                rounded-xl p-3 text-sm
                                whitespace-pre-wrap break-words">

                                {config.welcomeMessage ||
                                    "Hello! How can I help you?"}

                            </div>

                        </div>


                        <div className="p-3 flex gap-2
                            border-t border-slate-200">

                            <input

                                disabled

                                placeholder="Type a message..."

                                className="min-w-0 flex-1
                                    border border-slate-200
                                    rounded-lg px-3 py-2
                                    text-sm"

                            />

                            <button

                                disabled

                                aria-label="Preview send button"

                                style={{
                                    backgroundColor:
                                        config.primaryColor
                                }}

                                className="text-white
                                    rounded-lg px-3"

                            >

                                <Send size={17} />

                            </button>

                        </div>

                    </div>

                )}


                {/* Floating Widget Button */}

                <button

                    onClick={() => setIsOpen(v => !v)}

                    aria-label="Toggle widget preview"

                    style={{
                        backgroundColor: config.primaryColor
                    }}

                    className={`absolute bottom-4
                        w-14 h-14 rounded-full shadow-lg
                        text-white flex items-center
                        justify-center ${
                            isLeft ? "left-4" : "right-4"
                        }`}

                >

                    {isOpen
                        ? <X size={25} />
                        : <MessageCircle size={25} />}

                </button>

            </div>


            <p className="text-xs text-slate-400 mt-3">

                Appearance preview only.
                No customer messages are sent.

            </p>

        </div>

    );

}
