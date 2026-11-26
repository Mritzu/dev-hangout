import { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

import {
    Settings,
    Pencil,
    AlertTriangle,
    Trash2,
    LoaderCircle,
    Save,
    ArrowLeft,
} from "lucide-react";

import {
    getTeamById,
    updateTeam,
    deleteTeam,
} from "../api/workspace";

export default function WorkspaceSettings() {
    const { teamId } = useParams();
    const navigate = useNavigate();

    const [team, setTeam] = useState(null);
    const [workspaceName, setWorkspaceName] = useState("");
    const [description, setDescription] = useState("");
    const [confirmName, setConfirmName] = useState("");

    const [loadingPage, setLoadingPage] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const fetchWorkspace = useCallback(async () => {
        if (!teamId) {
            toast.error("Workspace ID is missing.");
            setLoadingPage(false);
            return;
        }

        try {
            setLoadingPage(true);

            const response = await getTeamById(teamId);

            const workspace =
                response?.team ??
                response?.data?.team ??
                response?.data ??
                null;

            if (!workspace) {
                throw new Error("Workspace details were not returned.");
            }

            setTeam(workspace);
            setWorkspaceName(workspace.name || "");
            setDescription(workspace.description || "");
        } catch (error) {
            console.error("FETCH WORKSPACE ERROR:", error);

            toast.error(
                error?.response?.data?.message ||
                    error?.message ||
                    "Failed to load workspace."
            );
        } finally {
            setLoadingPage(false);
        }
    }, [teamId]);

    useEffect(() => {
        fetchWorkspace();
    }, [fetchWorkspace]);

    const role = String(team?.role || "")
        .trim()
        .toLowerCase();

    const isOwner = role === "owner";
    const canManage = isOwner || role === "admin";

    const nameMatches =
        workspaceName.trim().length > 0 &&
        confirmName.trim() === (team?.name || "");

    const handleSave = async (event) => {
        event.preventDefault();

        if (!canManage) {
            toast.error(
                "Only the workspace owner or admin can update settings."
            );
            return;
        }

        const cleanName = workspaceName.trim();
        const cleanDescription = description.trim();

        if (!cleanName) {
            toast.error("Workspace name is required.");
            return;
        }

        if (cleanName.length > 100) {
            toast.error(
                "Workspace name cannot exceed 100 characters."
            );
            return;
        }

        if (cleanDescription.length > 500) {
            toast.error(
                "Description cannot exceed 500 characters."
            );
            return;
        }

        try {
            setSaving(true);

            const response = await updateTeam(teamId, {
                name: cleanName,
                description: cleanDescription,
            });

            const updatedWorkspace =
                response?.team ??
                response?.data?.team ??
                response?.data ??
                null;

            setTeam((previous) => ({
                ...previous,
                ...(updatedWorkspace || {}),
                name: cleanName,
                description: cleanDescription,
            }));

            setWorkspaceName(cleanName);
            setDescription(cleanDescription);

            toast.success("Workspace updated successfully!");
        } catch (error) {
            console.error("UPDATE WORKSPACE ERROR:", error);

            toast.error(
                error?.response?.data?.message ||
                    error?.message ||
                    "Failed to update workspace."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!isOwner) {
            toast.error(
                "Only the workspace owner can delete this workspace."
            );
            return;
        }

        if (!nameMatches || deleting) {
            return;
        }

        try {
            setDeleting(true);

            await deleteTeam(teamId);

            toast.success("Workspace deleted successfully!");

            navigate("/");
        } catch (error) {
            console.error("DELETE WORKSPACE ERROR:", error);

            toast.error(
                error?.response?.data?.message ||
                    error?.message ||
                    "Failed to delete workspace."
            );
        } finally {
            setDeleting(false);
        }
    };

    if (loadingPage) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-[#F8FAFC]">
                <div className="text-center">
                    <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

                    <p className="mt-3 text-sm text-slate-500">
                        Loading workspace settings...
                    </p>
                </div>
            </div>
        );
    }

    if (!team) {
        return (
            <div className="min-h-full bg-[#F8FAFC] px-4 py-10">
                <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 text-center">
                    <h2 className="text-lg font-semibold text-slate-900">
                        Workspace unavailable
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        Workspace details could not be loaded.
                    </p>

                    <button
                        type="button"
                        onClick={() => navigate(`/team/${teamId}`)}
                        className="mt-5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                        Back to workspace
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-full bg-[#F8FAFC] px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-4xl">
                <button
                    type="button"
                    onClick={() => navigate(`/team/${teamId}`)}
                    className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-600"
                >
                    <ArrowLeft size={16} />
                    Back to workspace
                </button>

                <div className="mb-7 flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                        <Settings size={23} />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                            Workspace Settings
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Manage workspace details and dangerous actions.
                        </p>
                    </div>
                </div>

                {!canManage && (
                    <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                        You have read-only access to these settings.
                        Only workspace owners and admins can edit details.
                    </div>
                )}

                <div className="space-y-6">
                    {/* General settings */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                <Pencil size={19} />
                            </div>

                            <div>
                                <h2 className="font-semibold text-slate-900">
                                    General
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Update your workspace information.
                                </p>
                            </div>
                        </div>

                        <form
                            onSubmit={handleSave}
                            className="space-y-5"
                        >
                            <div>
                                <label
                                    htmlFor="workspace-name"
                                    className="text-xs font-semibold uppercase tracking-wider text-slate-500"
                                >
                                    Workspace name
                                </label>

                                <input
                                    id="workspace-name"
                                    value={workspaceName}
                                    onChange={(event) =>
                                        setWorkspaceName(event.target.value)
                                    }
                                    placeholder="Enter workspace name"
                                    maxLength={100}
                                    disabled={!canManage || saving}
                                    required
                                    className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="workspace-description"
                                    className="text-xs font-semibold uppercase tracking-wider text-slate-500"
                                >
                                    Description
                                </label>

                                <textarea
                                    id="workspace-description"
                                    value={description}
                                    onChange={(event) =>
                                        setDescription(event.target.value)
                                    }
                                    placeholder="Describe your workspace"
                                    rows={3}
                                    maxLength={500}
                                    disabled={!canManage || saving}
                                    className="mt-2 w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500"
                                />
                            </div>

                            {canManage && (
                                <div className="flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={saving || deleting}
                                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {saving ? (
                                            <LoaderCircle
                                                size={17}
                                                className="animate-spin"
                                            />
                                        ) : (
                                            <Save size={17} />
                                        )}

                                        {saving
                                            ? "Saving..."
                                            : "Save changes"}
                                    </button>
                                </div>
                            )}
                        </form>
                    </section>

                    {/* Danger Zone — owner only */}
                    {isOwner && (
                        <section className="rounded-2xl border border-red-200 bg-white p-5 shadow-sm sm:p-6">
                            <div className="mb-4 flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                                    <AlertTriangle size={20} />
                                </div>

                                <div>
                                    <h2 className="font-semibold text-red-700">
                                        Danger Zone
                                    </h2>

                                    <p className="mt-1 text-sm text-slate-500">
                                        Permanent workspace deletion.
                                    </p>
                                </div>
                            </div>

                            <p className="text-sm leading-6 text-slate-600">
                                Deleting this workspace may permanently
                                remove its projects, tasks, members, and
                                related records. This action cannot be undone.
                            </p>

                            <div className="mt-5">
                                {!showDeleteConfirm ? (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowDeleteConfirm(true)
                                        }
                                        disabled={saving || deleting}
                                        className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                    >
                                        <Trash2 size={17} />
                                        Delete workspace
                                    </button>
                                ) : (
                                    <div className="space-y-4 rounded-xl border border-red-200 bg-red-50/50 p-4">
                                        <h3 className="font-semibold text-slate-900">
                                            Are you absolutely sure?
                                        </h3>

                                        <p className="text-sm text-slate-600">
                                            Type the exact current workspace
                                            name to enable deletion:
                                            {" "}
                                            <strong>{team.name}</strong>
                                        </p>

                                        <input
                                            value={confirmName}
                                            onChange={(event) =>
                                                setConfirmName(
                                                    event.target.value
                                                )
                                            }
                                            placeholder="Type workspace name"
                                            disabled={deleting}
                                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-red-400 focus:ring-4 focus:ring-red-100 disabled:opacity-50"
                                        />

                                        <div className="flex flex-wrap justify-end gap-3">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setShowDeleteConfirm(false);
                                                    setConfirmName("");
                                                }}
                                                disabled={deleting}
                                                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                                            >
                                                Cancel
                                            </button>

                                            <button
                                                type="button"
                                                onClick={handleDelete}
                                                disabled={
                                                    !nameMatches ||
                                                    deleting ||
                                                    saving
                                                }
                                                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                {deleting ? (
                                                    <LoaderCircle
                                                        size={16}
                                                        className="animate-spin"
                                                    />
                                                ) : (
                                                    <Trash2 size={16} />
                                                )}

                                                {deleting
                                                    ? "Deleting..."
                                                    : "Delete permanently"}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </section>
                    )}
                </div>
            </div>
        </div>
    );
}