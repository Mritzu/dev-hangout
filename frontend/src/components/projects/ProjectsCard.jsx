import {
    FolderOpen,
    Plus,
    ArrowRight,
    Trash2,
    Pencil,
} from "lucide-react";

export default function ProjectsCard({
    projects = [],
    loading = false,
    onCreateProject,
    onProjectClick,
    onDeleteProject,
    onEditProject,
    currentUserRole,
    deletingProjectId = null,
    editingProjectId = null,
}) {
    const visibleProjects = projects.slice(0, 5);
    const role = String(currentUserRole || "").toLowerCase();
    const canManageProject = role === "owner" || role === "admin";

    return (
        <div className="w-full min-w-0 rounded-none border-2 border-[#131313] bg-white shadow-[4px_4px_0px_#131313]">
            {/* Header */}
            <div className="flex items-center justify-between border-b-2 border-[#131313] bg-white px-5 py-3.5">
                <div className="flex items-baseline gap-2">
                    <h2 className="font-['Barlow_Condensed'] uppercase font-black text-2xl text-[#131313] tracking-tight">
                        MY PROJECTS
                    </h2>
                    {!loading && (
                        <span className="font-['Instrument_Serif'] italic text-base text-[#525252]">
                            ({projects.length})
                        </span>
                    )}
                </div>

                {canManageProject && (
                    <button
                        type="button"
                        onClick={onCreateProject}
                        className="ef-split-btn ef-split-btn-primary"
                    >
                        <span className="ef-label text-xs py-1.5 px-3">NEW</span>
                        <span className="ef-icon py-1.5 px-2">
                            <Plus size={14} strokeWidth={2.5} />
                        </span>
                    </button>
                )}
            </div>

            {/* Loading */}
            {loading && (
                <div className="flex h-40 items-center justify-center">
                    <div className="text-center">
                        <div className="mx-auto h-7 w-7 animate-spin border-4 border-[#131313] border-t-[#0A3BFF]" />
                        <p className="mt-3 font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252]">
                            LOADING PROJECTS...
                        </p>
                    </div>
                </div>
            )}

            {/* Empty state */}
            {!loading && projects.length === 0 && (
                <div className="flex min-h-44 flex-col items-center justify-center p-6 text-center">
                    <div className="flex h-12 w-12 items-center justify-center border-2 border-[#131313] bg-[#FDE38A] text-[#131313] shadow-[2px_2px_0px_#131313]">
                        <FolderOpen size={24} strokeWidth={2.5} />
                    </div>

                    <h3 className="mt-3 font-['Barlow_Condensed'] uppercase font-black text-xl text-[#131313]">
                        NO PROJECTS YET
                    </h3>

                    <p className="mt-1 max-w-xs font-['Instrument_Serif'] italic text-sm text-[#525252]">
                        {canManageProject
                            ? "Create your first project to start organizing your work and code."
                            : "No projects are available in this workspace yet."}
                    </p>

                    {canManageProject && (
                        <button
                            type="button"
                            onClick={onCreateProject}
                            className="ef-split-btn ef-split-btn-primary mt-4"
                        >
                            <span className="ef-label">CREATE PROJECT</span>
                            <span className="ef-icon">
                                <Plus size={15} strokeWidth={2.5} />
                            </span>
                        </button>
                    )}
                </div>
            )}

            {/* Project list */}
            {!loading && projects.length > 0 && (
                <div className="p-4 space-y-3">
                    {visibleProjects.map((project) => {
                        const isDeleting =
                            String(deletingProjectId) === String(project.id);
                        const isEditing =
                            String(editingProjectId) === String(project.id);

                        return (
                            <div
                                key={project.id}
                                className="group flex min-w-0 items-center justify-between gap-3 rounded-none border-2 border-[#131313] bg-[#EFEFEF] p-3 transition-colors hover:bg-[#FDE38A]/30"
                            >
                                <button
                                    type="button"
                                    onClick={() => onProjectClick?.(project)}
                                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                                >
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-[#131313] bg-[#0A3BFF] text-white shadow-[2px_2px_0px_#131313]">
                                        <FolderOpen size={18} strokeWidth={2.5} />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <h3 className="truncate font-['Barlow_Condensed'] uppercase font-black text-lg text-[#131313] tracking-tight group-hover:text-[#0A3BFF]">
                                            {project.name}
                                        </h3>
                                        <p className="truncate font-['Instrument_Serif'] italic text-xs text-[#525252]">
                                            {project.description || "No description"}
                                        </p>
                                    </div>
                                </button>

                                <div className="flex shrink-0 items-center gap-1.5">
                                    <span className="hidden sm:inline-flex rounded-none border border-[#131313] bg-white px-2 py-0.5 text-[10px] font-['Barlow_Condensed'] font-bold uppercase tracking-wider text-[#131313]">
                                        {project.status || "ACTIVE"}
                                    </span>

                                    {canManageProject && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => onEditProject?.(project)}
                                                disabled={isEditing || isDeleting}
                                                className="flex h-8 w-8 items-center justify-center border-2 border-[#131313] bg-white text-[#131313] shadow-[1px_1px_0px_#131313] transition hover:bg-[#FDE38A] disabled:opacity-50"
                                                title="Edit project"
                                            >
                                                <Pencil size={13} strokeWidth={2.5} />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => onDeleteProject?.(project)}
                                                disabled={isDeleting || isEditing}
                                                className="flex h-8 w-8 items-center justify-center border-2 border-[#131313] bg-white text-[#131313] shadow-[1px_1px_0px_#131313] transition hover:bg-[#FF70C6] disabled:opacity-50"
                                                title="Delete project"
                                            >
                                                <Trash2 size={13} strokeWidth={2.5} />
                                            </button>
                                        </>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => onProjectClick?.(project)}
                                        className="flex h-8 w-8 items-center justify-center border-2 border-[#131313] bg-[#131313] text-white shadow-[1px_1px_0px_#131313] transition hover:bg-[#0A3BFF]"
                                        title="Open project"
                                    >
                                        <ArrowRight size={14} strokeWidth={2.5} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}

                    {projects.length > 5 && (
                        <p className="text-center font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252]">
                            Showing 5 of {projects.length} projects
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}
