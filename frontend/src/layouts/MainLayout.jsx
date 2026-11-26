import { Outlet } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Sidebar from "../components/layout/Sidebar";

export default function MainLayout() {
    return (
        <div className="flex h-screen w-full overflow-hidden bg-[#EFEFEF] text-[#131313] selection:bg-[#0A3BFF] selection:text-white">
            <Sidebar />

            <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
                <Navbar />

                <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-5 lg:p-6 bg-[#EFEFEF]">
                    <div className="mx-auto w-full min-w-0 max-w-full">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
