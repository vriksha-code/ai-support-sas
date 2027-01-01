
import api from "./axios";

export const getCompanies = async () => {

    const response = await api.get("/companies");

    const companies = Array.isArray(response.data)
        ? response.data
        : response.data.companies;

    if (!Array.isArray(companies)) {
        throw new Error("Invalid company response");
    }

    return companies;

};


export const createCompany = async (companyData) => {

    const response = await api.post(
        "/companies",
        companyData
    );

    return response.data;

};


export const updateCompany = async (id, companyData) => {

    const response = await api.put(
        `/companies/${id}`,
        companyData
    );

    return response.data;

};


export const deleteCompany = async (id) => {

    const response = await api.delete(
        `/companies/${id}`
    );

    return response.data;

};
