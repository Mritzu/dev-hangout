import { useState } from "react";
import { X, FolderKanban, Link as LinkIcon } from "lucide-react";

export default function CreateProjectModal({
  open,
  onClose,
  onCreate,
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const isValidGithubUrl = (url) => {
    if (!url.trim()) return true;

    try {
      const parsedUrl = new URL(url.trim());

      return (
        parsedUrl.protocol === "https:" &&
        parsedUrl.hostname === "github.com" &&
        /^\/[^/]+\/[^/]+\/?$/.test(parsedUrl.pathname)
      );
    } catch {
      return false;
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!name.trim() || loading) return;

    if (!isValidGithubUrl(githubUrl)) {
      alert(
        "Please enter a valid GitHub repository URL, such as https://github.com/username/repository"
      );
      return;
    }

    try {
      setLoading(true);

      await onCreate({
        name: name.trim(),
        description: description.trim(),
        githubUrl: githubUrl.trim(),
      });

      setName("");
      setDescription("");
      setGithubUrl("");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (loading) return;

    setName("");
    setDescription("");
    setGithubUrl("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div className="max-h-[92vh] w-full max-w-[480px] overflow-y-auto rounded-none border-2 border-[#131313] bg-white shadow-[6px_6px_0px_#131313]">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#131313] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-[#131313] bg-[#0A3BFF] text-white shadow-[2px_2px_0px_#131313]">
              <FolderKanban
                size={20}
                strokeWidth={2.5}
              />
            </div>

            <div>
              <h2 className="font-['Barlow_Condensed'] uppercase font-black text-2xl text-[#131313] tracking-tight">
                CREATE PROJECT
              </h2>

              <p className="font-['Instrument_Serif'] italic text-xs text-[#525252]">
                Start organizing your work and repo
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center border-2 border-[#131313] bg-white text-[#131313] hover:bg-[#FF70C6] transition-colors disabled:opacity-50"
          >
            <X size={16} strokeWidth={2.5} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          {/* Project name */}
          <div>
            <label
              htmlFor="project-name"
              className="mb-1.5 block font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252]"
            >
              PROJECT NAME
            </label>

            <input
              id="project-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Website Redesign"
              autoFocus
              required
              maxLength={150}
              disabled={loading}
              className="w-full rounded-none border-2 border-[#131313] bg-[#EFEFEF] px-3.5 py-2.5 text-sm text-[#131313] outline-none transition placeholder:text-[#525252]/60 focus:bg-white focus:border-[#0A3BFF] disabled:opacity-50"
            />
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="project-description"
              className="mb-1.5 block font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252]"
            >
              DESCRIPTION{" "}
              <span className="normal-case tracking-normal font-['Instrument_Serif'] italic text-xs text-[#525252]">
                (optional)
              </span>
            </label>

            <textarea
              id="project-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe what this project is about..."
              rows={3}
              maxLength={500}
              disabled={loading}
              className="w-full resize-none rounded-none border-2 border-[#131313] bg-[#EFEFEF] px-3.5 py-2.5 text-sm leading-5 text-[#131313] outline-none transition placeholder:text-[#525252]/60 focus:bg-white focus:border-[#0A3BFF] disabled:opacity-50"
            />
          </div>

          {/* GitHub repository */}
          <div>
            <label
              htmlFor="github-url"
              className="mb-1.5 block font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252]"
            >
              GITHUB REPOSITORY{" "}
              <span className="normal-case tracking-normal font-['Instrument_Serif'] italic text-xs text-[#525252]">
                (optional)
              </span>
            </label>

            <div className="relative">
              <LinkIcon
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#525252]"
              />

              <input
                id="github-url"
                type="url"
                value={githubUrl}
                onChange={(event) => setGithubUrl(event.target.value)}
                placeholder="https://github.com/username/repository"
                disabled={loading}
                className="w-full rounded-none border-2 border-[#131313] bg-[#EFEFEF] py-2.5 pl-10 pr-3.5 text-sm text-[#131313] outline-none transition placeholder:text-[#525252]/60 focus:bg-white focus:border-[#0A3BFF] disabled:opacity-50"
              />
            </div>

            <p className="mt-1 font-['Instrument_Serif'] italic text-xs text-[#525252]">
              Add GitHub repo so team members can link branches and PRs.
            </p>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 border-t-2 border-[#131313]/10 pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="rounded-none border-2 border-[#131313] bg-white px-4 py-2 text-xs font-['Barlow_Condensed'] font-bold uppercase tracking-wider text-[#131313] transition hover:bg-[#EFEFEF] disabled:opacity-50"
            >
              CANCEL
            </button>

            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="ef-split-btn ef-split-btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="ef-label text-xs">
                {loading ? "CREATING..." : "CREATE PROJECT"}
              </span>
              <span className="ef-icon">
                →
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
