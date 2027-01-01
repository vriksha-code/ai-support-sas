
import { Bot } from "lucide-react";

import { useChatbot } from "../context/ChatbotContext";


export default function ChatbotSwitcher() {

    const {

        chatbots,

        selectedChatbotId,

        switchChatbot,

        loading

    } = useChatbot();


    return (

        <div className="flex items-center gap-2
            border border-slate-200 rounded-lg
            px-3 py-2 bg-white">

            <Bot size={18}
                className="text-indigo-600 shrink-0" />

            <select

                aria-label="Select chatbot"

                value={selectedChatbotId}

                disabled={loading || chatbots.length === 0}

                onChange={(e) =>
                    switchChatbot(e.target.value)
                }

                className="text-sm font-medium
                    outline-none bg-transparent max-w-40"

            >

                {chatbots.length === 0 && (

                    <option value="">

                        {loading
                            ? "Loading bots..."
                            : "No chatbots"}

                    </option>

                )}

                {chatbots.map(bot => (

                    <option
                        key={bot._id}
                        value={bot._id}
                    >

                        {bot.name}

                    </option>

                ))}

            </select>

        </div>

    );

}
