import AccountSettings from "../components/AccountSettings";

import api from "../api/axios";

import { useAuth } from "../context/AuthContext";


export default function Settings() {

    const { updateUser } = useAuth();

    return (

       <AccountSettings

    api={api}

    endpoint="/settings"

    onProfileSaved={updateUser}

    onPasswordChanged={() => {

        localStorage.removeItem("ownerToken");

        window.location.replace("/login");

    }}

/>

    );

}