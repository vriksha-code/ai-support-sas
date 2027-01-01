
import { Outlet } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

export default function DashboardLayout() {

    return (
        <div className="flex min-h-screen bg-[#f7f8fa]">
            <Sidebar />
            <div className="flex-1 min-w-0 lg:ml-0">
                <Navbar />
                <main className="app-content p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );

}
