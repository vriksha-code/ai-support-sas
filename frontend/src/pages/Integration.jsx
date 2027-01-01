
import {
    useState,
    useEffect,
    useCallback,
    useRef
} from "react";

import { Link } from "react-router-dom";

import {
    Globe,
    Save,
    RefreshCw,
    Rocket,
    EyeOff,
    AlertTriangle
} from "lucide-react";

import toast from "react-hot-toast";


import { useCompany }
    from "../context/CompanyContext";

import { useChatbot }
    from "../context/ChatbotContext";


import {

    getWidgetChatbot,
    updateWidgetConfig,
    publishWidget,
    getEmbedCode

} from "../api/widgetApi";


import WidgetCustomization
    from "../components/WidgetCustomization";

import WidgetPreview
    from "../components/WidgetPreview";

import AllowedDomains
    from "../components/AllowedDomains";

import EmbedCode
    from "../components/EmbedCode";




const normalizeConfig = chatbot => ({

    primaryColor:
        chatbot?.widgetConfig?.primaryColor ||
        "#2563eb",

    welcomeMessage:
        chatbot?.widgetConfig?.welcomeMessage ||
        "Hello! How can I help you?",

    position:
        chatbot?.widgetConfig?.position ||
        "bottom-right",

    allowedDomains:
        chatbot?.allowedDomains || []

});



export default function Integration() {

    const { selectedCompany } = useCompany();

    const {

        selectedChatbot,

        loading,

        error,

        fetchChatbots

    } = useChatbot();


    if (loading) {

        return <p>Loading chatbot...</p>;

    }


    if (error) {

        return (

            <p className="text-red-600">

                {error}

            </p>

        );

    }


    if (!selectedChatbot) {

        return (

            <div className="bg-white border
                border-slate-200 rounded-2xl
                p-12 text-center">

                <Globe size={50}
                    className="mx-auto
                        text-slate-300 mb-4" />

                <h2 className="text-xl font-bold">

                    No Chatbot Selected

                </h2>

                <p className="text-slate-500 mt-2">

                    Create or select a chatbot
                    to configure website integration.

                </p>

                <Link

                    to="/chatbots"

                    className="inline-block mt-5
                        bg-indigo-600 text-white
                        rounded-xl px-5 py-3"

                >

                    Manage Chatbots

                </Link>

            </div>

        );

    }


    return (

        <IntegrationWorkspace

            key={selectedChatbot._id}

            chatbotId={selectedChatbot._id}

            company={selectedCompany}

            onUpdated={fetchChatbots}

        />

    );

}



