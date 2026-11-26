
import { X, UserPlus, UserRound } from "lucide-react";
import { useEffect, useState } from "react";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#4338CA] focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-50";

export default function AddTeamMemberModal({
  open,
  onClose,
  onAdd,
  loading = false,
}) {
  const [userId, setUserId] = useState("");

  useEffect(() => {
    if (!open) {
      setUserId("");
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedId = userId.trim();

    if (!trimmedId || Number(trimmedId) <= 0 || loading) {
      return;
    }

    await onAdd(trimmedId);
  };

  const handleClose = () => {
    if (loading) return;

    setUserId("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/40 px-4 py-6 backdrop-blur-[3px]">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close modal"
        onClick={handleClose}
        disabled={loading}
        className="absolute inset-0 h-full w-full cursor-default disabled:cursor-not-allowed"
      />

      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-team-member-title"
        className="relative my-auto w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50">
              <UserPlus
                size={21}
                className="text-[#4338CA]"
              />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4338CA]">
                Team
              </p>

              <h2
                id="add-team-member-title"
                className="mt-0.5 text-xl font-bold tracking-tight text-slate-900"
              >
                Add Member
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            aria-label="Close modal"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 p-5 sm:p-6"
        >
          <div>
            <label
              htmlFor="team-member-user-id"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              User ID
            </label>

            <div className="relative">
              <UserRound
                size={18}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="team-member-user-id"
                type="number"
                min="1"
                step="1"
                value={userId}
                onChange={(event) =>
                  setUserId(event.target.value)
                }
                disabled={loading}
                placeholder="Enter user ID"
                className={inputClass}
                autoFocus
                required
              />
            </div>

            <p className="mt-2 text-xs leading-5 text-slate-500">
              Enter the ID of the registered user you want to
              add to this workspace.
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                loading ||
                !userId.trim() ||
                !Number.isInteger(Number(userId)) ||
                Number(userId) <= 0
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#4338CA] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3730A3] focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              ) : (
                <UserPlus size={17} />
              )}

              {loading ? "Adding..." : "Add Member"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
