import AccountSettings from "../components/AccountSettings";

import agentApi from "../api/agentAxios";

import { useAgentAuth } from "../context/AgentAuthContext";

import { Link } from "react-router-dom";

import { ArrowLeft } from "lucide-react";


export default function AgentSettings() {

    
    const {
    agent,
    refreshProfile
} = useAgentAuth();

    return (

        <div className="min-h-screen bg-slate-50 p-6">

            <div className="max-w-4xl mx-auto">

                <Link

                    to="/agent/dashboard"

                    className="flex items-center gap-2
                        text-indigo-600 font-medium mb-6"

                >

                    <ArrowLeft size={18} />

                    Back to Agent Dashboard

                </Link>

                <AccountSettings

    api={agentApi}

    endpoint="/agent-settings"

    isAgent={true}

    onProfileSaved={() => refreshProfile()}

    onPasswordChanged={() => {

        const companyId =

            agent?.company?._id ||

            agent?.company ||

            agent?.companyId;

        localStorage.removeItem("agentToken");

        const loginUrl = companyId

            ? `/agent/login?companyId=${encodeURIComponent(companyId)}`

            : "/agent/login";

        window.location.replace(loginUrl);

    }}

/>

            </div>

        </div>

    );

}