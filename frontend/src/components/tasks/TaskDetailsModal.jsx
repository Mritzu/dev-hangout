
import { useEffect, useState } from "react";
import { X, ClipboardList } from "lucide-react";

const initialForm = {
  project_id: "",
  title: "",
  description: "",
  priority: "Medium",
  assigned_to: "",
  due_date: "",
  status: "Todo",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#4338CA] focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500";

const labelClass =
  "mb-2 block text-sm font-medium text-slate-700";

export default function TaskModal({
  open,
  onClose,
  onSubmit,
  task,
  projects = [],
  members = [],
  loading = false,
}) {
  const isEditing = Boolean(task);

  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    if (task) {
      setForm({
        project_id: task.project_id || "",
        title: task.title || "",
        description: task.description || "",
        priority: task.priority || "Medium",
        assigned_to: task.assigned_to || "",
        due_date: task.due_date
          ? String(task.due_date).slice(0, 10)
          : "",
        status: task.status || "Todo",
      });
    } else {
      setForm(initialForm);
    }
  }, [task, open]);

  if (!open) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.title.trim()) return;
    if (!isEditing && !form.project_id) return;

    await onSubmit({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      project_id: Number(form.project_id),
      assigned_to: form.assigned_to
        ? Number(form.assigned_to)
        : null,
      due_date: form.due_date || null,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/40 p-3 backdrop-blur-[3px] sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        className="my-auto flex max-h-[94dvh] w-full max-w-[560px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50">
              <ClipboardList
                size={22}
                className="text-[#4338CA]"
              />
            </div>

            <div className="min-w-0">
              <h2
                id="task-modal-title"
                className="text-lg font-bold tracking-tight text-slate-900"
              >
                {isEditing ? "Edit Task" : "Create Task"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {isEditing
                  ? "Update your task details."
                  : "Create and organize a task for your project."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close modal"
            className="ml-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="min-h-0 space-y-5 overflow-y-auto px-5 py-5 sm:px-6 sm:py-6"
        >
          {/* Project */}
          <div>
            <label
              htmlFor="task-project"
              className={labelClass}
            >
              Project <span className="text-red-500">*</span>
            </label>

            <select
              id="task-project"
              name="project_id"
              value={form.project_id}
              onChange={handleChange}
              disabled={isEditing || loading}
              required
              className={inputClass}
            >
              <option value="">Select project</option>

              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          {/* Task title */}
          <div>
            <label
              htmlFor="task-title"
              className={labelClass}
            >
              Task title <span className="text-red-500">*</span>
            </label>

            <input
              id="task-title"
              name="title"
              type="text"
              value={form.title}
              onChange={handleChange}
              disabled={loading}
              required
              maxLength={200}
              placeholder="e.g. Build login page"
              className={inputClass}
            />
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="task-description"
              className={labelClass}
            >
              Description
            </label>

            <textarea
              id="task-description"
              name="description"
              value={form.description}
              onChange={handleChange}
              disabled={loading}
              rows={3}
              placeholder="Describe the task and what needs to be done..."
              className={`${inputClass} min-h-[90px] resize-y`}
            />
          </div>

          {/* Priority and status */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-priority"
                className={labelClass}
              >
                Priority
              </label>

              <select
                id="task-priority"
                name="priority"
                value={form.priority}
                onChange={handleChange}
                disabled={loading}
                className={inputClass}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="task-status"
                className={labelClass}
              >
                Status
              </label>

              <select
                id="task-status"
                name="status"
                value={form.status}
                onChange={handleChange}
                disabled={loading}
                className={inputClass}
              >
                <option value="Todo">Todo</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Assignee */}
          <div>
            <label
              htmlFor="task-assignee"
              className={labelClass}
            >
              Assign to
            </label>

            <select
              id="task-assignee"
              name="assigned_to"
              value={form.assigned_to}
              onChange={handleChange}
              disabled={loading}
              className={inputClass}
            >
              <option value="">Unassigned</option>

              {members.map((member) => {
                const memberId = member.id ?? member.user_id;

                return (
                  <option key={memberId} value={memberId}>
                    {member.name ||
                      member.email ||
                      `User ${memberId}`}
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
              Due date
            </label>

            <input
              id="task-due-date"
              type="date"
              name="due_date"
              value={form.due_date}
              onChange={handleChange}
              disabled={loading}
              className={inputClass}
            />
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                loading ||
                !form.title.trim() ||
                (!isEditing && !form.project_id)
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#4338CA] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3730A3] focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              )}

              {loading
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
