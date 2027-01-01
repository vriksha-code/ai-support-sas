
import {
    createContext,
    useContext,
    useEffect,
    useCallback,
    useState
} from "react";

import * as companyApi from "../api/companyApi";

import { useAuth } from "./AuthContext";


const CompanyContext = createContext(null);


export function CompanyProvider({ children }) {

    const { user } = useAuth();

    const userId = user?._id || user?.id;

    const storageKey = `selectedCompany_${userId}`;

    const [companies, setCompanies] = useState([]);

    const [selectedCompanyId, setSelectedCompanyId] =
        useState("");

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    const selectedCompany = companies.find(
        company => company._id === selectedCompanyId
    ) || null;


    // Fetch all companies

    const fetchCompanies = useCallback(async () => {

        setLoading(true);
        setError("");

        try {

            const data = await companyApi.getCompanies();

            setCompanies(data);

            const savedId = localStorage.getItem(storageKey);

            const savedCompany = data.find(
                company => company._id === savedId
            );

            const nextId = savedCompany
                ? savedCompany._id
                : data[0]?._id || "";

            setSelectedCompanyId(nextId);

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

            setError(
                error.response?.data?.message ||
                error.message ||
                "Unable to fetch companies"
            );

            throw error;

        } finally {

            setLoading(false);

        }

    }, [storageKey]);


    useEffect(() => {

        fetchCompanies().catch(() => {});

    }, [fetchCompanies]);


    // Switch company

    const switchCompany = (companyId) => {

        const company = companies.find(
            item => item._id === companyId
        );

        if (!company) return;

        setSelectedCompanyId(companyId);

        localStorage.setItem(
            storageKey,
            companyId
        );

    };


    // Create company

    const addCompany = async (companyData) => {

        const result = await companyApi.createCompany(
            companyData
        );

        await fetchCompanies();

        return result;

    };


    // Update company

    const editCompany = async (id, companyData) => {

        const result = await companyApi.updateCompany(
            id,
            companyData
        );

        await fetchCompanies();

        return result;

    };


    // Delete company

    const removeCompany = async (id) => {

        const result = await companyApi.deleteCompany(id);

        await fetchCompanies();

        return result;

    };


    return (

        <CompanyContext.Provider value={{

            companies,

            selectedCompany,

            selectedCompanyId,

            loading,

            error,

            fetchCompanies,

            switchCompany,

            addCompany,

            editCompany,

            removeCompany

        }}>

            {children}

        </CompanyContext.Provider>

    );

}


export function useCompany() {

    const context = useContext(CompanyContext);

    if (!context) {

        throw new Error(
            "useCompany must be used inside CompanyProvider"
        );

    }

    return context;

}
