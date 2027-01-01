
import axios from "axios";

const agentApi = axios.create({

    baseURL: import.meta.env.VITE_API_URL,

    headers: {
        "Content-Type": "application/json"
    }

});


agentApi.interceptors.request.use(config => {

    const token = localStorage.getItem("agentToken");

    if (token) {

        config.headers.Authorization = `Bearer ${token}`;

    }

    return config;

});


export default agentApi;
