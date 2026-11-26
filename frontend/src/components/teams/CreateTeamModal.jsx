
import { useEffect, useState } from "react";
import { X, Users } from "lucide-react";

export default function CreateTeamModal({ open, onClose, onCreate }) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!open) {
            setName("");
            setDescription("");
            setSubmitting(false);
        }
    }, [open]);

    useEffect(() => {
        if (!open) return;

        const handleEscape = (event) => {
            if (event.key === "Escape" && !submitting) {
                onClose();
            }
        };

        window.addEventListener("keydown", handleEscape);

        return () => {
            window.removeEventListener("keydown", handleEscape);
        };
    }, [open, onClose, submitting]);

    if (!open) return null;

    const handleSubmit = async (event) => {
        event.preventDefault();

        const trimmedName = name.trim();

        if (!trimmedName) return;

        try {
            setSubmitting(true);

            await onCreate({
                name: trimmedName,
                description: description.trim(),
            });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !submitting) {
                    onClose();
                }
            }}
        >
            <div className="w-full max-w-[460px] overflow-hidden rounded-none border-2 border-[#131313] bg-white shadow-[6px_6px_0px_#131313]">
                <div className="p-6">
                    {/* Header */}
                    <div className="mb-4 flex items-start justify-between border-b-2 border-[#131313] pb-4">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center border-2 border-[#131313] bg-[#0A3BFF] text-white shadow-[2px_2px_0px_#131313]">
                                <Users size={20} strokeWidth={2.5} />
                            </div>

                            <div>
                                <h2 className="font-['Barlow_Condensed'] uppercase font-black text-2xl text-[#131313] tracking-tight">
                                    CREATE WORKSPACE
                                </h2>
                                <p className="font-['Instrument_Serif'] italic text-xs text-[#525252]">
                                    Group projects and members together
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={submitting}
                            aria-label="Close modal"
                            className="flex h-8 w-8 items-center justify-center border-2 border-[#131313] bg-white text-[#131313] hover:bg-[#FF70C6] transition-colors disabled:opacity-50"
                        >
                            <X size={16} strokeWidth={2.5} />
                        </button>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="mt-4">
                        <div>
                            <label
                                htmlFor="workspace-name"
                                className="mb-1.5 block font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252]"
                            >
                                WORKSPACE NAME
                            </label>

                            <input
                                id="workspace-name"
                                type="text"
                                value={name}
                                onChange={(event) =>
                                    setName(event.target.value)
                                }
                                placeholder="e.g. Core Engineering"
                                required
                                autoFocus
                                maxLength={100}
                                disabled={submitting}
                                className="w-full rounded-none border-2 border-[#131313] bg-[#EFEFEF] px-3.5 py-2.5 text-sm text-[#131313] outline-none transition placeholder:text-[#525252]/60 focus:bg-white focus:border-[#0A3BFF] disabled:opacity-50"
                            />
                        </div>

                        <div className="mt-4">
                            <label
                                htmlFor="workspace-description"
                                className="mb-1.5 block font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252]"
                            >
                                DESCRIPTION{" "}
                                <span className="normal-case tracking-normal font-['Instrument_Serif'] italic text-xs text-[#525252]">
                                    (optional)
                                </span>
                            </label>

                            <textarea
                                id="workspace-description"
                                value={description}
                                onChange={(event) =>
                                    setDescription(event.target.value)
                                }
                                placeholder="Describe your workspace mission or scope..."
                                rows={3}
                                maxLength={500}
                                disabled={submitting}
                                className="w-full resize-y rounded-none border-2 border-[#131313] bg-[#EFEFEF] px-3.5 py-2.5 text-sm leading-5 text-[#131313] outline-none transition placeholder:text-[#525252]/60 focus:bg-white focus:border-[#0A3BFF] disabled:opacity-50"
                            />
                        </div>

                        {/* Actions */}
                        <div className="mt-6 flex justify-end gap-3 border-t-2 border-[#131313]/10 pt-4">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={submitting}
                                className="rounded-none border-2 border-[#131313] bg-white px-4 py-2 text-xs font-['Barlow_Condensed'] font-bold uppercase tracking-wider text-[#131313] transition hover:bg-[#EFEFEF] disabled:opacity-50"
                            >
                                CANCEL
                            </button>

                            <button
                                type="submit"
                                disabled={submitting || !name.trim()}
                                className="ef-split-btn ef-split-btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <span className="ef-label text-xs">
                                    {submitting ? "CREATING..." : "CREATE WORKSPACE"}
                                </span>
                                <span className="ef-icon">
                                    →
                                </span>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
