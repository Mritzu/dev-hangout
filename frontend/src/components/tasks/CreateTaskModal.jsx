
import { useEffect, useRef, useState } from "react";
import {
    X,
    Paperclip,
    FileText,
    Image as ImageIcon,
    File,
    UploadCloud,
    CalendarDays,
    Flag,
    UserRound,
    FolderKanban,
    AlignLeft,
    CheckCircle2,
    AlertCircle,
    Trash2,
} from "lucide-react";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_FILES = 5;

const PRIORITIES = ["Low", "Medium", "High", "Urgent"];
const STATUSES = ["Todo", "In Progress", "Review", "Completed"];

const inputClass =
    "mt-1.5 w-full rounded-none border-2 border-[#131313] bg-[#EFEFEF] px-3.5 py-2.5 text-sm text-[#131313] outline-none transition placeholder:text-[#525252]/60 focus:bg-white focus:border-[#0A3BFF]";

const labelClass =
    "flex items-center gap-2 font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252]";

const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getFileIcon = (file) => {
    if (file.type?.startsWith("image/")) return ImageIcon;
    if (
        file.type?.includes("pdf") ||
        file.type?.includes("text") ||
        file.type?.includes("document")
    ) {
        return FileText;
    }
    return File;
};

export default function CreateTaskModal({
    open,
    onClose,
    onCreate,
    projects = [],
    members = [],
    initialProjectId = "",
    loading = false,
}) {
    const fileInputRef = useRef(null);

    const [form, setForm] = useState({
        projectId: initialProjectId ? String(initialProjectId) : "",
        title: "",
        description: "",
        priority: "Medium",
        status: "Todo",
        assignedTo: "",
        dueDate: "",
    });

    const [attachments, setAttachments] = useState([]);
    const [errors, setErrors] = useState({});
    const [dragging, setDragging] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!open) return;

        setForm({
            projectId: initialProjectId
                ? String(initialProjectId)
                : "",
            title: "",
            description: "",
            priority: "Medium",
            status: "Todo",
            assignedTo: "",
            dueDate: "",
        });

        setAttachments([]);
        setErrors({});
        setDragging(false);
        setSubmitting(false);
    }, [open, initialProjectId]);

    useEffect(() => {
        if (!open) return;

        const handleKeyDown = (event) => {
            if (event.key === "Escape" && !submitting) {
                onClose?.();
            }
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open, onClose, submitting]);

    if (!open) return null;

    const updateField = (field, value) => {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));

        setErrors((previous) => ({
            ...previous,
            [field]: "",
            form: "",
        }));
    };

    const addFiles = (fileList) => {
        const incomingFiles = Array.from(fileList || []);

        if (!incomingFiles.length) return;

        const nextFiles = [...attachments];
        const fileErrors = [];

        incomingFiles.forEach((file) => {
            if (file.size > MAX_FILE_SIZE) {
                fileErrors.push(
                    `${file.name} exceeds the 10 MB limit.`
                );
                return;
            }

            const duplicate = nextFiles.some(
                (item) =>
                    item.name === file.name &&
                    item.size === file.size &&
                    item.lastModified === file.lastModified
            );

            if (duplicate) return;

            if (nextFiles.length >= MAX_FILES) {
                fileErrors.push(
                    `You can attach up to ${MAX_FILES} files.`
                );
                return;
            }

            nextFiles.push(file);
        });

        setAttachments(nextFiles);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }

        setErrors((previous) => ({
            ...previous,
            attachments: fileErrors.join(" "),
        }));
    };

    const removeFile = (indexToRemove) => {
        setAttachments((previous) =>
            previous.filter((_, index) => index !== indexToRemove)
        );

        setErrors((previous) => ({
            ...previous,
            attachments: "",
        }));
    };

    const validate = () => {
        const nextErrors = {};

        if (!form.projectId) {
            nextErrors.projectId = "Please select a project.";
        }

        if (!form.title.trim()) {
            nextErrors.title = "Task title is required.";
        } else if (form.title.trim().length < 3) {
            nextErrors.title =
                "Task title must be at least 3 characters.";
        }

        if (form.dueDate) {
            const selectedDate = new Date(
                `${form.dueDate}T00:00:00`
            );

            if (Number.isNaN(selectedDate.getTime())) {
                nextErrors.dueDate = "Please enter a valid date.";
            }
        }

        setErrors(nextErrors);

        return Object.keys(nextErrors).length === 0;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (submitting || loading) return;
        if (!validate()) return;

        try {
            setSubmitting(true);

            await onCreate?.({
                projectId: Number(form.projectId),
                title: form.title.trim(),
                description: form.description.trim(),
                priority: form.priority,
                status: form.status,
                assignedTo: form.assignedTo
                    ? Number(form.assignedTo)
                    : null,
                dueDate: form.dueDate || null,
                attachments,
            });
        } catch (error) {
            // Parent handler should show its own API error toast.
            console.error("CREATE TASK MODAL ERROR:", error);
        } finally {
            setSubmitting(false);
        }
    };

    const selectedProject = projects.find(
        (project) => String(project.id) === form.projectId
    );

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-3 sm:p-5"
            onMouseDown={(event) => {
                if (
                    event.target === event.currentTarget &&
                    !submitting
                ) {
                    onClose?.();
                }
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-task-title"
                className="flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-none border-2 border-[#131313] bg-white shadow-[6px_6px_0px_#131313]"
            >
                {/* Header */}
                <header className="flex items-center justify-between gap-4 border-b-2 border-[#131313] px-6 py-4">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-[#131313] bg-[#0A3BFF] text-white shadow-[2px_2px_0px_#131313]">
                            <CheckCircle2 size={20} strokeWidth={2.5} />
                        </div>

                        <div>
                            <h2
                                id="create-task-title"
                                className="font-['Barlow_Condensed'] uppercase font-black text-2xl text-[#131313] tracking-tight leading-none"
                            >
                                CREATE TASK
                            </h2>

                            <p className="mt-1 font-['Instrument_Serif'] italic text-xs text-[#525252]">
                                Add task details, assign team members, and attach specs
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
                </header>

                {/* Form */}
                <form
                    onSubmit={handleSubmit}
                    className="min-h-0 flex-1 overflow-y-auto"
                >
                    <div className="space-y-5 px-5 py-5 sm:px-7 sm:py-6">
                        {/* Project */}
                        <div>
                            <label
                                htmlFor="task-project"
                                className={labelClass}
                            >
                                <FolderKanban
                                    size={16}
                                    className="text-indigo-500"
                                />
                                Project <span className="text-red-500">*</span>
                            </label>

                            <select
                                id="task-project"
                                value={form.projectId}
                                onChange={(event) =>
                                    updateField(
                                        "projectId",
                                        event.target.value
                                    )
                                }
                                className={inputClass}
                                aria-invalid={Boolean(errors.projectId)}
                                required
                            >
                                <option value="">Select project</option>

                                {projects.map((project) => (
                                    <option
                                        key={project.id}
                                        value={project.id}
                                    >
                                        {project.name}
                                    </option>
                                ))}
                            </select>

                            {projects.length === 0 && (
                                <p className="mt-2 text-xs text-amber-600">
                                    No projects provided. Connect your project list to this modal.
                                </p>
                            )}

                            {errors.projectId && (
                                <p className="mt-1.5 text-xs text-red-600">
                                    {errors.projectId}
                                </p>
                            )}

                            {selectedProject?.name && (
                                <p className="mt-2 text-xs text-slate-500">
                                    Task will be created in{" "}
                                    <span className="font-semibold text-indigo-700">
                                        {selectedProject.name}
                                    </span>
                                </p>
                            )}
                        </div>

                        {/* Title */}
                        <div>
                            <label
                                htmlFor="task-title"
                                className={labelClass}
                            >
                                Task title{" "}
                                <span className="text-red-500">*</span>
                            </label>

                            <input
                                id="task-title"
                                type="text"
                                value={form.title}
                                onChange={(event) =>
                                    updateField("title", event.target.value)
                                }
                                placeholder="e.g. Build login page"
                                maxLength={120}
                                className={inputClass}
                                aria-invalid={Boolean(errors.title)}
                                required
                            />

                            <div className="mt-1.5 flex items-center justify-between gap-3">
                                {errors.title ? (
                                    <p className="text-xs text-red-600">
                                        {errors.title}
                                    </p>
                                ) : (
                                    <p className="text-xs text-slate-400">
                                        Keep it short and descriptive.
                                    </p>
                                )}

                                <span className="shrink-0 text-xs text-slate-400">
                                    {form.title.length}/120
                                </span>
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <label
                                htmlFor="task-description"
                                className={labelClass}
                            >
                                <AlignLeft
                                    size={16}
                                    className="text-indigo-500"
                                />
                                Description
                                <span className="font-normal text-slate-400">
                                    (optional)
                                </span>
                            </label>

                            <textarea
                                id="task-description"
                                value={form.description}
                                onChange={(event) =>
                                    updateField(
                                        "description",
                                        event.target.value
                                    )
                                }
                                placeholder="Describe the task, requirements or expected outcome..."
                                rows={4}
                                maxLength={2000}
                                className={`${inputClass} min-h-24 resize-y`}
                            />

                            <p className="mt-1 text-right text-xs text-slate-400">
                                {form.description.length}/2000
                            </p>
                        </div>

                        {/* Priority and status */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="task-priority"
                                    className={labelClass}
                                >
                                    <Flag
                                        size={16}
                                        className="text-indigo-500"
                                    />
                                    Priority
                                </label>

                                <select
                                    id="task-priority"
                                    value={form.priority}
                                    onChange={(event) =>
                                        updateField(
                                            "priority",
                                            event.target.value
                                        )
                                    }
                                    className={inputClass}
                                >
                                    {PRIORITIES.map((priority) => (
                                        <option
                                            key={priority}
                                            value={priority}
                                        >
                                            {priority}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label
                                    htmlFor="task-status"
                                    className={labelClass}
                                >
                                    <CheckCircle2
                                        size={16}
                                        className="text-indigo-500"
                                    />
                                    Status
                                </label>

                                <select
                                    id="task-status"
                                    value={form.status}
                                    onChange={(event) =>
                                        updateField(
                                            "status",
                                            event.target.value
                                        )
                                    }
                                    className={inputClass}
                                >
                                    {STATUSES.map((status) => (
                                        <option
                                            key={status}
                                            value={status}
                                        >
                                            {status}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Assignee */}
                        <div>
                            <label
                                htmlFor="task-assignee"
                                className={labelClass}
                            >
                                <UserRound
                                    size={16}
                                    className="text-indigo-500"
                                />
                                Assign to
                                <span className="font-normal text-slate-400">
                                    (optional)
                                </span>
                            </label>

                            <select
                                id="task-assignee"
                                value={form.assignedTo}
                                onChange={(event) =>
                                    updateField(
                                        "assignedTo",
                                        event.target.value
                                    )
                                }
                                className={inputClass}
                            >
                                <option value="">Unassigned</option>

                                {members.map((member) => {
                                    const memberId =
                                        member.id ?? member.user_id;

                                    const memberName =
                                        member.name ??
                                        member.fullName ??
                                        member.full_name ??
                                        member.username ??
                                        member.email ??
                                        `Member ${memberId}`;

                                    return (
                                        <option
                                            key={memberId}
                                            value={memberId}
                                        >
                                            {memberName}
                                        </option>
                                    );
                                })}
                            </select>
                        </div>

                        {/* Due date */}
                        <div>
                            <label
                                htmlFor="task-due-date"
                                className={labelClass}
                            >
                                <CalendarDays
                                    size={16}
                                    className="text-indigo-500"
                                />
                                Due date
                                <span className="font-normal text-slate-400">
                                    (optional)
                                </span>
                            </label>

                            <input
                                id="task-due-date"
                                type="date"
                                value={form.dueDate}
                                onChange={(event) =>
                                    updateField(
                                        "dueDate",
                                        event.target.value
                                    )
                                }
                                className={inputClass}
                                aria-invalid={Boolean(errors.dueDate)}
                            />

                            {errors.dueDate && (
                                <p className="mt-1.5 text-xs text-red-600">
                                    {errors.dueDate}
                                </p>
                            )}
                        </div>

                        {/* Attachments */}
                        <div>
                            <div className="mb-2 flex items-center justify-between gap-3">
                                <label className={labelClass}>
                                    <Paperclip
                                        size={16}
                                        className="text-indigo-500"
                                    />
                                    Attachments
                                    <span className="font-normal text-slate-400">
                                        (optional)
                                    </span>
                                </label>

                                <span className="text-xs text-slate-500">
                                    {attachments.length}/{MAX_FILES} files
                                </span>
                            </div>

                            <input
                                ref={fileInputRef}
                                type="file"
                                multiple
                                className="hidden"
                                onChange={(event) =>
                                    addFiles(event.target.files)
                                }
                            />

                            <button
                                type="button"
                                disabled={attachments.length >= MAX_FILES}
                                onClick={() =>
                                    fileInputRef.current?.click()
                                }
                                onDragOver={(event) => {
                                    event.preventDefault();
                                    setDragging(true);
                                }}
                                onDragLeave={() => setDragging(false)}
                                onDrop={(event) => {
                                    event.preventDefault();
                                    setDragging(false);
                                    addFiles(event.dataTransfer.files);
                                }}
                                className={`flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition ${
                                    dragging
                                        ? "border-indigo-500 bg-indigo-50"
                                        : "border-slate-200 bg-slate-50 hover:border-indigo-300 hover:bg-indigo-50/50"
                                } disabled:cursor-not-allowed disabled:opacity-50`}
                            >
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200">
                                    <UploadCloud size={22} />
                                </div>

                                <p className="mt-3 text-sm font-semibold text-slate-700">
                                    Click to upload or drag files here
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                    Maximum 10 MB per file · Up to 5 files
                                </p>

                                <p className="mt-1 text-xs text-slate-400">
                                    Documents, images, PDFs and other files
                                </p>
                            </button>

                            {errors.attachments && (
                                <p className="mt-2 flex items-start gap-1.5 text-xs text-red-600">
                                    <AlertCircle
                                        size={14}
                                        className="mt-0.5 shrink-0"
                                    />
                                    {errors.attachments}
                                </p>
                            )}

                            {attachments.length > 0 && (
                                <div className="mt-3 space-y-2">
                                    {attachments.map((file, index) => {
                                        const FileTypeIcon = getFileIcon(file);

                                        return (
                                            <div
                                                key={`${file.name}-${file.size}-${file.lastModified}`}
                                                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3"
                                            >
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                                                    <FileTypeIcon size={19} />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-medium text-slate-800">
                                                        {file.name}
                                                    </p>

                                                    <p className="mt-0.5 text-xs text-slate-500">
                                                        {formatFileSize(file.size)}
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeFile(index)
                                                    }
                                                    aria-label={`Remove ${file.name}`}
                                                    className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                                                >
                                                    <Trash2 size={17} />
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Footer */}
                    <footer className="sticky bottom-0 flex flex-col-reverse gap-3 border-t-2 border-[#131313] bg-[#EFEFEF] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="hidden font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252] sm:block">
                            * REQUIRED FIELDS
                        </p>

                        <div className="flex items-center justify-end gap-3">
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
                                disabled={submitting || loading}
                                className="ef-split-btn ef-split-btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <span className="ef-label text-xs">
                                    {submitting || loading ? "CREATING..." : "CREATE TASK"}
                                </span>
                                <span className="ef-icon">
                                    →
                                </span>
                            </button>
                        </div>
                    </footer>
                </form>
            </section>
        </div>
    );
}
