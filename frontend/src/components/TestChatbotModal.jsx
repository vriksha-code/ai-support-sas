
import { useState, useEffect, useRef } from "react";

import {
    Bot,
    X,
    Send,
    LoaderCircle
} from "lucide-react";

import { testChatbot } from "../api/chatbotApi";


export default function TestChatbotModal({
    chatbot,
    onClose
}) {

    const [question, setQuestion] = useState("");

    const [loading, setLoading] = useState(false);

    const [messages, setMessages] = useState([

        {

            role: "assistant",

            content:
                "Hello! Ask me a question to test my knowledge."

        }

    ]);

    const bottomRef = useRef(null);


    useEffect(() => {

        bottomRef.current?.scrollIntoView({

            behavior: "smooth"

        });

    }, [messages, loading]);


    const handleSend = async (e) => {

        e.preventDefault();

        const text = question.trim();

        if (!text || loading) return;

        setMessages(previous => [

            ...previous,

            {
                role: "user",
                content: text
            }

        ]);

        setQuestion("");

        setLoading(true);

        try {

            const response = await testChatbot(
                chatbot._id,
                text
            );

            setMessages(previous => [

                ...previous,

                {

                    role: "assistant",

                    content:
                        response.answer ||
                        response.response ||
                        "No answer returned by the API.",

                    status: response.status

                }

            ]);

        } catch (error) {

            setMessages(previous => [

                ...previous,

                {

                    role: "error",

                    content:
                        error.response?.data?.message ||
                        error.message ||
                        "Unable to generate a response"

                }

            ]);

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
                aria-labelledby="test-bot-title"
                className="bg-white rounded-2xl
                    shadow-xl w-full max-w-xl
                    h-[600px] max-h-[90vh]
                    flex flex-col overflow-hidden">

                {/* Header */}

                <div className="p-5 border-b
                    border-slate-200 flex
                    items-center justify-between">

                    <div className="flex items-center gap-3">

                        <div className="p-3 rounded-xl
                            bg-indigo-50 text-indigo-600">

                            <Bot size={24} />

                        </div>

                        <div>

                            <h2 id="test-bot-title"
                                className="font-bold">

                                {chatbot.name}

                            </h2>

                            <p className="text-xs
                                text-slate-500">

                                AI testing environment

                            </p>

                        </div>

                    </div>

                    <button
                        onClick={onClose}
                        aria-label="Close test chat"
                    >

                        <X size={22} />

                    </button>

                </div>


                {/* Messages */}

                <div className="flex-1 overflow-y-auto
                    p-5 space-y-4 bg-slate-50">

                    {messages.map((message, index) => (

                        <div

                            key={index}

                            className={`flex ${
                                message.role === "user"
                                    ? "justify-end"
                                    : "justify-start"
                            }`}

                        >

                            <div className={`max-w-[85%]
                                rounded-2xl px-4 py-3
                                text-sm whitespace-pre-wrap
                                break-words
                                ${message.role === "user"
                                    ? "bg-indigo-600 text-white"
                                    : message.role === "error"
                                        ? "bg-red-50 text-red-600"
                                        : "bg-white border border-slate-200"
                                }`}>

                                {message.content}

                            </div>

                        </div>

                    ))}


                    {loading && (

                        <div className="flex items-center
                            gap-2 text-sm text-slate-500">

                            <LoaderCircle
                                size={18}
                                className="animate-spin"
                            />

                            Generating answer...

                        </div>

                    )}

                    <div ref={bottomRef} />

                </div>


                {/* Input */}

                <form
                    onSubmit={handleSend}
                    className="p-4 border-t
                        border-slate-200 flex gap-3"
                >

                    <input
                        aria-label="Test question"
                        value={question}
                        onChange={(e) =>
                            setQuestion(e.target.value)
                        }
                        placeholder="Ask a test question..."
                        maxLength={2000}
                        disabled={loading}
                        className="flex-1 min-w-0 border
                            border-slate-200 rounded-xl
                            px-4 py-3 outline-none
                            focus:border-indigo-500"
                    />

                    <button
                        type="submit"
                        disabled={loading || !question.trim()}
                        aria-label="Send question"
                        className="bg-indigo-600
                            text-white rounded-xl px-4"
                    >

                        <Send size={20} />

                    </button>

                </form>

                <p className="text-xs text-center
                    text-slate-400 pb-3 px-4">

                    Test questions are independent.
                    This is not a live customer conversation.

                </p>

            </div>

        </div>

    );

}
