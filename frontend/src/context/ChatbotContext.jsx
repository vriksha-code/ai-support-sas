
import {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
    useRef
} from "react";

import { useCompany } from "./CompanyContext";
import { useAuth } from "./AuthContext";

import * as chatbotApi from "../api/chatbotApi";


const ChatbotContext = createContext(null);


export function ChatbotProvider({ children }) {

    const { user } = useAuth();

    const { selectedCompanyId } = useCompany();

    const userId = user?._id || user?.id;

    const storageKey =
        `selectedChatbot_${userId}_${selectedCompanyId}`;

    const [chatbots, setChatbots] = useState([]);

    const [selectedChatbotId, setSelectedChatbotId] =
        useState("");

    const [loadedCompanyId, setLoadedCompanyId] =
        useState("");

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    const requestId = useRef(0);

    const currentCompany = useRef(selectedCompanyId);

    currentCompany.current = selectedCompanyId;


    // Fetch company-specific chatbots

    const fetchChatbots = useCallback(async () => {

        const currentRequest = ++requestId.current;

        if (!selectedCompanyId) {

            setChatbots([]);
            setSelectedChatbotId("");
            setLoadedCompanyId("");
            setLoading(false);
            setError("");

            return [];

        }

        setLoading(true);
        setError("");

        try {

            const data = await chatbotApi.getChatbots(
                selectedCompanyId
            );

            if (
                currentRequest !== requestId.current ||
                currentCompany.current !== selectedCompanyId
            ) {
                return [];
            }

            const savedId =
                localStorage.getItem(storageKey);

            const savedBot = data.find(
                bot => bot._id === savedId
            );

            const nextId =
                savedBot?._id || data[0]?._id || "";

            setChatbots(data);

            setSelectedChatbotId(nextId);

            setLoadedCompanyId(selectedCompanyId);

            if (nextId) {

                localStorage.setItem(
                    storageKey,
                    nextId
                );

            } else {

                localStorage.removeItem(storageKey);

            }

            return data;

        } catch (error) {

            if (
                currentRequest === requestId.current &&
                currentCompany.current === selectedCompanyId
            ) {

                setError(
                    error.response?.data?.message ||
                    error.message ||
                    "Unable to fetch chatbots"
                );

                setLoadedCompanyId(selectedCompanyId);

            }

            throw error;

        } finally {

            if (currentRequest === requestId.current) {

                setLoading(false);

            }

        }

    }, [selectedCompanyId, storageKey]);


    // Automatically fetch when company changes

    useEffect(() => {

        setChatbots([]);
        setSelectedChatbotId("");

        fetchChatbots().catch(() => {});

        return () => {

            requestId.current++;

        };

    }, [fetchChatbots]);


    // Hide data belonging to previous company

    const visibleChatbots =
        loadedCompanyId === selectedCompanyId
            ? chatbots
            : [];

    const selectedChatbot = visibleChatbots.find(
        bot => bot._id === selectedChatbotId
    ) || null;


    // Switch chatbot

    const switchChatbot = (id) => {

        const bot = visibleChatbots.find(
            item => item._id === id
        );

        if (!bot) return;

        setSelectedChatbotId(id);

        localStorage.setItem(storageKey, id);

    };


    // Refresh after successful mutation

    const refreshAfterMutation = async () => {

        if (currentCompany.current !== selectedCompanyId) {
            return;
        }

        try {

            await fetchChatbots();

        } catch {

            // The mutation succeeded, but refreshing failed.
            // The context error will ask the user to refresh.

        }

    };


    // Create chatbot

    const addChatbot = async (data) => {

        if (!selectedCompanyId) {

            throw new Error("Select a company first");

        }

        const result = await chatbotApi.createChatbot({

            ...data,

            companyId: selectedCompanyId

        });

        await refreshAfterMutation();

        return result;

    };


    // Edit chatbot

    const editChatbot = async (id, data) => {

        const result = await chatbotApi.updateChatbot(
            id,
            data
        );

        await refreshAfterMutation();

        return result;

    };


    // Activate or deactivate chatbot

    const toggleChatbotStatus = async (bot) => {

        const nextStatus =
            bot.status === "active"
                ? "inactive"
                : "active";

        // Unpublish before deactivating

        if (nextStatus === "inactive" && bot.isPublic) {

            await chatbotApi.publishChatbot(
                bot._id,
                false
            );

        }

        try {

            return await editChatbot(
                bot._id,
                { status: nextStatus }
            );

        } catch (error) {

            await refreshAfterMutation();

            throw error;

        }

    };


    // Publish or unpublish

    const togglePublish = async (bot) => {

        const result = await chatbotApi.publishChatbot(
            bot._id,
            !bot.isPublic
        );

        await refreshAfterMutation();

        return result;

    };


    // Delete chatbot

    const removeChatbot = async (id) => {

        const result = await chatbotApi.deleteChatbot(id);

        await refreshAfterMutation();

        return result;

    };


    return (

        <ChatbotContext.Provider value={{

            chatbots: visibleChatbots,

            selectedChatbot,

            selectedChatbotId:
                selectedChatbot?._id || "",

            loading:
                loading ||
                loadedCompanyId !== selectedCompanyId,

            error,

            fetchChatbots,

            switchChatbot,

            addChatbot,

            editChatbot,

            toggleChatbotStatus,

            togglePublish,

            removeChatbot

        }}>

            {children}

        </ChatbotContext.Provider>

    );

}


export function useChatbot() {

    const context = useContext(ChatbotContext);

    if (!context) {

        throw new Error(
            "useChatbot must be used inside ChatbotProvider"
        );

    }

    return context;

}