function IntegrationWorkspace({

    chatbotId,

    company,

    onUpdated

}) {

    const [chatbot, setChatbot] = useState(null);

    const [config, setConfig] = useState(
        normalizeConfig(null)
    );

    const [savedConfig, setSavedConfig] =
        useState(null);

    const [embedCode, setEmbedCode] =
        useState("");

    const [embedError, setEmbedError] =
        useState("");

    const [loading, setLoading] =
        useState(true);

    const [processing, setProcessing] =
        useState(false);

    const [error, setError] = useState("");

    const mountedRef = useRef(false);

    const requestRef = useRef(0);


    const isDirty = savedConfig !== null &&

        JSON.stringify(config) !==
        JSON.stringify(savedConfig);



    // Load chatbot settings from the backend

    const loadSettings = useCallback(async () => {

        const requestId = ++requestRef.current;

        setLoading(true);

        setError("");

        setEmbedError("");


        try {

            const bot = await getWidgetChatbot(chatbotId);


            if (
                !mountedRef.current ||
                requestId !== requestRef.current
            ) return;


            const normalized = normalizeConfig(bot);

            setChatbot(bot);

            setConfig(normalized);

            setSavedConfig(normalized);

            setEmbedCode("");


            try {

                const code = await getEmbedCode(chatbotId);


                if (
                    mountedRef.current &&
                    requestId === requestRef.current
                ) {

                    setEmbedCode(code);

                }


            } catch (error) {

                if (
                    mountedRef.current &&
                    requestId === requestRef.current
                ) {

                    setEmbedError(
                        error.response?.data?.message ||
                        error.message ||
                        "Unable to load integration code"
                    );

                }

            }


        } catch (error) {

            if (
                mountedRef.current &&
                requestId === requestRef.current
            ) {

                setError(
                    error.response?.data?.message ||
                    error.message ||
                    "Unable to load widget settings"
                );

            }


        } finally {

            if (
                mountedRef.current &&
                requestId === requestRef.current
            ) {

                setLoading(false);

            }

        }

    }, [chatbotId]);



    useEffect(() => {

        mountedRef.current = true;

        loadSettings();


        return () => {

            mountedRef.current = false;

            requestRef.current++;

        };

    }, [loadSettings]);



    // Update local form

    const handleChange = (field, value) => {

        setConfig(previous => ({

            ...previous,

            [field]: value

        }));

    };



    // Save widget settings

    const handleSave = async () => {

        if (processing || loading) return;


        if (!config.welcomeMessage.trim()) {

            toast.error("Welcome message is required");

            return;

        }


        if (
            chatbot?.isPublic &&
            config.allowedDomains.length === 0
        ) {

            toast.error(
                "Unpublish the chatbot before removing all domains"
            );

            return;

        }


        setProcessing(true);


        try {

            await updateWidgetConfig(chatbotId, {

                ...config,

                welcomeMessage:
                    config.welcomeMessage.trim()

            });


            toast.success("Widget settings saved");


            if (mountedRef.current) {

                await loadSettings();

            }


            try {

                await onUpdated?.();

            } catch {

                toast.error(
                    "Settings saved, but chatbot list refresh failed"
                );

            }


        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to save widget settings"
            );


        } finally {

            if (mountedRef.current) {

                setProcessing(false);

            }

        }

    };



    // Publish or unpublish chatbot

    const handlePublish = async () => {

        if (!chatbot || processing || loading) return;


        const nextStatus = !chatbot.isPublic;


        if (nextStatus) {

            if (isDirty) {

                toast.error(
                    "Save your widget settings first"
                );

                return;

            }


            if (chatbot.status !== "active") {

                toast.error(
                    "Activate your chatbot before publishing"
                );

                return;

            }


            if (
                savedConfig.allowedDomains.length === 0
            ) {

                toast.error(
                    "Add and save at least one allowed domain"
                );

                return;

            }

        }


        if (!nextStatus) {

            const confirmed = window.confirm(

                "Unpublish this chatbot? It will no longer be available to website customers. Unsaved settings will be discarded."

            );

            if (!confirmed) return;

        }


        setProcessing(true);


        try {

            await publishWidget(
                chatbotId,
                nextStatus
            );


            toast.success(

                nextStatus

                    ? "Chatbot published successfully"

                    : "Chatbot unpublished"

            );


            if (mountedRef.current) {

                await loadSettings();

            }


            try {

                await onUpdated?.();

            } catch {

                toast.error(
                    "Publish status changed, but list refresh failed"
                );

            }


        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                error.message ||
                "Unable to update publish status"
            );


        } finally {

            if (mountedRef.current) {

                setProcessing(false);

            }

        }

    };



    const handleRefresh = () => {

        if (
            isDirty &&
            !window.confirm(
                "Discard unsaved changes and reload settings?"
            )
        ) return;

        loadSettings();

    };



    if (loading && !chatbot) {

        return (

            <div className="p-10 text-center
                text-slate-500">

                Loading integration settings...

            </div>

        );

    }



    if (error) {

        return (

            <div className="bg-red-50
                rounded-xl p-6 text-red-600">

                <p>{error}</p>

                <button

                    onClick={loadSettings}

                    className="mt-4 bg-red-600
                        text-white rounded-lg
                        px-4 py-2"

                >

                    Try Again

                </button>

            </div>

        );

    }



    if (!chatbot) return null;


    const disabled = loading || processing;



    return (

        <div className="space-y-6">


            {/* Page Header */}

            <div className="flex flex-wrap
                items-center justify-between gap-4">

                <div>

                    <h1 className="text-3xl font-bold">

                        Website Integration

                    </h1>

                    <p className="text-slate-500 mt-2">

                        {company?.name} / {chatbot.name}

                    </p>

                </div>


                <button

                    onClick={handleRefresh}

                    disabled={disabled}

                    className="flex items-center gap-2
                        border border-slate-200
                        bg-white rounded-xl px-4 py-3
                        disabled:opacity-50"

                >

                    <RefreshCw

                        size={18}

                        className={
                            loading ? "animate-spin" : ""
                        }

                    />

                    Refresh

                </button>

            </div>



            {/* Publish Status */}

            <div className="bg-white border
                border-slate-200 rounded-2xl
                p-6 flex flex-wrap items-center
                justify-between gap-5">

                <div className="flex items-center gap-4">

                    <div className={`p-4 rounded-xl ${
                        chatbot.isPublic
                            ? "bg-green-100 text-green-600"
                            : "bg-slate-100 text-slate-600"
                    }`}>

                        <Globe size={28} />

                    </div>


                    <div>

                        <div className="flex
                            items-center gap-3">

                            <h2 className="text-lg font-bold">

                                Deployment Status

                            </h2>

                            <span className={`text-xs
                                px-3 py-1 rounded-full ${
                                    chatbot.isPublic
                                        ? "bg-green-100 text-green-700"
                                        : "bg-slate-100 text-slate-600"
                                }`}>

                                {chatbot.isPublic
                                    ? "Published"
                                    : "Private"}

                            </span>

                        </div>


                        <p className="text-sm
                            text-slate-500 mt-2">

                            {chatbot.isPublic

                                ? "Your chatbot is published."

                                : "Publish your chatbot to make it available on your website."}

                        </p>

                    </div>

                </div>


                <button

                    onClick={handlePublish}

                    disabled={disabled}

                    className={`flex items-center
                        gap-2 px-5 py-3 rounded-xl
                        text-white disabled:opacity-50 ${
                            chatbot.isPublic
                                ? "bg-red-600"
                                : "bg-green-600"
                        }`}

                >

                    {chatbot.isPublic

                        ? <EyeOff size={19} />

                        : <Rocket size={19} />}

                    {chatbot.isPublic

                        ? "Unpublish Chatbot"

                        : "Publish Chatbot"}

                </button>

            </div>



            {/* Unsaved Changes */}

            {isDirty && (

                <div className="bg-amber-50
                    text-amber-700 rounded-xl
                    p-4 flex items-center gap-3">

                    <AlertTriangle size={20} />

                    You have unsaved widget settings.

                </div>

            )}



            {/* Customization and Preview */}

            <div className="grid grid-cols-1
                xl:grid-cols-2 gap-6">

                <WidgetCustomization

                    config={config}

                    onChange={handleChange}

                    disabled={disabled}

                />


                <WidgetPreview

                    config={config}

                    chatbotName={chatbot.name}

                />

            </div>



            {/* Allowed Domains */}

            <AllowedDomains

                domains={config.allowedDomains}

                onChange={domains =>

                    handleChange(
                        "allowedDomains",
                        domains
                    )

                }

                disabled={disabled}

            />



            {/* Save Button */}

            <div className="flex justify-end gap-3">

                <button

                    disabled={disabled || !isDirty}

                    onClick={() =>
                        setConfig({
                            ...savedConfig,
                            allowedDomains: [
                                ...savedConfig.allowedDomains
                            ]
                        })
                    }

                    className="border border-slate-200
                        bg-white rounded-xl px-5 py-3
                        disabled:opacity-50"

                >

                    Discard Changes

                </button>


                <button

                    onClick={handleSave}

                    disabled={disabled || !isDirty}

                    className="flex items-center gap-2
                        bg-indigo-600 text-white
                        rounded-xl px-5 py-3
                        disabled:opacity-50"

                >

                    <Save size={19} />

                    {processing

                        ? "Processing..."

                        : "Save Settings"}

                </button>

            </div>



            {/* Integration Script */}

            {embedError && (

                <p className="bg-amber-50
                    text-amber-700 p-4 rounded-xl">

                    {embedError}

                </p>

            )}


            <EmbedCode

                key={embedCode}

                code={embedCode}

                isPublic={chatbot.isPublic}

                chatbotId={chatbotId}

            />


        </div>

    );

}
