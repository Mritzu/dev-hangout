import { useEffect, useState } from "react";
import { X, FolderKanban, Link as LinkIcon } from "lucide-react";

export default function EditProjectModal({
  open,
  project,
  onClose,
  onUpdate,
  loading = false,
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [githubUrl, setGithubUrl] = useState("");

  useEffect(() => {
    if (open && project) {
      setName(project.name || "");
      setDescription(project.description || "");
      setGithubUrl(
        project.github_repository ||
          project.githubRepository ||
          project.github_url ||
          ""
      );
    }
  }, [open, project]);

  if (!open) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!name.trim() || loading) return;

    if (githubUrl.trim()) {
      try {
        const url = new URL(githubUrl.trim());
        const validPath = /^\/[^/]+\/[^/]+\/?$/.test(url.pathname);

        if (
          url.protocol !== "https:" ||
          url.hostname !== "github.com" ||
          !validPath ||
          url.search ||
          url.hash
        ) {
          alert("Please enter a valid GitHub repository URL.");
          return;
        }
      } catch {
        alert("Please enter a valid GitHub repository URL.");
        return;
      }
    }

    await onUpdate({
      name: name.trim(),
      description: description.trim(),
      githubUrl: githubUrl.trim(),
    });
  };

  const handleClose = () => {
    if (!loading) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 px-4 py-5 backdrop-blur-[3px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-[500px] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-100">
              <FolderKanban size={22} className="text-indigo-600" />
            </div>

            <div>
              <h2 className="text-xl font-bold leading-6 tracking-tight text-slate-900">
                Edit Project
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Update your project details.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
          >
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-6">
          <div>
            <label
              htmlFor="edit-project-name"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Project Name
            </label>

            <input
              id="edit-project-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Website Redesign"
              maxLength={150}
              required
              disabled={loading}
              autoFocus
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-50"
            />
          </div>

          <div>
            <label
              htmlFor="edit-project-description"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Description
            </label>

            <textarea
              id="edit-project-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe this project..."
              rows={4}
              maxLength={500}
              disabled={loading}
              className="min-h-[120px] w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-base leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-50"
            />
          </div>

          <div>
            <label
              htmlFor="edit-project-github"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              GitHub Repository URL
            </label>

            <div className="relative">
              <LinkIcon
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="edit-project-github"
                type="url"
                value={githubUrl}
                onChange={(event) => setGithubUrl(event.target.value)}
                placeholder="https://github.com/username/repository"
                disabled={loading}
                className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm leading-5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-50"
              />
            </div>

            <p className="mt-2 text-xs leading-5 text-slate-500">
              Paste the URL of this project's GitHub repository.
            </p>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}