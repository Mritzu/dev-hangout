import {
    Search,
    ChevronDown,
    User,
    Settings,
    LogOut,
    Bell,
    Check,
} from "lucide-react";

import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import useAuthStore from "../../store/authStore";

export default function Navbar() {
    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);

    const navigate = useNavigate();
    const location = useLocation();

    const [open, setOpen] = useState(false);
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);

    const menuRef = useRef(null);
    const notificationsRef = useRef(null);

    const teamId = location.pathname.match(
        /^\/team\/([^/]+)/
    )?.[1];

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target)
            ) {
                setOpen(false);
            }

            if (
                notificationsRef.current &&
                !notificationsRef.current.contains(event.target)
            ) {
                setNotificationsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    useEffect(() => {
        setOpen(false);
        setNotificationsOpen(false);
    }, [location.pathname]);

    const getPageTitle = () => {
        const path = location.pathname;

        if (path.includes("/settings")) return "Settings";
        if (path.includes("/members")) return "Members";
        if (path.includes("/projects")) return "Projects";
        if (path.includes("/tasks")) return "Tasks";
        if (path.includes("/chats")) return "Chat";
        if (path.includes("/notifications")) return "Notifications";
        if (path.includes("/profile")) return "Profile";

        if (/\/team\/[^/]+\/projects\/[^/]+/.test(path)) {
            return "Project Space";
        }

        if (/\/team\/[^/]+/.test(path)) {
            return "Dashboard";
        }

        if (path === "/teams" || path === "/") {
            return "Workspaces";
        }

        return "Dev Hangout";
    };

    const pageTitle = getPageTitle();

    const handleLogout = () => {
        setOpen(false);
        setNotificationsOpen(false);
        logout();
        localStorage.removeItem("token");
        navigate("/login", { replace: true });
    };

    const handleSettings = () => {
        setOpen(false);

        if (teamId) {
            navigate(`/team/${teamId}/settings`);
        } else {
            navigate("/teams");
        }
    };

    const handleMarkAllRead = () => {
        setNotifications((current) =>
            current.map((notification) => ({
                ...notification,
                read: true,
            }))
        );
    };

    const unreadCount = notifications.filter(
        (notification) => !notification.read
    ).length;

    return (
        <header className="relative z-30 flex h-[60px] w-full shrink-0 items-center justify-between gap-3 border-b border-[#DCDCDC] bg-white px-4 sm:px-6">

            {/* Left: Brand and page title */}
            <div className="flex h-full min-w-0 shrink-0 items-center gap-4 sm:gap-6">
                <button
                    type="button"
                    onClick={() => navigate("/")}
                    aria-label="Go to home"
                    className="flex shrink-0 items-center gap-2.5 group"
                >
                    <div className="flex h-7 w-7 items-center justify-center bg-[#0A3BFF] text-white font-['Barlow_Condensed'] font-black text-sm tracking-wider">
                        DH
                    </div>
                    <span className="text-[22px] font-extrabold uppercase tracking-tight leading-none">
                        <span className="text-[#131313] font-['Barlow_Condensed'] font-black">DEV </span>
                        <span className="text-[#0A3BFF] font-['Instrument_Serif'] italic font-normal lowercase text-2xl">hangout</span>
                    </span>
                </button>

                <div className="hidden h-6 w-px bg-[#DCDCDC] sm:block" />

                <div className="hidden min-w-0 sm:flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0A3BFF]" />
                    <p className="font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#131313]">
                        {pageTitle}
                    </p>
                </div>
            </div>

            {/* Right: Search, notifications and profile */}
            <div className="flex min-w-0 flex-1 items-center justify-end gap-2.5 sm:gap-3">

                {/* Search */}
                <div className="relative hidden w-full max-w-[260px] md:block">
                    <Search
                        size={15}
                        strokeWidth={2}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#131313]"
                    />

                    <input
                        type="search"
                        placeholder="SEARCH..."
                        aria-label="Search anything"
                        className="h-[36px] w-full rounded-none border border-[#DCDCDC] bg-[#F5F5F5] pl-9 pr-4 text-xs font-['Barlow_Condensed'] uppercase tracking-wider text-[#131313] outline-none transition placeholder:text-[#A3A3A3] focus:border-[#131313] focus:bg-white"
                    />
                </div>

                {/* Notifications popup */}
                <div ref={notificationsRef} className="relative shrink-0">
                    <button
                        type="button"
                        onClick={() => {
                            setNotificationsOpen((previous) => !previous);
                            setOpen(false);
                        }}
                        aria-label="Notifications"
                        aria-expanded={notificationsOpen}
                        title="Notifications"
                        className={`relative flex h-[36px] w-[36px] items-center justify-center rounded-none border transition ${
                            notificationsOpen
                                ? "border-[#131313] bg-[#131313] text-white"
                                : "border-[#DCDCDC] bg-white text-[#131313] hover:border-[#131313]"
                        }`}
                    >
                        <Bell size={16} strokeWidth={2} />

                        {unreadCount > 0 && (
                            <span className="absolute -right-1 -top-1 flex h-[16px] min-w-[16px] items-center justify-center rounded-none bg-[#0A3BFF] px-1 text-[9px] font-bold text-white">
                                {unreadCount > 9 ? "9+" : unreadCount}
                            </span>
                        )}
                    </button>

                    {notificationsOpen && (
                        <div className="absolute right-0 top-[42px] z-[60] w-[min(340px,calc(100vw-24px))] rounded-none border-2 border-[#131313] bg-white shadow-none">
                            <div className="flex items-center justify-between gap-3 border-b border-[#DCDCDC] px-4 py-3 bg-[#F5F5F5]">
                                <div className="flex items-center gap-2">
                                    <h3 className="font-['Barlow_Condensed'] uppercase font-bold text-sm tracking-wider text-[#131313]">
                                        Notifications
                                    </h3>
                                    {unreadCount > 0 && (
                                        <span className="bg-[#0A3BFF] text-white px-1.5 py-0.2 text-[10px] font-bold">
                                            {unreadCount}
                                        </span>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={handleMarkAllRead}
                                    disabled={unreadCount === 0}
                                    className="font-['Barlow_Condensed'] uppercase text-xs font-bold text-[#0A3BFF] hover:underline disabled:opacity-40"
                                >
                                    Mark Read
                                </button>
                            </div>

                            {notifications.length === 0 ? (
                                <div className="flex min-h-[90px] flex-col items-center justify-center gap-1 px-4 py-5">
                                    <p className="font-['Instrument_Serif'] italic text-base text-[#525252]">
                                        All caught up
                                        <Check size={14} className="ml-1 inline-block text-[#0A3BFF]" />
                                    </p>
                                </div>
                            ) : (
                                <div className="max-h-[300px] overflow-y-auto divide-y divide-[#DCDCDC]">
                                    {notifications.map((notification) => (
                                        <button
                                            key={notification.id}
                                            type="button"
                                            onClick={() => {
                                                setNotificationsOpen(false);
                                                if (notification.link) navigate(notification.link);
                                            }}
                                            className={`flex w-full items-start gap-2.5 p-3 text-left transition hover:bg-[#F5F5F5] ${
                                                notification.read ? "" : "bg-[#F5F5F5]/60"
                                            }`}
                                        >
                                            <span className="mt-1 h-2 w-2 shrink-0 bg-[#0A3BFF]" />
                                            <div className="min-w-0 flex-1">
                                                <p className="text-xs font-bold text-[#131313]">
                                                    {notification.title}
                                                </p>
                                                {notification.message && (
                                                    <p className="mt-0.5 text-xs text-[#525252]">
                                                        {notification.message}
                                                    </p>
                                                )}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Profile button */}
                <div ref={menuRef} className="relative shrink-0">
                    <button
                        type="button"
                        onClick={() => {
                            setOpen((previous) => !previous);
                            setNotificationsOpen(false);
                        }}
                        aria-label="Open profile menu"
                        aria-expanded={open}
                        className="flex h-[36px] items-center gap-2 rounded-none border border-[#DCDCDC] bg-white px-2.5 transition hover:border-[#131313]"
                    >
                        <div className="flex h-5 w-5 items-center justify-center bg-[#131313] text-[10px] font-bold text-white">
                            {user?.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>

                        <span className="hidden sm:inline font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#131313] max-w-[100px] truncate">
                            {user?.name || "Account"}
                        </span>

                        <ChevronDown
                            size={14}
                            className={`text-[#131313] transition-transform ${open ? "rotate-180" : ""}`}
                        />
                    </button>

                    {/* Profile menu */}
                    {open && (
                        <div className="absolute right-0 top-[42px] z-50 w-[220px] rounded-none border-2 border-[#131313] bg-white shadow-none">
                            <div className="border-b border-[#DCDCDC] p-3 bg-[#F5F5F5]">
                                <p className="font-['Barlow_Condensed'] uppercase tracking-wider text-sm font-bold text-[#131313] truncate">
                                    {user?.name || "User"}
                                </p>
                                <p className="truncate text-xs text-[#525252]">
                                    {user?.email || ""}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    setOpen(false);
                                    navigate("/profile");
                                }}
                                className="flex w-full items-center gap-2.5 px-3.5 py-2.5 font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#131313] transition hover:bg-[#0A3BFF] hover:text-white"
                            >
                                <User size={14} />
                                Profile
                            </button>

                            <button
                                type="button"
                                onClick={handleSettings}
                                className="flex w-full items-center gap-2.5 px-3.5 py-2.5 font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#131313] transition hover:bg-[#0A3BFF] hover:text-white"
                            >
                                <Settings size={14} />
                                Workspace Settings
                            </button>

                            <div className="border-t border-[#DCDCDC]" />

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="flex w-full items-center gap-2.5 px-3.5 py-2.5 font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-red-600 transition hover:bg-red-600 hover:text-white"
                            >
                                <LogOut size={14} />
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
