
import {
    MessageSquare,
    Users,
    Activity,
    Settings,
} from "lucide-react";

const links = [
    {
        icon: MessageSquare,
        title: "Workspace Chat",
        iconBg: "bg-[#E0E7FF]",
        iconColor: "text-[#4338CA]",
    },
    {
        icon: Users,
        title: "Members",
        iconBg: "bg-[#DBEAFE]",
        iconColor: "text-[#2563EB]",
    },
    {
        icon: Activity,
        title: "Activity",
        iconBg: "bg-[#CCFBF1]",
        iconColor: "text-[#0F766E]",
    },
    {
        icon: Settings,
        title: "Settings",
        iconBg: "bg-[#F3E8FF]",
        iconColor: "text-[#9333EA]",
    },
];

export default function QuickLinks() {
    return (
        <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
            {/* Header */}
            <div className="border-b border-[#E2E8F0] px-4 py-3">
                <h2 className="text-sm font-semibold text-[#1E293B]">
                    Quick Links
                </h2>
            </div>

            {/* Links */}
            <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2">
                {links.map((link) => (
                    <button
                        key={link.title}
                        type="button"
                        className="group flex min-w-0 items-center gap-3 rounded-xl border border-transparent bg-[#F8FAFC] px-3 py-2.5 text-left transition duration-200 hover:border-[#C7D2FE] hover:bg-[#EEF2FF]"
                    >
                        <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${link.iconBg} transition-transform duration-200 group-hover:scale-105`}
                        >
                            <link.icon
                                size={16}
                                strokeWidth={1.8}
                                className={link.iconColor}
                            />
                        </div>

                        <span className="truncate text-xs font-medium text-[#475569] transition group-hover:text-[#4338CA]">
                            {link.title}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
}
