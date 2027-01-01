
import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [user, setUser] = useState(null);

    const [loading, setLoading] = useState(true);

    const logout = () => {

        localStorage.removeItem("ownerToken");

        setUser(null);

    };

    const fetchProfile = async () => {

        const token = localStorage.getItem("ownerToken");

        if (!token) {
            setLoading(false);
            return;
        }

        try {

            const response = await api.get("/profile");

            setUser(response.data.user || response.data);

        } catch (error) {

            if (
                error.response?.status === 401 ||
                error.response?.status === 403
            ) {
                logout();
            }

        } finally {

            setLoading(false);

        }

    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const login = async (email, password) => {

        const response = await api.post("/login", {
            email,
            password
        });

        const token = response.data.token;

        if (!token) {
            throw new Error("Login token missing");
        }

        localStorage.setItem("ownerToken", token);

        try {

            const profile = await api.get("/profile");

            setUser(profile.data.user || profile.data);

        } catch (error) {

            logout();
            throw error;

        }

        return response.data;

    };

    const register = async (name, email, password) => {

        const response = await api.post("/register", {
            name,
            email,
            password
        });

        return response.data;

    };

    return (

        <AuthContext.Provider value={{

    user,

    loading,

    login,

    register,

    logout,

    updateUser: (updatedUser) => {

        setUser(previous => ({

            ...previous,

            ...updatedUser

        }));

    }

}}>

    {children}

</AuthContext.Provider>

    );

}

export function useAuth() {

    return useContext(AuthContext);

}
