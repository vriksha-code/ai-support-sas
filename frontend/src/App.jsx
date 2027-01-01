
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,  
    Outlet
} from "react-router-dom";
import Chatbots from "./pages/Chatbots";

import { Toaster } from "react-hot-toast";

import { AuthProvider } from "./context/AuthContext";

import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import { CompanyProvider } from "./context/CompanyContext";
import Companies from "./pages/Companies";
import { ChatbotProvider } from "./context/ChatbotContext";
import KnowledgeBase from "./pages/KnowledgeBase.jsx";
import Agents from "./pages/Agents.jsx";
import Conversations from "./pages/Conversations.jsx";
import AgentLogin from "./pages/AgentLogin";

import AgentDashboard from "./pages/AgentDashboard";

import AgentProtectedRoute
    from "./components/AgentProtectedRoute";

import { AgentAuthProvider }
    from "./context/AgentAuthContext";
    import Analytics from "./pages/Analytics";
    import Integration from "./pages/Integration";
    import Settings from "./pages/Settings";

import AgentSettings from "./pages/AgentSettings";
import Welcome from "./pages/Welcome";

function ComingSoon({ title }) {

    return (

        <div className="bg-white rounded-xl
            border border-slate-200 p-8">

            <h1 className="text-2xl font-bold">{title}</h1>

            <p className="text-slate-500 mt-3">
                This module will be implemented in the next phases.
            </p>

        </div>

    );

}
function AgentAuthProviderLayout() {
    return (
        <AgentAuthProvider>
            <Outlet />
        </AgentAuthProvider>
    );
}

export default function App() {

    return (

        <BrowserRouter>

            <AuthProvider>

                <Toaster position="top-right" />

                <Routes>

                    <Route path="/" element={<Welcome />} />

                    <Route path="/login" element={<Login />} />

                    <Route path="/register" element={<Register />} />
                    {/* Agent Routes */}

<Route element={<AgentAuthProviderLayout />}>

    <Route
        path="/agent/login"
        element={<AgentLogin />}
    />

    <Route element={<AgentProtectedRoute />}>

        <Route
            path="/agent/dashboard"
            element={<AgentDashboard />}
        />
        <Route
            path="/agent/settings"
            element={<AgentSettings />}
        />

    </Route>

</Route>

                    <Route element={<ProtectedRoute />}>

                      <Route element={
    <CompanyProvider>
        <ChatbotProvider>
            <DashboardLayout />
        </ChatbotProvider>
    </CompanyProvider>
}>

                            <Route
                                path="/dashboard"
                                element={<Dashboard />}
                            />

                            <Route
    path="/companies"
    element={<Companies />}
/>
                           <Route
    path="/chatbots"
    element={<Chatbots />}
/>

                            <Route
    path="/knowledge"
    element={<KnowledgeBase />}
/>  

                            <Route
    path="/agents"
    element={<Agents />}
/>

                            <Route
    path="/conversations"
    element={<Conversations />}
/>

                           <Route
    path="/analytics"
    element={<Analytics />}
/>
                            <Route
    path="/integration"
    element={<Integration />}
/>

                           <Route
    path="/settings"
    element={<Settings />}
/>

                        </Route>

                    </Route>

                    <Route path="*"
                        element={<Navigate to="/dashboard" replace />} />

                </Routes>

            </AuthProvider>

        </BrowserRouter>

    );

}
