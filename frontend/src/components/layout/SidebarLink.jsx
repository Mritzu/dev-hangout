import { NavLink } from "react-router-dom";
import { ChevronDown } from "lucide-react";

export default function SidebarLink({
    to,
    icon,
    text,
    hasArrow = false
}) {
    return (
        <NavLink
            to={to}
            end={text === "Dashboard"}
            className={({ isActive }) => `
                group
                flex
                items-center
                gap-3
                w-full
                px-3.5
                py-2.5
                rounded-none
                font-['Barlow_Condensed']
                uppercase
                tracking-wider
                text-[13px]
                font-bold
                transition-all
                duration-150

                ${
                    isActive
                        ? "bg-[#131313] text-white"
                        : "text-[#525252] hover:bg-[#EFEFEF] hover:text-[#131313]"
                }
            `}
        >
            <span className="flex items-center justify-center w-4 h-4 shrink-0">
                {icon}
            </span>

            <span className="flex-1">
                {text}
            </span>

            {hasArrow && (
                <ChevronDown
                    size={14}
                    strokeWidth={2}
                    className="transition-transform"
                />
            )}
        </NavLink>
    );
}
