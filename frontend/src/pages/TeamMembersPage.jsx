
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Users,
  Shield,
  ShieldCheck,
  ShieldOff,
  Trash2,
  Copy,
  Check,
  Link,
  Clock,
  UserRound,
  UserCheck,
  UserX,
  ArrowLeft,
} from "lucide-react";

import useAuthStore from "../store/authStore";
import {
  getTeamMembers,
  removeTeamMember,
  makeMemberAdmin,
  removeAdminRole,
} from "../api/team";
import {
  createTeamInvitation,
  getTeamInvitations,
  deactivateTeamInvitation,
  getTeamJoinRequests,
  approveTeamJoinRequest,
  rejectTeamJoinRequest,
} from "../api/teamInvite";
import ConfirmActionModal from "../components/common/ConfirmActionModal";

const PRIMARY = "bg-[#4338CA] hover:bg-[#3730A3]";

export default function TeamMembersPage() {
  const { teamId } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);

  const [activeTab, setActiveTab] = useState("members");

  const [members, setMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(true);

  const [updatingUserId, setUpdatingUserId] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const [invite, setInvite] = useState(null);
  const [loadingInvite, setLoadingInvite] = useState(false);
  const [creatingInvite, setCreatingInvite] = useState(false);
  const [revokingInvite, setRevokingInvite] = useState(false);
  const [expiresInDays, setExpiresInDays] = useState(7);
  const [copied, setCopied] = useState(false);

  const [joinRequests, setJoinRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [requestActionId, setRequestActionId] = useState(null);

  const currentUser = members.find(
    (member) =>
      String(member.id ?? member.user_id) === String(user?.id)
  );

  const currentUserRole = currentUser?.role || null;
  const canManage =
    currentUserRole === "Owner" || currentUserRole === "Admin";

  const fetchMembers = async () => {
    try {
      setLoadingMembers(true);

      const response = await getTeamMembers(Number(teamId));

      setMembers(
        response?.members ??
          response?.data?.members ??
          response?.data ??
          response ??
          []
      );
    } catch (err) {
      console.error("FETCH MEMBERS ERROR:", err);
      toast.error(
        err?.response?.data?.message || "Failed to load team members."
      );
    } finally {
      setLoadingMembers(false);
    }
  };

  const fetchInvite = async () => {
    try {
      setLoadingInvite(true);

      const response = await getTeamInvitations(Number(teamId));

      const invitations =
        response?.invitations ??
        response?.data?.invitations ??
        response?.data ??
        [];

      const activeInvite = Array.isArray(invitations)
        ? invitations.find(
            (item) =>
              item.is_active === true &&
              new Date(item.expires_at) > new Date()
          )
        : null;

      setInvite(activeInvite || null);
    } catch (err) {
      console.error("FETCH INVITE ERROR:", err);
      toast.error(
        err?.response?.data?.message || "Failed to load invitation."
      );
    } finally {
      setLoadingInvite(false);
    }
  };

  const fetchJoinRequests = async () => {
    try {
      setLoadingRequests(true);

      const response = await getTeamJoinRequests(
        Number(teamId),
        "Pending"
      );

      setJoinRequests(
        response?.requests ??
          response?.data?.requests ??
          response?.data ??
          []
      );
    } catch (err) {
      console.error("FETCH JOIN REQUESTS ERROR:", err);
      toast.error(
        err?.response?.data?.message || "Failed to load join requests."
      );
    } finally {
      setLoadingRequests(false);
    }
  };

  useEffect(() => {
    if (teamId) fetchMembers();
  }, [teamId]);

  useEffect(() => {
    if (!teamId || !canManage) return;

    if (activeTab === "invite") fetchInvite();
    if (activeTab === "requests") fetchJoinRequests();
  }, [teamId, activeTab, canManage]);

  const handleRemoveMember = (member) => {
    if (!member) return;

    const memberId = member.id ?? member.user_id;

    if (memberId == null) {
      toast.error("Member ID is missing.");
      return;
    }

    if (String(memberId) === String(user?.id)) {
      toast.error("You cannot remove yourself from the team.");
      return;
    }

    if (member.role === "Owner") {
      toast.error("Team owner cannot be removed.");
      return;
    }

    setConfirmAction({ type: "remove-member", member });
  };

  const handleMakeAdmin = (member) => {
    if (!member) return;
    setConfirmAction({ type: "make-admin", member });
  };

  const handleRemoveAdmin = (member) => {
    if (!member) return;

    if (member.role === "Owner") {
      toast.error("Owner role cannot be removed.");
      return;
    }

    setConfirmAction({ type: "remove-admin", member });
  };

  const handleConfirmAction = async () => {
    if (!confirmAction?.member) return;

    const { member, type } = confirmAction;
    const memberId = member.id ?? member.user_id;

    try {
      setConfirmLoading(true);
      setUpdatingUserId(memberId);

      if (type === "make-admin") {
        await makeMemberAdmin(Number(teamId), Number(memberId));
        toast.success(`${member.name || "Member"} is now an Admin.`);
      } else if (type === "remove-admin") {
        await removeAdminRole(Number(teamId), Number(memberId));
        toast.success("Admin role removed.");
      } else if (type === "remove-member") {
        await removeTeamMember(Number(teamId), Number(memberId));
        toast.success("Member removed successfully.");
      }

      setConfirmAction(null);
      await fetchMembers();
    } catch (err) {
      console.error("MEMBER ACTION ERROR:", err);
      toast.error(
        err?.response?.data?.message || err?.message || "Action failed."
      );
    } finally {
      setConfirmLoading(false);
      setUpdatingUserId(null);
    }
  };

  const handleCreateInvite = async () => {
    try {
      setCreatingInvite(true);

      const response = await createTeamInvitation(
        Number(teamId),
        Number(expiresInDays)
      );

      const createdInvite =
        response?.invitation ??
        response?.data?.invitation ??
        response?.data;

      if (createdInvite) setInvite(createdInvite);

      toast.success("Workspace invitation ready.");
      await fetchInvite();
    } catch (err) {
      console.error("CREATE INVITE ERROR:", err);
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to create invitation."
      );
    } finally {
      setCreatingInvite(false);
    }
  };

  const handleCopyInvite = async () => {
    if (!invite?.token) return;

    const inviteUrl = `${window.location.origin}/invite/${invite.token}`;

    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      toast.success("Invitation link copied.");

      window.setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("COPY INVITE ERROR:", err);
      toast.error("Failed to copy invitation link.");
    }
  };

  const handleDeactivateInvite = async () => {
    if (!invite?.id) return;

    try {
      setRevokingInvite(true);

      await deactivateTeamInvitation(Number(teamId), Number(invite.id));

      toast.success("Invitation deactivated.");
      setInvite(null);
    } catch (err) {
      console.error("DEACTIVATE INVITE ERROR:", err);
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to deactivate invitation."
      );
    } finally {
      setRevokingInvite(false);
    }
  };

  const handleApproveRequest = async (request) => {
    if (!request?.id) return;

    try {
      setRequestActionId(request.id);

      await approveTeamJoinRequest(Number(teamId), Number(request.id));

      toast.success(`${request.user_name || "User"} approved.`);
      await fetchJoinRequests();
      await fetchMembers();
    } catch (err) {
      console.error("APPROVE REQUEST ERROR:", err);
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to approve request."
      );
    } finally {
      setRequestActionId(null);
    }
  };

  const handleRejectRequest = async (request) => {
    if (!request?.id) return;

    try {
      setRequestActionId(request.id);

      await rejectTeamJoinRequest(Number(teamId), Number(request.id));

      toast.success("Join request rejected.");
      await fetchJoinRequests();
    } catch (err) {
      console.error("REJECT REQUEST ERROR:", err);
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to reject request."
      );
    } finally {
      setRequestActionId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const roleBadge = (role) => {
    if (role === "Owner") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-1 text-xs font-semibold text-purple-700">
          <ShieldCheck size={13} />
          Owner
        </span>
      );
    }

    if (role === "Admin") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-700">
          <Shield size={13} />
          Admin
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
        <UserRound size={13} />
        Member
      </span>
    );
  };

  const buttonBase =
    "inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

  if (!loadingMembers && members.length > 0 && !canManage) {
    return (
      <div className="min-h-full bg-[#F8FAFC] p-4 sm:p-6">
        <div className="mx-auto max-w-6xl">
          <button
            type="button"
            onClick={() => navigate(`/team/${teamId}`)}
            className="mb-5 inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-[#4338CA]"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </button>

          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <Shield
              size={42}
              className="mx-auto mb-3 text-slate-300"
            />
            <h2 className="text-lg font-bold text-slate-900">
              Workspace Members
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              You don't have permission to manage workspace members.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[#F8FAFC] p-4 sm:p-6">
      <div className="mx-auto max-w-6xl">
        {/* Page header */}
        <div className="mb-6">
          <button
            type="button"
            onClick={() => navigate(`/team/${teamId}`)}
            className="mb-4 inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-[#4338CA]"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100">
              <Users size={22} className="text-[#4338CA]" />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Workspace Members
              </h1>
              <p className="mt-0.5 text-sm text-slate-500">
                Manage members, invitations and join requests
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
          <div className="flex flex-col gap-1 sm:flex-row">
            <button
              type="button"
              onClick={() => setActiveTab("members")}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                activeTab === "members"
                  ? `${PRIMARY} text-white`
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Users size={17} />
              Members
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("requests")}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                activeTab === "requests"
                  ? `${PRIMARY} text-white`
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <UserCheck size={17} />
              Join Requests

              {joinRequests.length > 0 && (
                <span
                  className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] ${
                    activeTab === "requests"
                      ? "bg-white text-[#4338CA]"
                      : "bg-indigo-100 text-indigo-700"
                  }`}
                >
                  {joinRequests.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("invite")}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                activeTab === "invite"
                  ? `${PRIMARY} text-white`
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Link size={17} />
              Workspace Invite
            </button>
          </div>
        </div>

        {/* Members tab */}
        {activeTab === "members" && (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="font-bold text-slate-900">All Members</h2>
              <p className="mt-0.5 text-xs text-slate-400">
                {members.length} member{members.length !== 1 ? "s" : ""}
              </p>
            </div>

            {loadingMembers ? (
              <div className="p-10 text-center text-sm text-slate-400">
                Loading members...
              </div>
            ) : members.length === 0 ? (
              <div className="p-10 text-center">
                <Users
                  size={40}
                  className="mx-auto mb-3 text-slate-300"
                />
                <p className="text-sm text-slate-500">
                  No members found.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {members.map((member) => {
                  const memberId = member.id ?? member.user_id;
                  const isCurrentUser =
                    String(memberId) === String(user?.id);
                  const isOwner = member.role === "Owner";
                  const isUpdating =
                    String(updatingUserId) === String(memberId);

                  return (
                    <div
                      key={memberId}
                      className="flex flex-col gap-4 px-5 py-4 transition hover:bg-slate-50/70 lg:flex-row lg:items-center lg:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50">
                          <UserRound
                            size={18}
                            className="text-[#4338CA]"
                          />
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate font-semibold text-slate-900">
                              {member.name || "Unnamed User"}
                            </p>

                            {isCurrentUser && (
                              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                                You
                              </span>
                            )}
                          </div>

                          <p className="mt-0.5 truncate text-xs text-slate-400">
                            {member.email || "No email"}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        {roleBadge(member.role)}

                        {canManage && !isOwner && !isCurrentUser && (
                          <div className="flex flex-wrap items-center gap-2">
                            {member.role === "Admin" ? (
                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() => handleRemoveAdmin(member)}
                                className={`${buttonBase} bg-orange-50 text-orange-700 hover:bg-orange-100`}
                              >
                                <ShieldOff size={14} />
                                Remove Admin
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() => handleMakeAdmin(member)}
                                className={`${buttonBase} bg-indigo-50 text-[#4338CA] hover:bg-indigo-100`}
                              >
                                <ShieldCheck size={14} />
                                Make Admin
                              </button>
                            )}

                            <button
                              type="button"
                              disabled={isUpdating}
                              onClick={() => handleRemoveMember(member)}
                              className={`${buttonBase} bg-red-50 text-red-600 hover:bg-red-100`}
                            >
                              <Trash2 size={14} />
                              Remove
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Join requests tab */}
        {activeTab === "requests" && (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="font-bold text-slate-900">Join Requests</h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Review users requesting access to this workspace
              </p>
            </div>

            {loadingRequests ? (
              <div className="p-10 text-center text-sm text-slate-400">
                Loading requests...
              </div>
            ) : joinRequests.length === 0 ? (
              <div className="p-10 text-center">
                <UserCheck
                  size={40}
                  className="mx-auto mb-3 text-slate-300"
                />
                <p className="font-medium text-slate-700">
                  No pending requests
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  New workspace join requests will appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {joinRequests.map((request) => {
                  const isProcessing = requestActionId === request.id;

                  return (
                    <div
                      key={request.id}
                      className="flex flex-col gap-4 px-5 py-5 lg:flex-row lg:items-center lg:justify-between"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50">
                          <UserRound
                            size={18}
                            className="text-[#4338CA]"
                          />
                        </div>

                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900">
                            {request.user_name || "Unknown User"}
                          </p>
                          <p className="mt-0.5 text-sm text-slate-500">
                            {request.user_email || "No email"}
                          </p>
                          <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                            <Clock size={13} />
                            Requested {formatDate(request.created_at)}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isProcessing}
                          onClick={() => handleRejectRequest(request)}
                          className={`${buttonBase} bg-red-50 text-red-600 hover:bg-red-100`}
                        >
                          <UserX size={15} />
                          Reject
                        </button>

                        <button
                          type="button"
                          disabled={isProcessing}
                          onClick={() => handleApproveRequest(request)}
                          className={`${buttonBase} bg-emerald-600 text-white hover:bg-emerald-700`}
                        >
                          <UserCheck size={15} />
                          Approve
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Workspace invitation tab */}
        {activeTab === "invite" && (
          <div className="space-y-5">
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100">
                    <Link size={20} className="text-[#4338CA]" />
                  </div>

                  <div>
                    <h2 className="font-bold text-slate-900">
                      Workspace Invitation
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Generate a link that users can use to request access
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-5">
                {loadingInvite ? (
                  <div className="py-8 text-center text-sm text-slate-400">
                    Loading invitation...
                  </div>
                ) : invite ? (
                  <div className="space-y-5">
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                      <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                        <Check size={17} />
                        Active invitation link
                      </div>
                      <p className="mt-1 text-xs text-emerald-600">
                        Share this link with people you want to invite to
                        the workspace.
                      </p>
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-600">
                        Invitation Link
                      </label>

                      <div className="flex flex-col gap-2 sm:flex-row">
                        <div className="min-w-0 flex-1 truncate rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-600">
                          {`${window.location.origin}/invite/${invite.token}`}
                        </div>

                        <button
                          type="button"
                          onClick={handleCopyInvite}
                          className={`${buttonBase} ${PRIMARY} text-white`}
                        >
                          {copied ? (
                            <>
                              <Check size={16} />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy size={16} />
                              Copy Link
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Clock size={14} />
                        Expires {formatDate(invite.expires_at)}
                      </div>

                      <button
                        type="button"
                        disabled={revokingInvite}
                        onClick={handleDeactivateInvite}
                        className={`${buttonBase} bg-red-50 text-red-600 hover:bg-red-100`}
                      >
                        <Trash2 size={15} />
                        {revokingInvite
                          ? "Deactivating..."
                          : "Deactivate Link"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="py-4">
                    <div className="max-w-xl">
                      <p className="text-sm text-slate-600">
                        No active workspace invitation exists.
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Choose how long the invitation should remain valid.
                      </p>

                      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                        <select
                          value={expiresInDays}
                          onChange={(event) =>
                            setExpiresInDays(Number(event.target.value))
                          }
                          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#4338CA] focus:ring-2 focus:ring-indigo-100"
                        >
                          <option value={1}>1 day</option>
                          <option value={3}>3 days</option>
                          <option value={7}>7 days</option>
                          <option value={14}>14 days</option>
                          <option value={30}>30 days</option>
                        </select>

                        <button
                          type="button"
                          disabled={creatingInvite}
                          onClick={handleCreateInvite}
                          className={`${buttonBase} ${PRIMARY} text-white`}
                        >
                          <Link size={16} />
                          {creatingInvite
                            ? "Generating..."
                            : "Generate Invite Link"}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>

            <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4">
              <div className="flex gap-3">
                <Clock
                  size={17}
                  className="mt-0.5 shrink-0 text-[#4338CA]"
                />
                <div>
                  <p className="text-sm font-semibold text-indigo-950">
                    How workspace invitations work
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-indigo-800">
                    The invitation link does not immediately add someone to
                    the workspace. The user submits a join request, and an
                    Owner or Admin approves or rejects it.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation modal */}
      <ConfirmActionModal
        open={!!confirmAction}
        title={
          confirmAction?.type === "make-admin"
            ? "Make Admin"
            : confirmAction?.type === "remove-admin"
              ? "Remove Admin Role"
              : "Remove Member"
        }
        message={
          confirmAction?.type === "make-admin"
            ? `Make ${confirmAction?.member?.name || "this member"} an Admin?`
            : confirmAction?.type === "remove-admin"
              ? `Remove Admin role from ${
                  confirmAction?.member?.name || "this member"
                }?`
              : `Remove ${
                  confirmAction?.member?.name || "this member"
                } from the team?`
        }
        confirmText={
          confirmAction?.type === "make-admin"
            ? "Make Admin"
            : confirmAction?.type === "remove-admin"
              ? "Remove Admin"
              : "Remove Member"
        }
        cancelText="Cancel"
        loading={confirmLoading}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
