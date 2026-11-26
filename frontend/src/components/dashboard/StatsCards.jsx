import {
    FolderKanban,
    Users,
    Crown,
    Shield,
} from "lucide-react";

export default function StatsCards({ projects, members, admins, role }) {
    const cards = [
        {
            icon: FolderKanban,
            title: "PROJECTS",
            value: projects,
            accent: "bg-[#0A3BFF] text-white",
        },
        {
            icon: Users,
            title: "MEMBERS",
            value: members,
            accent: "bg-[#FF70C6] text-[#131313]",
        },
        {
            icon: Crown,
            title: "ADMINS",
            value: admins,
            accent: "bg-[#FF5900] text-white",
        },
        {
            icon: Shield,
            title: "YOUR ROLE",
            value: role,
            accent: "bg-[#FDE38A] text-[#131313]",
        },
    ];

    return (
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {cards.map((card) => (
                <div
                    key={card.title}
                    className="flex min-w-0 items-center justify-between rounded-none border-2 border-[#131313] bg-white p-4 shadow-[4px_4px_0px_#131313] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#131313]"
                >
                    <div className="min-w-0">
                        <p className="font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252]">
                            {card.title}
                        </p>
                        <h2 className="mt-1 font-['Barlow_Condensed'] uppercase font-black text-3xl sm:text-4xl text-[#131313] leading-none truncate">
                            {card.value ?? 0}
                        </h2>
                    </div>

                    <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center border-2 border-[#131313] shadow-[2px_2px_0px_#131313] ${card.accent}`}
                    >
                        <card.icon size={20} strokeWidth={2.5} />
                    </div>
                </div>
            ))}
        </div>
    );
}
