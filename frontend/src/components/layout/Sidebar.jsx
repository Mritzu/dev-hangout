import { useState, useRef, useEffect } from "react";
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  CheckSquare,
  MessageCircle,
  Settings,
  User,
  LogOut,
  ChevronDown,
  ChevronUp,
  Plus,
  Check,
} from "lucide-react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import useAuthStore from "../../store/authStore";
import SidebarLink from "./SidebarLink";

export default function Sidebar() {
  const [openMenu, setOpenMenu] = useState(false);
  const [teamsOpen, setTeamsOpen] = useState(false);

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const navigate = useNavigate();
  const { teamId: routeTeamId } = useParams();
  const location = useLocation();

  const teamId =
    routeTeamId ||
    location.pathname.match(/^\/team\/([^/]+)/)?.[1];

  const menuRef = useRef(null);
  const teamsRef = useRef(null);

  const handleLogout = () => {
    logout();
    localStorage.removeItem("token");
    navigate("/login");
  };

  const handleSettings = () => {
    setOpenMenu(false);
    if (teamId) {
      navigate(`/team/${teamId}/settings`);
    } else {
      navigate("/teams");
    }
  };

  const handleProfile = () => {
    setOpenMenu(false);
    navigate("/profile");
  };

  const handleWorkspaceClick = () => {
    setTeamsOpen(false);
    if (teamId) {
      navigate(`/team/${teamId}`);
    } else {
      navigate("/teams");
    }
  };

  const handleNewWorkspace = () => {
    setTeamsOpen(false);
    navigate("/teams");
  };

  const handleAllWorkspaces = () => {
    setTeamsOpen(false);
    navigate("/teams");
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpenMenu(false);
      }

      if (teamsRef.current && !teamsRef.current.contains(event.target)) {
        setTeamsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <aside className="flex flex-col w-[230px] shrink-0 bg-white border-r border-[#DCDCDC] px-3 py-4">
      {/* Workspace indicator */}
      <div className="mb-4 px-2">
        <p className="font-['Barlow_Condensed'] uppercase tracking-widest text-[11px] font-bold text-[#A3A3A3]">
          Navigation
        </p>
      </div>

      <nav className="relative flex-1 space-y-1">
        <SidebarLink
          to={teamId ? `/team/${teamId}` : "/teams"}
          icon={<LayoutDashboard size={16} strokeWidth={2} />}
          text="Dashboard"
        />

        {/* Teams / Workspace Switcher */}
        <div ref={teamsRef} className="relative">
          <button
            type="button"
            onClick={() => setTeamsOpen((previous) => !previous)}
            aria-expanded={teamsOpen}
            className={`flex w-full items-center gap-3 px-3.5 py-2.5 text-left font-['Barlow_Condensed'] uppercase tracking-wider text-[13px] font-bold rounded-none transition ${
              teamsOpen || location.pathname === "/teams"
                ? "bg-[#131313] text-white"
                : "text-[#525252] hover:bg-[#EFEFEF] hover:text-[#131313]"
            }`}
          >
            <Users size={16} strokeWidth={2} />
            <span className="flex-1">Workspaces</span>
            {teamsOpen ? (
              <ChevronUp size={14} />
            ) : (
              <ChevronDown size={14} />
            )}
          </button>

          {teamsOpen && (
            <div className="mt-1 border border-[#131313] bg-white p-2 rounded-none">
              <p className="px-2 pb-1.5 pt-1 font-['Barlow_Condensed'] uppercase tracking-widest text-[10px] font-bold text-[#A3A3A3]">
                Current Workspace
              </p>

              <button
                type="button"
                onClick={handleWorkspaceClick}
                className="flex w-full items-center gap-2 border border-[#0A3BFF] bg-[#0A3BFF]/10 px-2 py-1.5 text-left rounded-none"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center bg-[#0A3BFF] text-[10px] font-bold text-white">
                  {teamId ? String(teamId).charAt(0).toUpperCase() : "W"}
                </span>
                <span className="min-w-0 flex-1 truncate font-['Barlow_Condensed'] uppercase text-xs font-bold text-[#131313]">
                  {teamId ? `Workspace #${teamId}` : "All Workspaces"}
                </span>
                {teamId && (
                  <Check size={14} className="shrink-0 text-[#0A3BFF]" />
                )}
              </button>

              <div className="my-1.5 border-t border-[#DCDCDC]" />

              <button
                type="button"
                onClick={handleNewWorkspace}
                className="flex w-full items-center gap-2 px-2 py-1.5 font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#0A3BFF] hover:bg-[#F5F5F5] rounded-none"
              >
                <Plus size={14} />
                <span>New Workspace</span>
              </button>

              <button
                type="button"
                onClick={handleAllWorkspaces}
                className="w-full text-left px-2 py-1 font-['Barlow_Condensed'] uppercase tracking-wider text-[11px] font-bold text-[#A3A3A3] hover:text-[#131313] rounded-none"
              >
                View all...
              </button>
            </div>
          )}
        </div>

        <SidebarLink
          to={teamId ? `/team/${teamId}/projects` : "/teams"}
          icon={<FolderKanban size={16} strokeWidth={2} />}
          text="Projects"
        />

        <SidebarLink
          to={teamId ? `/team/${teamId}/tasks` : "/teams"}
          icon={<CheckSquare size={16} strokeWidth={2} />}
          text="Tasks"
        />

        <SidebarLink
          to={teamId ? `/team/${teamId}/chats` : "/teams"}
          icon={<MessageCircle size={16} strokeWidth={2} />}
          text="Chat"
        />

        <button
          type="button"
          onClick={handleSettings}
          className={`flex w-full items-center gap-3 px-3.5 py-2.5 text-left font-['Barlow_Condensed'] uppercase tracking-wider text-[13px] font-bold rounded-none transition ${
            location.pathname.endsWith("/settings")
              ? "bg-[#131313] text-white"
              : "text-[#525252] hover:bg-[#EFEFEF] hover:text-[#131313]"
          }`}
        >
          <Settings size={16} strokeWidth={2} />
          <span>Settings</span>
        </button>
      </nav>

      {/* User section */}
      <div ref={menuRef} className="relative mt-auto border-t border-[#DCDCDC] pt-3">
        <button
          type="button"
          onClick={() => setOpenMenu((previous) => !previous)}
          className="flex w-full items-center gap-2.5 p-2 rounded-none transition hover:bg-[#EFEFEF]"
        >
          <div className="flex h-7 w-7 items-center justify-center bg-[#131313] text-xs font-bold text-white">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <div className="min-w-0 flex-1 text-left">
            <p className="truncate font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#131313]">
              {user?.name || "User"}
            </p>
          </div>

          <ChevronDown
            size={14}
            className={`text-[#131313] transition-transform ${openMenu ? "rotate-180" : ""}`}
          />
        </button>

        {openMenu && (
          <div className="absolute bottom-full left-0 right-0 z-50 mb-1 border-2 border-[#131313] bg-white rounded-none shadow-none">
            <button
              type="button"
              onClick={handleProfile}
              className="flex w-full items-center gap-2.5 px-3 py-2 font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#131313] hover:bg-[#0A3BFF] hover:text-white"
            >
              <User size={14} />
              Profile
            </button>

            <button
              type="button"
              onClick={handleSettings}
              className="flex w-full items-center gap-2.5 px-3 py-2 font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#131313] hover:bg-[#0A3BFF] hover:text-white"
            >
              <Settings size={14} />
              Settings
            </button>

            <div className="border-t border-[#DCDCDC]" />

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 px-3 py-2 font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-red-600 hover:bg-red-600 hover:text-white"
            >
              <LogOut size={14} />
              Logout
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
