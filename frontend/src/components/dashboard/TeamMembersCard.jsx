import {
    Users,
    Plus,
    Trash2,
    ShieldCheck,
    ShieldOff,
    ArrowRight,
} from "lucide-react";

export default function TeamMembersCard({
    members = [],
    loading = false,
    onAddMember,
    onRemoveMember,
    onMakeAdmin,
    onRemoveAdmin,
    onViewAll,
    currentUserId,
    currentUserRole,
    removingUserId = null,
    updatingUserId = null,
}) {
    const isOwner = currentUserRole === "Owner";
    const isAdmin = currentUserRole === "Admin";
    const canManageMembers = isOwner || isAdmin;

    return (
        <div className="w-full min-w-0 rounded-none border-2 border-[#131313] bg-white shadow-[4px_4px_0px_#131313]">
            {/* Header */}
            <div className="flex items-center justify-between border-b-2 border-[#131313] bg-white px-5 py-3.5">
                <div className="flex items-baseline gap-2">
                    <h2 className="font-['Barlow_Condensed'] uppercase font-black text-2xl text-[#131313] tracking-tight">
                        MEMBERS
                    </h2>
                    <span className="font-['Instrument_Serif'] italic text-base text-[#525252]">
                        ({members.length})
                    </span>
                </div>

                {canManageMembers && onViewAll && (
                    <button
                        type="button"
                        onClick={onViewAll}
                        className="rounded-none border border-[#131313] bg-[#EFEFEF] px-2.5 py-1 text-xs font-['Barlow_Condensed'] font-bold uppercase tracking-wider text-[#131313] hover:bg-[#131313] hover:text-white transition-colors"
                    >
                        MANAGE →
                    </button>
                )}
            </div>

            {/* Loading */}
            {loading && (
                <div className="flex flex-col items-center justify-center p-8">
                    <div className="h-7 w-7 animate-spin border-4 border-[#131313] border-t-[#0A3BFF]" />
                    <p className="mt-3 font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252]">
                        LOADING MEMBERS...
                    </p>
                </div>
            )}

            {/* Empty state */}
            {!loading && members.length === 0 && (
                <div className="p-6 text-center">
                    <div className="mx-auto flex h-11 w-11 items-center justify-center border-2 border-[#131313] bg-[#FF70C6] text-[#131313] shadow-[2px_2px_0px_#131313]">
                        <Users size={20} strokeWidth={2.5} />
                    </div>

                    <p className="mt-3 font-['Barlow_Condensed'] uppercase font-black text-lg text-[#131313]">
                        NO MEMBERS YET
                    </p>

                    <p className="mt-1 font-['Instrument_Serif'] italic text-xs text-[#525252]">
                        Add someone to your workspace.
                    </p>

                    {canManageMembers && (
                        <button
                            type="button"
                            onClick={onAddMember}
                            className="ef-split-btn ef-split-btn-primary mt-3"
                        >
                            <span className="ef-label text-xs">ADD MEMBER</span>
                            <span className="ef-icon">
                                <Plus size={14} strokeWidth={2.5} />
                            </span>
                        </button>
                    )}
                </div>
            )}

            {/* Members list */}
            {!loading && members.length > 0 && (
                <div className="space-y-2 p-3">
                    {members.slice(0, 5).map((member) => {
                        const memberId = member.id ?? member.user_id;
                        const isCurrentUser =
                            String(memberId) === String(currentUserId);
                        const isMemberAdmin = member.role === "Admin";
                        const isMemberOwner = member.role === "Owner";
                        const isRemoving =
                            String(removingUserId) === String(memberId);
                        const isUpdating =
                            String(updatingUserId) === String(memberId);

                        const canPromote =
                            isOwner && !isCurrentUser && !isMemberOwner && !isMemberAdmin;
                        const canDemote =
                            isOwner && !isCurrentUser && isMemberAdmin;
                        const canRemove =
                            canManageMembers &&
                            !isCurrentUser &&
                            !isMemberOwner &&
                            (isOwner || !isMemberAdmin);

                        return (
                            <div
                                key={memberId}
                                className="flex min-w-0 items-center justify-between gap-2.5 rounded-none border border-[#131313] bg-[#EFEFEF] p-2.5 transition hover:bg-[#FDE38A]/30"
                            >
                                <div className="flex min-w-0 items-center gap-2.5">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-[#131313] bg-[#FF70C6] font-['Barlow_Condensed'] font-black text-sm text-[#131313] shadow-[1px_1px_0px_#131313]">
                                        {member.name?.charAt(0)?.toUpperCase() || "?"}
                                    </div>

                                    <div className="min-w-0">
                                        <div className="flex items-center gap-1.5">
                                            <p className="truncate font-['Barlow_Condensed'] uppercase font-bold text-sm text-[#131313]">
                                                {member.name || "Unknown"}
                                            </p>
                                            {isCurrentUser && (
                                                <span className="rounded-none border border-[#131313] bg-[#0A3BFF] px-1 py-0.2 text-[9px] font-['Barlow_Condensed'] font-bold uppercase text-white">
                                                    YOU
                                                </span>
                                            )}
                                        </div>
                                        <p className="truncate font-['Instrument_Serif'] italic text-xs text-[#525252]">
                                            {member.email || "No email"}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-1">
                                    <span
                                        className={`hidden sm:inline-flex rounded-none border border-[#131313] px-1.5 py-0.5 text-[9px] font-['Barlow_Condensed'] font-bold uppercase tracking-wider ${
                                            isMemberOwner
                                                ? "bg-[#0A3BFF] text-white"
                                                : isMemberAdmin
                                                ? "bg-[#FF70C6] text-[#131313]"
                                                : "bg-white text-[#131313]"
                                        }`}
                                    >
                                        {member.role || "Member"}
                                    </span>

                                    {canPromote && (
                                        <button
                                            type="button"
                                            onClick={() => onMakeAdmin?.(member)}
                                            disabled={isUpdating}
                                            title="Make Admin"
                                            className="flex h-7 w-7 items-center justify-center border border-[#131313] bg-white text-[#131313] hover:bg-[#0A3BFF] hover:text-white disabled:opacity-50"
                                        >
                                            <ShieldCheck size={13} strokeWidth={2.5} />
                                        </button>
                                    )}

                                    {canDemote && (
                                        <button
                                            type="button"
                                            onClick={() => onRemoveAdmin?.(member)}
                                            disabled={isUpdating}
                                            title="Remove Admin role"
                                            className="flex h-7 w-7 items-center justify-center border border-[#131313] bg-white text-[#131313] hover:bg-[#FF5900] hover:text-white disabled:opacity-50"
                                        >
                                            <ShieldOff size={13} strokeWidth={2.5} />
                                        </button>
                                    )}

                                    {canRemove && (
                                        <button
                                            type="button"
                                            onClick={() => onRemoveMember?.(member)}
                                            disabled={isRemoving || isUpdating}
                                            title="Remove member"
                                            className="flex h-7 w-7 items-center justify-center border border-[#131313] bg-white text-[#131313] hover:bg-red-500 hover:text-white disabled:opacity-50"
                                        >
                                            <Trash2 size={13} strokeWidth={2.5} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}

                    {members.length > 5 && (
                        <button
                            type="button"
                            onClick={onViewAll}
                            className="w-full py-2 text-center font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#0A3BFF] hover:underline"
                        >
                            VIEW ALL {members.length} MEMBERS
                            <ArrowRight size={13} className="ml-1 inline" />
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
