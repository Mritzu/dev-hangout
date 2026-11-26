import { ChevronDown, LogOut, User } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../../store/authStore";

export default function TeamsNavbar() {
    const navigate = useNavigate();
    const { user, logout } = useAuthStore();

    const [open, setOpen] = useState(false);
    const menuRef = useRef(null);

    useEffect(() => {
        const handleClick = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClick);

        return () => {
            document.removeEventListener("mousedown", handleClick);
        };
    }, []);

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <header className="sticky top-0 z-40 flex h-[60px] items-center justify-between border-b border-[#DCDCDC] bg-white px-6 sm:px-8">
            {/* Logo */}
            <button
                type="button"
                onClick={() => navigate("/teams")}
                className="flex items-center gap-3 group"
            >
                <div className="flex h-7 w-7 items-center justify-center bg-[#0A3BFF] text-white font-['Barlow_Condensed'] font-black text-sm">
                    DH
                </div>
                <span className="text-[22px] font-extrabold uppercase tracking-tight leading-none">
                    <span className="text-[#131313] font-['Barlow_Condensed'] font-black">DEV </span>
                    <span className="text-[#0A3BFF] font-['Instrument_Serif'] italic font-normal lowercase text-2xl">hangout</span>
                </span>
            </button>

            {/* User menu */}
            <div ref={menuRef} className="relative">
                <button
                    type="button"
                    onClick={() => setOpen((prev) => !prev)}
                    aria-expanded={open}
                    aria-label="Open user menu"
                    className="flex items-center gap-2.5 rounded-none border border-[#DCDCDC] bg-white px-3 py-1.5 transition hover:border-[#131313]"
                >
                    <div className="flex h-6 w-6 items-center justify-center bg-[#131313] text-xs font-bold text-white">
                        {user?.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div className="hidden text-left sm:block">
                        <p className="max-w-[150px] truncate font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#131313]">
                            {user?.name || "User"}
                        </p>
                    </div>

                    <ChevronDown
                        size={14}
                        className={`text-[#131313] transition-transform ${open ? "rotate-180" : ""}`}
                    />
                </button>

                {open && (
                    <div className="absolute right-0 mt-2 w-56 rounded-none border-2 border-[#131313] bg-white shadow-none">
                        <div className="border-b border-[#DCDCDC] bg-[#F5F5F5] p-3">
                            <p className="truncate font-['Barlow_Condensed'] uppercase tracking-wider text-sm font-bold text-[#131313]">
                                {user?.name || "User"}
                            </p>
                            <p className="truncate text-xs text-[#525252]">
                                {user?.email || ""}
                            </p>
                        </div>

                        <div className="p-1">
                            <button
                                type="button"
                                onClick={() => {
                                    setOpen(false);
                                    navigate("/profile");
                                }}
                                className="flex w-full items-center gap-2.5 px-3 py-2 font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#131313] transition hover:bg-[#0A3BFF] hover:text-white"
                            >
                                <User size={14} />
                                Profile
                            </button>

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="flex w-full items-center gap-2.5 px-3 py-2 font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-red-600 transition hover:bg-red-600 hover:text-white"
                            >
                                <LogOut size={14} />
                                Logout
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
}
