
import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback
} from "react";

import {
    loginAgent,
    getAgentProfile,
    updateAvailability
} from "../api/agentPortalApi";


const AgentAuthContext = createContext(null);


export function AgentAuthProvider({ children }) {

    const [agent, setAgent] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    const clearSession = useCallback(() => {

        localStorage.removeItem("agentToken");

        setAgent(null);

    }, []);


    const refreshProfile = useCallback(async () => {

        try {

            const profile = await getAgentProfile();

            setAgent(profile);

            setError("");

            return profile;

        } catch (error) {

            if (
                error.response?.status === 401 ||
                error.response?.status === 403
            ) {

                clearSession();

            }

            throw error;

        }

    }, [clearSession]);


    useEffect(() => {

        const initialize = async () => {

            const token =
                localStorage.getItem("agentToken");

            if (!token) {

                setLoading(false);

                return;

            }

            try {

                await refreshProfile();

            } catch (error) {

                setError(
                    error.response?.data?.message ||
                    "Unable to load agent profile"
                );

            } finally {

                setLoading(false);

            }

        };

        initialize();

    }, [refreshProfile]);


    const login = async credentials => {

        const data = await loginAgent(credentials);

        if (!data.token) {

            throw new Error("Agent token missing");

        }

        localStorage.setItem("agentToken", data.token);

        try {

            await refreshProfile();

        } catch (error) {

            clearSession();

            throw error;

        }

        return data;

    };


    const changeAvailability = async (availability) => {

        await updateAvailability(availability);

        await refreshProfile();

    };


    const logout = async () => {

        // Backend may reject offline status
        // while active conversations exist.

        await updateAvailability("offline");

        clearSession();

    };


    return (

        <AgentAuthContext.Provider value={{

            agent,

            loading,

            error,

            login,

            logout,

            refreshProfile,

            changeAvailability

        }}>

            {children}

        </AgentAuthContext.Provider>

    );

}


export function useAgentAuth() {

    const context = useContext(AgentAuthContext);

    if (!context) {

        throw new Error(
            "useAgentAuth must be used inside AgentAuthProvider"
        );

    }

    return context;

}
