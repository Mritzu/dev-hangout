// import { Plus } from "lucide-react";

// export default function DashboardHeader({
//     workspaceName,
//     userName
// }) {

//     const firstName = userName?.split(" ")[0] || "";

//     return (

//         <div className="flex items-start justify-between">

//             <div>

//                 <p className="uppercase tracking-[0.3em] text-sm text-slate-500">

//                     {workspaceName}

//                 </p>

//                 <h1 className="text-5xl font-bold mt-2">

//                     Good Morning, {firstName} 👋

//                 </h1>

//                 <p className="mt-4 text-slate-500 text-lg">

//                     Here's what's happening across your workspace today.

//                 </p>

//             </div>

//         </div>

//     );

// }

export default function DashboardHeader({
    workspaceName,
    userName
}) {
    const firstName = userName?.split(" ")[0] || "";

    return (
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between border-b-2 border-[#131313] pb-5 mb-6">
            <div>
                {/* Workspace tag */}
                <div className="flex items-center gap-2 mb-2">
                    <span className="h-2.5 w-2.5 bg-[#0A3BFF]" />
                    <p className="font-['Barlow_Condensed'] uppercase tracking-widest text-xs font-bold text-[#525252]">
                        {workspaceName || "WORKSPACE"}
                    </p>
                </div>

                {/* Greeting */}
                <h1 className="font-['Barlow_Condensed'] uppercase font-black tracking-tight text-[#131313] text-4xl sm:text-5xl leading-none">
                    GOOD MORNING, <span className="font-['Instrument_Serif'] font-normal italic lowercase text-4xl sm:text-5xl text-[#0A3BFF]">{firstName}</span> 👋
                </h1>

                {/* Description */}
                <p className="mt-2 font-['Instrument_Serif'] italic text-base text-[#525252]">
                    Here's what's happening across your dev workspace today.
                </p>
            </div>
        </div>
    );
}