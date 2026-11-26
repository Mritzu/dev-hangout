import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
    Plus,
    FolderKanban,
    Link as LinkIcon,
    ArrowRight,
    Users,
    BriefcaseBusiness,
    ArrowUpRight,
    Clock,
} from "lucide-react";

import useAuthStore from "../../store/authStore";
import CreateTeamModal from "../../components/teams/CreateTeamModal";
import { createTeam, getMyTeams } from "../../api/team";
import {
    getTeamInvitationByToken,
    createTeamJoinRequest,
} from "../../api/teamInvite";
import TeamsNavbar from "../../components/layout/TeamsNavbar";

export default function TeamsHome() {
    const navigate = useNavigate();
    const user = useAuthStore((state) => state.user);

    const firstName = user?.name
        ? user.name.charAt(0).toUpperCase() + user.name.slice(1)
        : "there";

    const [showModal, setShowModal] = useState(false);
    const [teams, setTeams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [inviteLink, setInviteLink] = useState("");
    const [requestingWorkspace, setRequestingWorkspace] = useState(false);

    // Fetch workspaces
    const fetchTeams = async () => {
        try {
            setLoading(true);

            const response = await getMyTeams();

            const fetchedTeams =
                response?.teams ??
                response?.data?.teams ??
                response?.data ??
                response;

            setTeams(Array.isArray(fetchedTeams) ? fetchedTeams : []);
        } catch (err) {
            console.error("FETCH TEAMS ERROR:", err);
            toast.error(
                err?.response?.data?.message || "Failed to load workspaces."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTeams();
    }, []);

    // Create workspace
    const handleCreateTeam = async (data) => {
        try {
            await createTeam(data);
            toast.success("Workspace created successfully!");
            setShowModal(false);
            await fetchTeams();
        } catch (err) {
            console.error("CREATE WORKSPACE ERROR:", err);
            toast.error(
                err?.response?.data?.message || "Failed to create workspace."
            );
        }
    };

    // Extract invitation token
    const extractInviteToken = (value) => {
        const trimmedValue = value.trim();

        if (!trimmedValue) return null;

        try {
            const url = new URL(trimmedValue);

            if (!url.pathname.startsWith("/invite/")) {
                return null;
            }

            const token = url.pathname
                .slice("/invite/".length)
                .split("/")[0];

            return token || null;
        } catch {
            // Allow a token pasted without the full URL.
            if (/^https?:\/\//i.test(trimmedValue)) {
                return null;
            }

            return trimmedValue;
        }
    };

    // Request to join workspace
    const handleRequestToJoin = async () => {
        if (!inviteLink.trim()) {
            toast.error("Please paste an invitation link.");
            return;
        }

        const token = extractInviteToken(inviteLink);

        if (!token) {
            toast.error("Please enter a valid invitation link.");
            return;
        }

        try {
            setRequestingWorkspace(true);

            const inviteResponse = await getTeamInvitationByToken(token);

            const invitation =
                inviteResponse?.invitation ??
                inviteResponse?.data?.invitation ??
                inviteResponse?.data;

            if (!invitation?.team_id) {
                toast.error("This invitation link is invalid.");
                return;
            }

            const requestResponse = await createTeamJoinRequest(token);

            const request =
                requestResponse?.request ??
                requestResponse?.data?.request ??
                requestResponse?.data;

            if (request?.status === "Pending") {
                toast.success(
                    `Join request sent to ${
                        invitation.team_name || "the workspace"
                    }!`
                );
            } else {
                toast.success("Join request submitted successfully!");
            }

            setInviteLink("");
        } catch (err) {
            console.error("REQUEST TO JOIN ERROR:", err);

            const status = err?.response?.status;
            const message =
                err?.response?.data?.message ||
                err?.message ||
                "Failed to send join request.";

            if (status === 409) {
                if (message.toLowerCase().includes("already a member")) {
                    toast.error(
                        "You are already a member of this workspace."
                    );

                    const existingTeamId =
                        err?.response?.data?.data?.team?.id ||
                        err?.response?.data?.team?.id;

                    if (existingTeamId) {
                        navigate(`/team/${existingTeamId}`);
                    } else {
                        navigate(`/invite/${token}`);
                    }

                    return;
                }

                if (message.toLowerCase().includes("pending")) {
                    toast.error(
                        "You already have a pending join request."
                    );
                    return;
                }
            }

            toast.error(message);
        } finally {
            setRequestingWorkspace(false);
        }
    };

    // Loading state
    if (loading) {
        return (
            <div className="min-h-screen bg-[#F8FAFC]">
                <TeamsNavbar />

                <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#C7D2FE] border-t-[#4338CA]" />

                    <p className="text-sm font-medium text-[#64748B]">
                        Preparing your workspaces...
                    </p>
                </div>
            </div>
        );
    }

    const coverStyles = [
        "bg-[#0A3BFF] text-white",
        "bg-[#FF70C6] text-[#131313]",
        "bg-[#FF5900] text-white",
        "bg-[#FDE38A] text-[#131313]",
    ];

    return (
        <div className="min-h-screen bg-[#EFEFEF] text-[#131313]">
            <TeamsNavbar />

            <main className="mx-auto max-w-[1160px] px-5 py-6 sm:px-8 sm:py-8">
                {/* Welcome header */}
                <section className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between border-b-2 border-[#131313] pb-6">
                    <div>
                        <div className="mb-2 flex items-center gap-2">
                            <span className="h-2.5 w-2.5 bg-[#0A3BFF]" />
                            <p className="font-['Barlow_Condensed'] uppercase tracking-widest text-xs font-bold text-[#525252]">
                                Dev Hangout Workspaces
                            </p>
                        </div>

                        <h1 className="font-['Barlow_Condensed'] uppercase font-black tracking-tight text-[#131313] text-4xl sm:text-5xl leading-none">
                            WELCOME <span className="font-['Instrument_Serif'] font-normal italic lowercase text-4xl sm:text-5xl text-[#0A3BFF]">to the hangout,</span> {firstName}
                        </h1>

                        <p className="mt-2 max-w-lg font-['Instrument_Serif'] italic text-base text-[#525252]">
                            Pick a workspace to jump into your code and chats, or launch a new team space.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowModal(true)}
                        className="ef-split-btn ef-split-btn-primary shrink-0"
                    >
                        <span className="ef-label">NEW WORKSPACE</span>
                        <span className="ef-icon">
                            <Plus size={16} strokeWidth={2.5} />
                        </span>
                    </button>
                </section>

                {/* Workspace grid */}
                <section>
                    <div className="mb-4 flex items-baseline justify-between border-b-2 border-[#131313]/10 pb-2">
                        <div className="flex items-baseline gap-2">
                            <h2 className="font-['Barlow_Condensed'] uppercase font-black text-2xl tracking-tight text-[#131313]">
                                YOUR WORKSPACES
                            </h2>
                            <span className="font-['Instrument_Serif'] italic text-base text-[#525252]">
                                ({teams.length} total)
                            </span>
                        </div>
                        <p className="hidden sm:block font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252]">
                            Select a space to enter
                        </p>
                    </div>

                    {teams.length === 0 ? (
                        <div className="rounded-none border-2 border-[#131313] bg-white p-10 text-center shadow-[4px_4px_0px_#131313]">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center border-2 border-[#131313] bg-[#FDE38A] text-[#131313]">
                                <FolderKanban size={26} strokeWidth={2.5} />
                            </div>

                            <h3 className="mt-4 font-['Barlow_Condensed'] font-black uppercase text-2xl text-[#131313]">
                                START YOUR FIRST WORKSPACE
                            </h3>

                            <p className="mx-auto mt-2 max-w-sm font-['Instrument_Serif'] italic text-base text-[#525252]">
                                Create a workspace to organize projects, collaborate with teammates, and push code together.
                            </p>

                            <button
                                type="button"
                                onClick={() => setShowModal(true)}
                                className="ef-split-btn ef-split-btn-primary mt-6 inline-flex"
                            >
                                <span className="ef-label">CREATE WORKSPACE</span>
                                <span className="ef-icon">
                                    <Plus size={16} strokeWidth={2.5} />
                                </span>
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {teams.map((team, index) => {
                                const memberCount = Number(
                                    team.memberCount ?? team.member_count ?? 0
                                );

                                const projectCount = Number(
                                    team.projectCount ?? team.project_count ?? 0
                                );

                                const role = team.role || "Member";

                                return (
                                    <button
                                        key={team.id}
                                        type="button"
                                        onClick={() =>
                                            navigate(`/team/${team.id}`)
                                        }
                                        className="group rounded-none border-2 border-[#131313] bg-white text-left shadow-[4px_4px_0px_#131313] transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#131313] flex flex-col justify-between"
                                    >
                                        <div>
                                            {/* Workspace cover */}
                                            <div
                                                className={`relative flex h-[85px] items-center justify-between border-b-2 border-[#131313] px-5 ${
                                                    coverStyles[
                                                        index % coverStyles.length
                                                    ]
                                                }`}
                                            >
                                                <div className="flex h-12 w-12 items-center justify-center border-2 border-[#131313] bg-white text-xl font-['Barlow_Condensed'] font-black text-[#131313] shadow-[2px_2px_0px_#131313]">
                                                    {team.name
                                                        ?.charAt(0)
                                                        ?.toUpperCase() || "W"}
                                                </div>

                                                <div className="flex h-8 w-8 items-center justify-center border-2 border-[#131313] bg-white text-[#131313] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shadow-[2px_2px_0px_#131313]">
                                                    <ArrowUpRight size={16} strokeWidth={2.5} />
                                                </div>
                                            </div>

                                            {/* Workspace details */}
                                            <div className="p-4">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="min-w-0">
                                                        <h3 className="truncate font-['Barlow_Condensed'] uppercase font-black text-xl text-[#131313] tracking-tight">
                                                            {team.name || "Untitled Workspace"}
                                                        </h3>
                                                        <p className="font-['Barlow_Condensed'] uppercase tracking-widest text-[11px] font-bold text-[#525252]">
                                                            Dev Hangout Space
                                                        </p>
                                                    </div>

                                                    <span
                                                        className={`shrink-0 rounded-none border border-[#131313] px-2 py-0.5 text-[10px] font-['Barlow_Condensed'] font-bold uppercase tracking-wider ${
                                                            role === "Owner"
                                                                ? "bg-[#0A3BFF] text-white"
                                                                : role === "Admin"
                                                                ? "bg-[#FF70C6] text-[#131313]"
                                                                : "bg-[#FDE38A] text-[#131313]"
                                                        }`}
                                                    >
                                                        {role}
                                                    </span>
                                                </div>

                                                <div className="my-3 border-t border-[#131313]/10" />

                                                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-['Barlow_Condensed'] font-bold uppercase tracking-wider text-[#525252]">
                                                    <span className="inline-flex items-center gap-1.5">
                                                        <Users
                                                            size={14}
                                                            className="text-[#131313]"
                                                        />
                                                        {memberCount}{" "}
                                                        {memberCount === 1
                                                            ? "MEMBER"
                                                            : "MEMBERS"}
                                                    </span>

                                                    <span className="inline-flex items-center gap-1.5">
                                                        <FolderKanban
                                                            size={14}
                                                            className="text-[#131313]"
                                                        />
                                                        {projectCount}{" "}
                                                        {projectCount === 1
                                                            ? "PROJECT"
                                                            : "PROJECTS"}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="border-t-2 border-[#131313] bg-[#EFEFEF] px-4 py-2.5 flex items-center justify-between">
                                            <span className="inline-flex items-center gap-1.5 text-xs font-['Barlow_Condensed'] font-bold uppercase tracking-wider text-[#525252]">
                                                <BriefcaseBusiness size={13} />
                                                ENTER SPACE
                                            </span>

                                            <span className="font-['Barlow_Condensed'] uppercase font-black text-xs tracking-wider text-[#0A3BFF] group-hover:underline">
                                                OPEN →
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}

                            {/* Add workspace card */}
                            <button
                                type="button"
                                onClick={() => setShowModal(true)}
                                className="flex min-h-[200px] flex-col items-center justify-center rounded-none border-2 border-dashed border-[#131313] bg-white p-5 text-center transition-colors hover:bg-[#FDE38A] group"
                            >
                                <div className="flex h-12 w-12 items-center justify-center border-2 border-[#131313] bg-white text-[#131313] shadow-[2px_2px_0px_#131313] transition group-hover:scale-105">
                                    <Plus size={24} strokeWidth={2.5} />
                                </div>

                                <span className="mt-3 font-['Barlow_Condensed'] uppercase font-black text-lg text-[#131313] tracking-tight">
                                    NEW WORKSPACE
                                </span>

                                <span className="mt-1 font-['Instrument_Serif'] italic text-sm text-[#525252]">
                                    Create a space for your team
                                </span>
                            </button>
                        </div>
                    )}
                </section>

                {/* Join workspace */}
                <section className="mt-8 rounded-none border-2 border-[#131313] bg-white p-6 shadow-[4px_4px_0px_#131313]">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center border-2 border-[#131313] bg-[#0A3BFF] text-white shadow-[2px_2px_0px_#131313]">
                            <LinkIcon size={20} strokeWidth={2.5} />
                        </div>

                        <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <h2 className="font-['Barlow_Condensed'] uppercase font-black text-2xl tracking-tight text-[#131313]">
                                    JOIN A WORKSPACE
                                </h2>

                                <span className="rounded-none border border-[#131313] bg-[#FF70C6] px-2 py-0.5 text-[10px] font-['Barlow_Condensed'] font-bold uppercase tracking-wider text-[#131313]">
                                    INVITE LINK
                                </span>
                            </div>

                            <p className="mt-1 font-['Instrument_Serif'] italic text-base text-[#525252]">
                                Have an invitation link? Paste it below to request access to another workspace.
                            </p>

                            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                                <div className="relative min-w-0 flex-1">
                                    <LinkIcon
                                        size={16}
                                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#525252]"
                                    />

                                    <input
                                        type="text"
                                        value={inviteLink}
                                        onChange={(event) =>
                                            setInviteLink(event.target.value)
                                        }
                                        onKeyDown={(event) => {
                                            if (
                                                event.key === "Enter" &&
                                                !requestingWorkspace
                                            ) {
                                                handleRequestToJoin();
                                            }
                                        }}
                                        placeholder="Paste workspace invitation link"
                                        className="w-full rounded-none border-2 border-[#131313] bg-[#EFEFEF] py-2.5 pl-10 pr-3 text-sm text-[#131313] outline-none transition placeholder:text-[#525252]/60 focus:bg-white focus:border-[#0A3BFF]"
                                    />
                                </div>

                                <button
                                    type="button"
                                    onClick={handleRequestToJoin}
                                    disabled={
                                        requestingWorkspace ||
                                        !inviteLink.trim()
                                    }
                                    className="ef-split-btn ef-split-btn-dark shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <span className="ef-label">
                                        {requestingWorkspace
                                            ? "SENDING..."
                                            : "REQUEST TO JOIN"}
                                    </span>
                                    <span className="ef-icon">
                                        <ArrowRight size={16} strokeWidth={2.5} />
                                    </span>
                                </button>
                            </div>

                            <div className="mt-4 flex items-start gap-2 rounded-none border border-[#131313] bg-[#FDE38A]/50 px-3 py-2">
                                <Clock
                                    size={14}
                                    className="mt-0.5 shrink-0 text-[#131313]"
                                />

                                <p className="text-xs font-['Inter'] text-[#131313]">
                                    Your request goes to the workspace Owner
                                    or Admin for approval. You become a member
                                    only after your request is approved.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <footer className="py-6 text-center font-['Barlow_Condensed'] uppercase tracking-widest text-xs font-bold text-[#525252]">
                    BUILT FOR DEVELOPERS · DEV HANGOUT
                </footer>
            </main>

            {/* Create workspace modal */}
            <CreateTeamModal
                open={showModal}
                onClose={() => setShowModal(false)}
                onCreate={handleCreateTeam}
            />
        </div>
    );
}