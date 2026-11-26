
import { useEffect, useState } from "react";
import {
    X,
    Save,
    AlignLeft,
    Flag,
    CalendarDays,
    CheckCircle2,
    UserRound,
    LoaderCircle,
} from "lucide-react";
import { getTeamMembers } from "../../api/team";

const normalizeStatusForUI = (status) => {
    if (status && typeof status === "object") {
        status =
            status.name ??
            status.label ??
            status.status ??
            status.value ??
            "Todo";
    }

    const value = String(status || "Todo")
        .trim()
        .toLowerCase()
        .replace(/[-_]/g, " ")
        .replace(/\s+/g, " ");

    if (["todo", "to do", "pending"].includes(value)) return "Todo";
    if (["in progress", "progress"].includes(value)) return "In Progress";
    if (["review", "in review"].includes(value)) return "Review";
    if (["completed", "complete", "done"].includes(value)) return "Completed";
    if (["cancelled", "canceled"].includes(value)) return "Cancelled";

    return "Todo";
};

const getTaskStatus = (task) =>
    normalizeStatusForUI(
        task?.status ??
        task?.statusName ??
        task?.status_name ??
        task?.taskStatus ??
        task?.task_status ??
        task?.currentStatus ??
        task?.current_status ??
        task?.statusLabel ??
        task?.status_label ??
        task?.statusValue ??
        task?.status_value
    );

const getDueDate = (task) => {
    const date = task?.dueDate ?? task?.due_date ?? "";
    if (!date) return "";
    return String(date).split("T")[0];
};

const getAssignedUserId = (task) => {
    const assigned =
        task?.assigned_to ??
        task?.assignedTo ??
        task?.assigned_user_id ??
        task?.assignedUserId ??
        "";

    if (assigned && typeof assigned === "object") {
        return assigned.id ?? assigned.user_id ?? "";
    }

    return assigned;
};

const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-70";

const labelClass =
    "block text-sm font-semibold text-slate-700";

