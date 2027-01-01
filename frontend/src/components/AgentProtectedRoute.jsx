
import {
    Navigate,
    Outlet
} from "react-router-dom";

import { useAgentAuth } from "../context/AgentAuthContext";


export default function AgentProtectedRoute() {

    const { agent, loading } = useAgentAuth();


    if (loading) {

        return (

            <div className="min-h-screen flex
                items-center justify-center">

                Loading agent workspace...

            </div>

        );

    }


    if (!agent) {

        return <Navigate to="/agent/login" replace />;

    }


    return <Outlet />;

}
