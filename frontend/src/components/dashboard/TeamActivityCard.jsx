import { Activity } from "lucide-react";

export default function TeamActivityCard({
    activities = [],
    loading = false,
}) {
    const formatTime = (date) => {
        if (!date) return "";

        const activityDate = new Date(date);

        if (Number.isNaN(activityDate.getTime())) {
            return "";
        }

        return activityDate.toLocaleString([], {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const formatAction = (action) => {
        const actions = {
            PROJECT_CREATED: "created a project",
            PROJECT_UPDATED: "updated a project",
            PROJECT_DELETED: "deleted a project",
            MEMBER_ADDED: "added a member to the workspace",
            MEMBER_REMOVED: "removed a member from the workspace",
            ADMIN_ASSIGNED: "made a member an admin",
            ADMIN_REMOVED: "removed admin role from a member",
            PROJECT_MEMBER_ADDED: "added a member to a project",
            PROJECT_MEMBER_REMOVED: "removed a member from a project",
            PROJECT_MEMBER_ROLE_UPDATED:
                "updated a project member's role",
            JOIN_REQUEST_APPROVED: "approved a join request",
            JOIN_REQUEST_REJECTED: "rejected a join request",
            INVITATION_CREATED: "created a workspace invitation",
            INVITATION_DEACTIVATED:
                "deactivated a workspace invitation",
        };

        return (
            actions[action] ||
            action?.replaceAll("_", " ").toLowerCase() ||
            "performed an action"
        );
    };

    return (
        <div className="w-full overflow-hidden rounded-none border-2 border-[#131313] bg-white shadow-[4px_4px_0px_#131313]">
            {/* Header */}
            <div className="flex items-center justify-between border-b-2 border-[#131313] bg-white px-5 py-3.5">
                <div className="flex items-baseline gap-2">
                    <h2 className="font-['Barlow_Condensed'] uppercase font-black text-2xl text-[#131313] tracking-tight">
                        ACTIVITY
                    </h2>
                    {!loading && activities.length > 0 && (
                        <span className="font-['Instrument_Serif'] italic text-base text-[#525252]">
                            ({activities.length})
                        </span>
                    )}
                </div>

                <div className="flex h-7 w-7 items-center justify-center border border-[#131313] bg-[#FDE38A] text-[#131313]">
                    <Activity size={14} strokeWidth={2.5} />
                </div>
            </div>

            {/* Loading */}
            {loading && (
                <div className="flex h-36 flex-col items-center justify-center">
                    <div className="h-7 w-7 animate-spin border-4 border-[#131313] border-t-[#0A3BFF]" />
                    <p className="mt-3 font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252]">
                        LOADING ACTIVITY...
                    </p>
                </div>
            )}

            {/* Empty State */}
            {!loading && activities.length === 0 && (
                <div className="flex h-36 flex-col items-center justify-center p-4 text-center">
                    <p className="font-['Barlow_Condensed'] uppercase font-black text-lg text-[#131313]">
                        NO ACTIVITY YET
                    </p>
                    <p className="mt-1 font-['Instrument_Serif'] italic text-xs text-[#525252]">
                        Workspace updates will appear here.
                    </p>
                </div>
            )}

            {/* Activities */}
            {!loading && activities.length > 0 && (
                <div className="max-h-[380px] overflow-y-auto p-3 space-y-2">
                    {activities.slice(0, 8).map((activity, index) => (
                        <div
                            key={activity.id ?? `${activity.action}-${activity.created_at}-${index}`}
                            className="flex min-w-0 items-start gap-2.5 rounded-none border border-[#131313] bg-[#EFEFEF] p-2.5 transition hover:bg-[#FDE38A]/30"
                        >
                            {/* Avatar */}
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#131313] bg-[#FDE38A] font-['Barlow_Condensed'] font-black text-xs text-[#131313]">
                                {activity.user_name?.trim()?.charAt(0)?.toUpperCase() || "?"}
                            </div>

                            {/* Details */}
                            <div className="min-w-0 flex-1">
                                <p className="text-xs text-[#131313]">
                                    <span className="font-['Barlow_Condensed'] uppercase font-bold text-sm text-[#131313] mr-1">
                                        {activity.user_name || "Someone"}
                                    </span>
                                    <span className="font-['Inter'] text-[#525252]">
                                        {formatAction(activity.action)}
                                    </span>
                                </p>

                                <p className="mt-0.5 font-['Barlow_Condensed'] uppercase text-[10px] font-bold text-[#525252]">
                                    {formatTime(activity.created_at)}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