export default function EditTaskModal({
    task,
    open,
    onClose,
    onSave,
    teamId,
}) {
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        priority: "Medium",
        dueDate: "",
        status: "Todo",
        assignedTo: "",
    });

    const [teamMembers, setTeamMembers] = useState([]);
    const [loadingMembers, setLoadingMembers] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!open || !teamId) return;

        let active = true;

        const loadMembers = async () => {
            try {
                setLoadingMembers(true);

                const response = await getTeamMembers(teamId);
                const result =
                    response?.members ??
                    response?.data?.members ??
                    response?.data ??
                    response;

                if (active) {
                    setTeamMembers(Array.isArray(result) ? result : []);
                }
            } catch (err) {
                console.error("LOAD TEAM MEMBERS ERROR:", err);
                if (active) setTeamMembers([]);
            } finally {
                if (active) setLoadingMembers(false);
            }
        };

        loadMembers();

        return () => {
            active = false;
        };
    }, [open, teamId]);

    useEffect(() => {
        if (!open || !task) return;

        setFormData({
            title: task.title ?? task.name ?? "",
            description: task.description ?? "",
            priority: task.priority ?? "Medium",
            dueDate: getDueDate(task),
            status: getTaskStatus(task),
            assignedTo: String(getAssignedUserId(task) ?? ""),
        });

        setSaving(false);
        setError("");
    }, [task, open]);

    useEffect(() => {
        if (!open) return;

        const handleEscape = (event) => {
            if (event.key === "Escape" && !saving) onClose?.();
        };

        document.addEventListener("keydown", handleEscape);
        return () => document.removeEventListener("keydown", handleEscape);
    }, [open, saving, onClose]);

    if (!open || !task) return null;

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (saving) return;

        if (!formData.title.trim()) {
            setError("Task title is required.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            await onSave({
                title: formData.title.trim(),
                description: formData.description.trim(),
                priority: formData.priority,
                dueDate: formData.dueDate || null,
                status: formData.status,
                assignedTo: formData.assignedTo || null,
            });
        } catch (err) {
            console.error("UPDATE TASK ERROR:", err);
            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Could not update the task. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const selectedMember = teamMembers.find(
        (member) =>
            String(member.id ?? member.user_id) ===
            String(formData.assignedTo)
    );

    const currentAssigneeName =
        selectedMember?.name ??
        task.assigned_to_name ??
        task.assignedToName ??
        task.assigned_to?.name ??
        "Selected member";

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:p-5"
            onMouseDown={(event) => {
                if (
                    event.target === event.currentTarget &&
                    !saving
                ) {
                    onClose?.();
                }
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="edit-task-heading"
                className="flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            >
                {/* Header */}
                <header className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-7">
                    <div className="flex items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                            <AlignLeft size={22} />
                        </div>

                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-indigo-600">
                                Edit Task
                            </p>

                            <h2
                                id="edit-task-heading"
                                className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
                            >
                                Update task
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Make changes to this task.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close edit task dialog"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                    >
                        <X size={21} />
                    </button>
                </header>

                {/* Form */}
                <form
                    onSubmit={handleSubmit}
                    className="min-h-0 flex-1 overflow-y-auto"
                >
                    <div className="space-y-5 px-5 py-5 sm:px-7 sm:py-6">
                        {/* Task title */}
                        <div>
                            <label htmlFor="edit-task-title" className={labelClass}>
                                Task Title <span className="text-red-500">*</span>
                            </label>

                            <div className="relative">
                                <AlignLeft
                                    size={17}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    id="edit-task-title"
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    disabled={saving}
                                    maxLength={120}
                                    required
                                    placeholder="Enter task title"
                                    className={`${inputClass} pl-10`}
                                />
                            </div>

                            <p className="mt-1 text-right text-xs text-slate-400">
                                {formData.title.length}/120
                            </p>
                        </div>

                        {/* Description */}
                        <div>
                            <label htmlFor="edit-task-description" className={labelClass}>
                                Description{" "}
                                <span className="font-normal text-slate-400">
                                    Optional
                                </span>
                            </label>

                            <textarea
                                id="edit-task-description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                disabled={saving}
                                rows={4}
                                maxLength={2000}
                                placeholder="Describe what needs to be done..."
                                className={`${inputClass} min-h-28 resize-y`}
                            />

                            <p className="mt-1 text-right text-xs text-slate-400">
                                {formData.description.length}/2000
                            </p>
                        </div>

                        {/* Priority and status */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label htmlFor="edit-task-priority" className={labelClass}>
                                    <span className="inline-flex items-center gap-2">
                                        <Flag size={16} className="text-indigo-500" />
                                        Priority
                                    </span>
                                </label>

                                <select
                                    id="edit-task-priority"
                                    name="priority"
                                    value={formData.priority}
                                    onChange={handleChange}
                                    disabled={saving}
                                    className={inputClass}
                                >
                                    {["Low", "Medium", "High", "Urgent"].map(
                                        (priority) => (
                                            <option key={priority} value={priority}>
                                                {priority}
                                            </option>
                                        )
                                    )}
                                </select>
                            </div>

                            <div>
                                <label htmlFor="edit-task-status" className={labelClass}>
                                    <span className="inline-flex items-center gap-2">
                                        <CheckCircle2 size={16} className="text-indigo-500" />
                                        Status
                                    </span>
                                </label>

                                <select
                                    id="edit-task-status"
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                    disabled={saving}
                                    className={inputClass}
                                >
                                    {["Todo", "In Progress", "Review", "Completed"].map(
                                        (status) => (
                                            <option key={status} value={status}>
                                                {status}
                                            </option>
                                        )
                                    )}
                                </select>
                            </div>
                        </div>

                        {/* Assignee */}
                        <div>
                            <label htmlFor="edit-task-assignee" className={labelClass}>
                                <span className="inline-flex items-center gap-2">
                                    <UserRound size={16} className="text-indigo-500" />
                                    Assigned To
                                    <span className="font-normal text-slate-400">
                                        Optional
                                    </span>
                                </span>
                            </label>

                            <select
                                id="edit-task-assignee"
                                name="assignedTo"
                                value={formData.assignedTo}
                                onChange={handleChange}
                                disabled={saving || loadingMembers}
                                className={inputClass}
                            >
                                <option value="">Unassigned</option>

                                {teamMembers.map((member) => {
                                    const memberId = member.id ?? member.user_id;
                                    const memberName =
                                        member.name ??
                                        member.fullName ??
                                        member.full_name ??
                                        member.username ??
                                        member.email ??
                                        `Member ${memberId}`;

                                    return (
                                        <option key={memberId} value={memberId}>
                                            {memberName}
                                            {member.email && member.name
                                                ? ` (${member.email})`
                                                : ""}
                                        </option>
                                    );
                                })}
                            </select>

                            {loadingMembers && (
                                <p className="mt-2 text-xs text-slate-500">
                                    Loading team members...
                                </p>
                            )}

                            {!loadingMembers && teamMembers.length === 0 && (
                                <p className="mt-2 text-xs text-slate-500">
                                    No team members found.
                                </p>
                            )}
                        </div>

                        {/* Due date */}
                        <div>
                            <label htmlFor="edit-task-due-date" className={labelClass}>
                                <span className="inline-flex items-center gap-2">
                                    <CalendarDays size={16} className="text-indigo-500" />
                                    Due Date
                                    <span className="font-normal text-slate-400">
                                        Optional
                                    </span>
                                </span>
                            </label>

                            <input
                                id="edit-task-due-date"
                                type="date"
                                name="dueDate"
                                value={formData.dueDate}
                                onChange={handleChange}
                                disabled={saving}
                                className={inputClass}
                            />
                        </div>

                        {/* Assignment information */}
                        {formData.assignedTo && (
                            <div className="flex items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-indigo-600 ring-1 ring-indigo-100">
                                    <UserRound size={18} />
                                </div>

                                <div className="min-w-0">
                                    <p className="text-xs font-medium text-indigo-600">
                                        Assigned member
                                    </p>
                                    <p className="truncate text-sm font-semibold text-indigo-900">
                                        {currentAssigneeName}
                                    </p>
                                </div>
                            </div>
                        )}

                        {error && (
                            <div
                                role="alert"
                                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                            >
                                {error}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <footer className="sticky bottom-0 flex shrink-0 flex-col-reverse gap-3 border-t border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                        <p className="hidden text-xs text-slate-400 sm:block">
                            <span className="text-red-500">*</span> Required field
                        </p>

                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={saving}
                                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={saving || !formData.title.trim()}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {saving ? (
                                    <>
                                        <LoaderCircle size={17} className="animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Save size={17} />
                                        Save Changes
                                    </>
                                )}
                            </button>
                        </div>
                    </footer>
                </form>
            </section>
        </div>
    );
}
