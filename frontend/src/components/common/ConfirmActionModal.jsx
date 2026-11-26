import {
    AlertTriangle,
    X
} from "lucide-react";


export default function ConfirmActionModal({
    open,
    title = "Confirm Action",
    message,
    confirmText = "Confirm",
    cancelText = "Cancel",
    onConfirm,
    onCancel,
    loading = false,
    danger = false
}) {

    if (!open) {
        return null;
    }


    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* BACKDROP */}
            <div
                className="absolute inset-0 bg-black/60"
                onClick={!loading ? onCancel : undefined}
            />

            {/* MODAL */}
            <div className="relative w-full max-w-md bg-white rounded-none shadow-[6px_6px_0px_#131313] border-2 border-[#131313] overflow-hidden">
                {/* HEADER */}
                <div className="flex items-center justify-between px-6 py-4 border-b-2 border-[#131313]">
                    <div className="flex items-center gap-3">
                        <div
                            className={`w-10 h-10 border-2 border-[#131313] shadow-[2px_2px_0px_#131313] flex items-center justify-center ${
                                danger
                                    ? "bg-[#FF5900] text-white"
                                    : "bg-[#0A3BFF] text-white"
                            }`}
                        >
                            <AlertTriangle size={18} strokeWidth={2.5} />
                        </div>

                        <div>
                            <h2 className="font-['Barlow_Condensed'] uppercase font-black text-2xl text-[#131313] tracking-tight">
                                {title}
                            </h2>
                            <p className="font-['Instrument_Serif'] italic text-xs text-[#525252]">
                                Please confirm this action
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        className="w-8 h-8 flex items-center justify-center border-2 border-[#131313] bg-white text-[#131313] hover:bg-[#FF70C6] disabled:opacity-50 transition-colors"
                    >
                        <X size={16} strokeWidth={2.5} />
                    </button>
                </div>

                {/* MESSAGE */}
                <div className="px-6 py-5">
                    <p className="font-['Instrument_Serif'] italic text-base text-[#131313] leading-6">
                        {message}
                    </p>
                </div>

                {/* FOOTER */}
                <div className="flex justify-end gap-3 px-6 py-4 bg-[#EFEFEF] border-t-2 border-[#131313]">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        className="px-4 py-2 rounded-none border-2 border-[#131313] bg-white text-xs font-['Barlow_Condensed'] font-bold uppercase tracking-wider text-[#131313] hover:bg-[#EFEFEF] disabled:opacity-50 transition"
                    >
                        {cancelText}
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        className={`min-w-[100px] px-4 py-2 rounded-none border-2 border-[#131313] text-xs font-['Barlow_Condensed'] font-bold uppercase tracking-wider text-white shadow-[2px_2px_0px_#131313] transition disabled:opacity-50 ${
                            danger
                                ? "bg-[#FF5900] hover:bg-black"
                                : "bg-[#131313] hover:bg-[#0A3BFF]"
                        }`}
                    >
                        {loading ? (
                            <span className="flex items-center justify-center gap-2">
                                <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white animate-spin" />
                                PROCESSING...
                            </span>
                        ) : (
                            confirmText
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}