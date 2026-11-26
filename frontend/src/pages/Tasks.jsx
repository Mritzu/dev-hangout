
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
    Search,
    Plus,
    Calendar,
    FolderKanban,
    Pencil,
    Trash2,
    CheckCircle2,
    Clock3,
    Circle,
    ListTodo,
    ChevronDown,
    RefreshCw,
    ShieldCheck,
    UserRound,
    AlertCircle,
    FileText,
    Download,
    Paperclip,
} from "lucide-react";

import useAuthStore from "../store/authStore";
import api from "../api/axios";

import {
    getTeamTasks,
    createTask,
    updateTaskById,
    updateTaskStatusById,
    deleteTaskById,
} from "../api/task";

import { getTeamMembers } from "../api";

import CreateTaskModal from "../components/tasks/CreateTaskModal";
import EditTaskModal from "../components/tasks/EditTaskModal";

const TASK_STATUSES = ["Todo", "In Progress", "Completed"];

const STATUS_CONFIG = {
    Todo: {
        label: "Todo",
        icon: Circle,
        color: "text-[#525252]",
        badge: "bg-white text-[#131313] border border-[#131313]",
        dot: "bg-[#525252]",
        border: "border-[#131313]",
    },
    "In Progress": {
        label: "In Progress",
        icon: Clock3,
        color: "text-[#FF5900]",
        badge: "bg-[#FF5900] text-white border border-[#131313]",
        dot: "bg-[#FF5900]",
        border: "border-[#131313]",
    },
    Completed: {
        label: "Completed",
        icon: CheckCircle2,
        color: "text-[#0A3BFF]",
        badge: "bg-[#0A3BFF] text-white border border-[#131313]",
        dot: "bg-[#0A3BFF]",
        border: "border-[#131313]",
    },
};

const PRIORITY_STYLES = {
    Low: "bg-white text-[#131313] border border-[#131313]",
    Medium: "bg-[#FDE38A] text-[#131313] border border-[#131313]",
    High: "bg-[#FF70C6] text-[#131313] border border-[#131313]",
};


export default function Tasks() {
    const navigate = useNavigate();
    const { teamId } = useParams();

    const user = useAuthStore((state) => state.user);

    const [tasks, setTasks] = useState([]);
    const [members, setMembers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [loadingMembers, setLoadingMembers] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [showTaskModal, setShowTaskModal] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [savingTask, setSavingTask] = useState(false);

    const [updatingTaskId, setUpdatingTaskId] = useState(null);
    const [deletingTaskId, setDeletingTaskId] = useState(null);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [priorityFilter, setPriorityFilter] = useState("All");
    const [projectFilter, setProjectFilter] = useState("All");
    const [dueFilter, setDueFilter] = useState("All");

    // ------------------------------------------------------
    // CURRENT USER'S TEAM ROLE
    // ------------------------------------------------------

    const currentMember = useMemo(() => {
        if (!user?.id) return null;

        return members.find((member) => {
            const memberUserId =
                member.user_id ??
                member.userId ??
                member.id;

            return String(memberUserId) === String(user.id);
        }) ?? null;
    }, [members, user]);

    const currentRole = String(
        currentMember?.role ?? ""
    ).trim().toLowerCase();

    const isOwnerOrAdmin = [
        "owner",
        "admin",
    ].includes(currentRole);

    const roleLoaded = !loadingMembers && Boolean(currentMember);

    // ------------------------------------------------------
    // LOAD TASKS
    // ------------------------------------------------------

    const fetchTasks = useCallback(async (showRefresh = false) => {
        if (!teamId) {
            setTasks([]);
            setLoading(false);
            return;
        }

        try {
            if (showRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            const response = await getTeamTasks(teamId);

            const taskList =
                response?.tasks ??
                response?.data?.tasks ??
                response?.data ??
                response ??
                [];

            setTasks(Array.isArray(taskList) ? taskList : []);
        } catch (error) {
            console.error("FETCH TEAM TASKS ERROR:", error);

            toast.error(
                error?.response?.data?.message ??
                "Failed to load tasks."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [teamId]);

    // ------------------------------------------------------
    // LOAD TEAM MEMBERS
    // ------------------------------------------------------

    const fetchMembers = useCallback(async () => {
        if (!teamId) {
            setMembers([]);
            setLoadingMembers(false);
            return;
        }

        try {
            setLoadingMembers(true);

            const response = await getTeamMembers(teamId);

            const memberList =
                response?.members ??
                response?.data?.members ??
                response?.data ??
                response ??
                [];

            setMembers(Array.isArray(memberList) ? memberList : []);
        } catch (error) {
            console.error("FETCH TEAM MEMBERS ERROR:", error);

            setMembers([]);

            toast.error(
                error?.response?.data?.message ??
                "Failed to load team members."
            );
        } finally {
            setLoadingMembers(false);
        }
    }, [teamId]);

    useEffect(() => {
        fetchTasks();
        fetchMembers();
    }, [fetchTasks, fetchMembers]);

    // ------------------------------------------------------
    // VISIBILITY RULES
    //
    // Admin/Owner: see all tasks.
    // Member: see tasks assigned to their user ID only.
    // ------------------------------------------------------

    const visibleTasks = useMemo(() => {
        if (!roleLoaded) return [];

        if (isOwnerOrAdmin) {
            return tasks;
        }

        return tasks.filter(
            (task) =>
                String(task.assigned_to) === String(user?.id)
        );
    }, [tasks, roleLoaded, isOwnerOrAdmin, user?.id]);

    // ------------------------------------------------------
    // PROJECT LIST
    // ------------------------------------------------------

    const projects = useMemo(() => {
        const projectMap = new Map();

        visibleTasks.forEach((task) => {
            if (task.project_id == null) return;

            const id = String(task.project_id);

            if (!projectMap.has(id)) {
                projectMap.set(id, {
                    id: task.project_id,
                    name: task.project_name || "Untitled Project",
                    team_id: task.team_id,
                });
            }
        });

        return Array.from(projectMap.values()).sort((a, b) =>
            a.name.localeCompare(b.name)
        );
    }, [visibleTasks]);

    // ------------------------------------------------------
    // FILTER TASKS
    // ------------------------------------------------------

    const filteredTasks = useMemo(() => {
        const searchValue = search.trim().toLowerCase();

        return visibleTasks.filter((task) => {
            const matchesSearch =
                !searchValue ||
                task.title?.toLowerCase().includes(searchValue) ||
                task.description?.toLowerCase().includes(searchValue) ||
                task.project_name?.toLowerCase().includes(searchValue) ||
                task.assigned_to_name?.toLowerCase().includes(searchValue);

            const matchesStatus =
                statusFilter === "All" ||
                normalizeStatus(task.status) === statusFilter;

            const matchesPriority =
                priorityFilter === "All" ||
                (task.priority || "Medium") === priorityFilter;

            const matchesProject =
                projectFilter === "All" ||
                String(task.project_id) === String(projectFilter);

            const matchesDue =
                dueFilter === "All" ||
                (dueFilter === "Overdue" &&
                    isOverdue(task.due_date, task.status)) ||
                (dueFilter === "Today" &&
                    isToday(task.due_date));

            return (
                matchesSearch &&
                matchesStatus &&
                matchesPriority &&
                matchesProject &&
                matchesDue
            );
        });
    }, [
        visibleTasks,
        search,
        statusFilter,
        priorityFilter,
        projectFilter,
        dueFilter,
    ]);

    // ------------------------------------------------------
    // GROUP TASKS BY PROJECT
    // Each project has Todo, In Progress, Completed columns.
    // ------------------------------------------------------

    const groupedProjects = useMemo(() => {
        const projectMap = new Map();

        filteredTasks.forEach((task) => {
            const projectKey =
                task.project_id != null
                    ? String(task.project_id)
                    : "no-project";

            if (!projectMap.has(projectKey)) {
                projectMap.set(projectKey, {
                    id: projectKey,
                    name: task.project_name || "Unassigned Project",
                    team_id: task.team_id,
                    statuses: {
                        Todo: [],
                        "In Progress": [],
                        Completed: [],
                    },
                });
            }

            const project = projectMap.get(projectKey);

            const normalizedStatus = normalizeStatus(task.status);

            project.statuses[normalizedStatus].push(task);
        });

        return Array.from(projectMap.values()).sort((a, b) =>
            a.name.localeCompare(b.name)
        );
    }, [filteredTasks]);

    // ------------------------------------------------------
    // STATISTICS
    // ------------------------------------------------------

    const stats = useMemo(() => ({
        total: visibleTasks.length,

        todo: visibleTasks.filter(
            (task) => normalizeStatus(task.status) === "Todo"
        ).length,

        inProgress: visibleTasks.filter(
            (task) => normalizeStatus(task.status) === "In Progress"
        ).length,

        completed: visibleTasks.filter(
            (task) => normalizeStatus(task.status) === "Completed"
        ).length,

        overdue: visibleTasks.filter(
            (task) => isOverdue(task.due_date, task.status)
        ).length,
    }), [visibleTasks]);

    // ------------------------------------------------------
    // CREATE TASK
    // ------------------------------------------------------

    const handleCreateTask = () => {
        if (!isOwnerOrAdmin) {
            toast.error("Only an owner or admin can create tasks.");
            return;
        }

        setEditingTask(null);
        setShowTaskModal(true);
    };

    // ------------------------------------------------------
    // EDIT TASK
    // ------------------------------------------------------

    const handleEditTask = (task) => {
        if (!isOwnerOrAdmin) {
            toast.error("Only an owner or admin can edit tasks.");
            return;
        }

        if (!task) return;

        setShowTaskModal(false);
        setEditingTask(task);
    };

    // ------------------------------------------------------
    // SAVE TASK
    // ------------------------------------------------------

    const handleSaveTask = async (data) => {
    if (!isOwnerOrAdmin) {
        toast.error("Only an owner or admin can manage tasks.");
        return;
    }

    try {
        setSavingTask(true);

        if (editingTask) {
            // Attachments are handled separately from task updates.
            const { attachments: _attachments, ...taskPayload } = data;

            await updateTaskById(editingTask.id, taskPayload);

            toast.success("Task updated successfully.");
        } else {
            const {
                attachments = [],
                ...taskPayload
            } = data;

            // 1. Create the task without File objects.
            const createResponse = await createTask(taskPayload);

            // Support common API response formats.
            const body = createResponse?.data ?? createResponse;

            const createdTask =
                body?.task ??
                body?.data?.task ??
                body?.data ??
                body;

            const taskId =
                createdTask?.id ??
                createdTask?.taskId ??
                createdTask?.task_id;

            // 2. Upload attachments only after the task exists.
            if (attachments.length > 0 && !taskId) {
                console.error(
                    "Task creation response did not include a task ID:",
                    createResponse
                );

                toast.error(
                    "Task was created, but its ID was missing. Files could not be uploaded."
                );
            } else if (attachments.length > 0) {
                const projectId =
                    createdTask?.project_id ??
                    createdTask?.projectId ??
                    taskPayload.projectId;

                if (!projectId) {
                    throw new Error(
                        "Task created, but its project ID is missing."
                    );
                }

                try {
                    for (const file of attachments) {
                        const formData = new FormData();

                        formData.append("file", file);
                        formData.append(
                            "projectId",
                            String(projectId)
                        );
                        formData.append(
                            "taskId",
                            String(taskId)
                        );

                        await api.post("/files", formData);
                    }

                    toast.success(
                        "Task and attachments created successfully."
                    );
                } catch (uploadError) {
                    console.error(
                        "TASK ATTACHMENT UPLOAD ERROR:",
                        uploadError?.response?.data ?? uploadError
                    );

                    toast.error(
                        uploadError?.response?.data?.message ??
                        "Task was created, but one or more files failed to upload."
                    );
                }
            } else {
                toast.success("Task created successfully.");
            }
        }

        setShowTaskModal(false);
        setEditingTask(null);

        await fetchTasks(true);
    } catch (error) {
        console.error(
            "SAVE TASK ERROR:",
            error?.response?.data ?? error
        );

        toast.error(
            error?.response?.data?.message ??
            error?.message ??
            "Failed to save task."
        );
    } finally {
        setSavingTask(false);
    }
};

    // ------------------------------------------------------
    // CHANGE TASK STATUS
    //
    // Admin/Owner can change any task status.
    // Members can change status only for their own tasks.
    // ------------------------------------------------------

    const handleStatusChange = async (task, status) => {
        if (!task) return;

        const isOwnTask =
            String(task.assigned_to) === String(user?.id);

        if (!isOwnerOrAdmin && !isOwnTask) {
            toast.error("You can only update the status of your own tasks.");
            return;
        }

        if (!TASK_STATUSES.includes(status)) {
            toast.error("Invalid task status.");
            return;
        }

        const previousStatus = normalizeStatus(task.status);

        if (previousStatus === status) return;

        try {
            setUpdatingTaskId(task.id);

            await updateTaskStatusById(task.id, status);

            setTasks((previousTasks) =>
                previousTasks.map((item) =>
                    String(item.id) === String(task.id)
                        ? { ...item, status }
                        : item
                )
            );

            toast.success("Task status updated.");
        } catch (error) {
            console.error("UPDATE TASK STATUS ERROR:", error);

            toast.error(
                error?.response?.data?.message ??
                "Failed to update task status."
            );
        } finally {
            setUpdatingTaskId(null);
        }
    };

    // ------------------------------------------------------
    // DELETE TASK
    // ------------------------------------------------------

    const handleDeleteTask = async (task) => {
        if (!isOwnerOrAdmin) {
            toast.error("Only an owner or admin can delete tasks.");
            return;
        }

        if (!task) return;

        const confirmed = window.confirm(
            `Delete "${task.title}"? This action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            setDeletingTaskId(task.id);

            await deleteTaskById(task.id);

            setTasks((previousTasks) =>
                previousTasks.filter(
                    (item) => String(item.id) !== String(task.id)
                )
            );

            toast.success("Task deleted successfully.");
        } catch (error) {
            console.error("DELETE TASK ERROR:", error);

            toast.error(
                error?.response?.data?.message ??
                "Failed to delete task."
            );
        } finally {
            setDeletingTaskId(null);
        }
    };

    // ------------------------------------------------------
    // LOADING STATE
    // ------------------------------------------------------

    if (loading || loadingMembers) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-transparent">
                <div className="text-center">
                    <div className="mx-auto h-8 w-8 animate-spin border-4 border-[#131313] border-t-[#0A3BFF]" />
                    <p className="mt-3 font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252]">
                        LOADING TASKS...
                    </p>
                </div>
            </div>
        );
    }

    // ------------------------------------------------------
    // ROLE ERROR
    // ------------------------------------------------------

    if (!currentMember) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-transparent p-6">
                <div className="max-w-md rounded-none border-2 border-[#131313] bg-white p-8 text-center shadow-[4px_4px_0px_#131313]">
                    <AlertCircle
                        size={40}
                        className="mx-auto text-[#FF5900]"
                    />

                    <h2 className="mt-4 font-['Barlow_Condensed'] uppercase font-black text-2xl text-[#131313]">
                        UNABLE TO VERIFY ROLE
                    </h2>

                    <p className="mt-2 font-['Instrument_Serif'] italic text-sm text-[#525252]">
                        Your team membership could not be verified. Please retry or refresh.
                    </p>

                    <button
                        type="button"
                        onClick={() => {
                            fetchMembers();
                            fetchTasks(true);
                        }}
                        className="ef-split-btn ef-split-btn-dark mt-5 inline-flex"
                    >
                        <span className="ef-label text-xs">RETRY</span>
                        <span className="ef-icon">
                            <RefreshCw size={14} strokeWidth={2.5} />
                        </span>
                    </button>
                </div>
            </div>
        );
    }

    // ------------------------------------------------------
    // MAIN UI
    // ------------------------------------------------------

    return (
        <div className="min-h-full bg-transparent px-0 pb-6 pt-0 text-[#131313]">
            <div className="mx-auto w-full">
                {/* HEADER */}

                <div className="mb-6 flex flex-col justify-between gap-4 border-b-2 border-[#131313] pb-5 sm:flex-row sm:items-end">
                    <div>
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span className="h-2.5 w-2.5 bg-[#0A3BFF]" />
                            <p className="font-['Barlow_Condensed'] uppercase tracking-widest text-xs font-bold text-[#525252]">
                                Workspace Sprint Board
                            </p>

                            <span
                                className={`inline-flex items-center gap-1 rounded-none border border-[#131313] px-2 py-0.5 text-[10px] font-['Barlow_Condensed'] font-bold uppercase tracking-wider ${
                                    isOwnerOrAdmin
                                        ? "bg-[#0A3BFF] text-white"
                                        : "bg-[#FDE38A] text-[#131313]"
                                }`}
                            >
                                <ShieldCheck size={12} strokeWidth={2.5} />
                                {isOwnerOrAdmin ? "Admin Access" : "Member Access"}
                            </span>
                        </div>

                        <h1 className="font-['Barlow_Condensed'] uppercase font-black tracking-tight text-[#131313] text-4xl sm:text-5xl leading-none">
                            TASKS <span className="font-['Instrument_Serif'] font-normal italic lowercase text-4xl sm:text-5xl text-[#0A3BFF]">& board</span>
                        </h1>

                        <p className="mt-2 font-['Instrument_Serif'] italic text-base text-[#525252]">
                            {isOwnerOrAdmin
                                ? "Manage tasks, assignments, and sprints across your team's projects."
                                : "View your assigned tasks and update your progress."}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <button
                            type="button"
                            onClick={() => fetchTasks(true)}
                            disabled={refreshing}
                            className="inline-flex items-center justify-center gap-1.5 rounded-none border-2 border-[#131313] bg-white px-3.5 py-2.5 text-xs font-['Barlow_Condensed'] font-bold uppercase tracking-wider text-[#131313] shadow-[2px_2px_0px_#131313] hover:bg-[#EFEFEF] transition-colors disabled:opacity-50"
                        >
                            <RefreshCw
                                size={14}
                                className={refreshing ? "animate-spin" : ""}
                                strokeWidth={2.5}
                            />
                            REFRESH
                        </button>

                        {isOwnerOrAdmin && (
                            <button
                                type="button"
                                onClick={handleCreateTask}
                                className="ef-split-btn ef-split-btn-primary"
                            >
                                <span className="ef-label text-xs">CREATE TASK</span>
                                <span className="ef-icon">
                                    <Plus size={15} strokeWidth={2.5} />
                                </span>
                            </button>
                        )}
                    </div>
                </div>

                {/* ROLE INFORMATION */}

                {!isOwnerOrAdmin && (
                    <div className="mb-6 flex items-start gap-3 rounded-none border-2 border-[#131313] bg-[#FDE38A]/50 p-4 shadow-[3px_3px_0px_#131313]">
                        <UserRound
                            size={18}
                            className="mt-0.5 shrink-0 text-[#131313]"
                        />

                        <div>
                            <p className="font-['Barlow_Condensed'] uppercase font-bold text-sm text-[#131313]">
                                MEMBER TASK VIEW
                            </p>

                            <p className="mt-1 font-['Inter'] text-xs text-[#131313]">
                                Only tasks assigned to you are displayed. You can update a task's status as you work.
                            </p>
                        </div>
                    </div>
                )}

                {/* STATISTICS */}

                <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    <StatCard
                        icon={<ListTodo size={18} strokeWidth={2.5} />}
                        label="MY TASKS"
                        value={stats.total}
                    />

                    <StatCard
                        icon={<Circle size={18} strokeWidth={2.5} />}
                        label="TODO"
                        value={stats.todo}
                    />

                    <StatCard
                        icon={<Clock3 size={18} strokeWidth={2.5} />}
                        label="IN PROGRESS"
                        value={stats.inProgress}
                    />

                    <StatCard
                        icon={<CheckCircle2 size={18} strokeWidth={2.5} />}
                        label="COMPLETED"
                        value={stats.completed}
                    />

                    <StatCard
                        icon={<AlertCircle size={18} strokeWidth={2.5} />}
                        label="OVERDUE"
                        value={stats.overdue}
                    />
                </div>

                {/* FILTERS */}

                <div className="mb-6 rounded-none border-2 border-[#131313] bg-white p-4 shadow-[4px_4px_0px_#131313]">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
                        <div className="relative sm:col-span-2 xl:col-span-1">
                            <Search
                                size={15}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#525252]"
                            />

                            <input
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search tasks..."
                                className="w-full rounded-none border-2 border-[#131313] bg-[#EFEFEF] py-2 pl-9 pr-3 text-xs text-[#131313] outline-none transition focus:bg-white focus:border-[#0A3BFF]"
                            />
                        </div>

                        <FilterSelect
                            value={statusFilter}
                            onChange={setStatusFilter}
                            options={[
                                "All",
                                "Todo",
                                "In Progress",
                                "Completed",
                            ]}
                            placeholder="All statuses"
                        />

                        <FilterSelect
                            value={priorityFilter}
                            onChange={setPriorityFilter}
                            options={[
                                "All",
                                "Low",
                                "Medium",
                                "High",
                            ]}
                            placeholder="All priorities"
                        />

                        <FilterSelect
                            value={projectFilter}
                            onChange={setProjectFilter}
                            options={[
                                "All",
                                ...projects.map((project) => ({
                                    label: project.name,
                                    value: String(project.id),
                                })),
                            ]}
                            placeholder="All projects"
                        />

                        <FilterSelect
                            value={dueFilter}
                            onChange={setDueFilter}
                            options={[
                                "All",
                                "Overdue",
                                "Today",
                            ]}
                            placeholder="Any due date"
                        />
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#131313]/10 pt-2">
                        <p className="font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252]">
                            SHOWING{" "}
                            <span className="text-[#131313]">
                                {filteredTasks.length}
                            </span>{" "}
                            OF{" "}
                            <span className="text-[#131313]">
                                {visibleTasks.length}
                            </span>{" "}
                            TASKS
                        </p>

                        <button
                            type="button"
                            onClick={() => {
                                setSearch("");
                                setStatusFilter("All");
                                setPriorityFilter("All");
                                setProjectFilter("All");
                                setDueFilter("All");
                            }}
                            className="font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#0A3BFF] hover:underline"
                        >
                            CLEAR FILTERS
                        </button>
                    </div>
                </div>

                {/* PROJECTS AND STATUS COLUMNS */}

                {groupedProjects.length === 0 ? (
                    <div className="rounded-none border-2 border-[#131313] bg-white p-12 text-center shadow-[4px_4px_0px_#131313]">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center border-2 border-[#131313] bg-[#FDE38A] text-[#131313]">
                            <FolderKanban
                                size={28}
                                strokeWidth={2.5}
                            />
                        </div>

                        <h2 className="mt-4 font-['Barlow_Condensed'] uppercase font-black text-2xl text-[#131313]">
                            NO TASKS FOUND
                        </h2>

                        <p className="mx-auto mt-2 max-w-md font-['Instrument_Serif'] italic text-base text-[#525252]">
                            {visibleTasks.length === 0
                                ? isOwnerOrAdmin
                                    ? "There are no tasks in this team yet. Create a task to get started."
                                    : "There are no tasks assigned to you yet."
                                : "Try clearing your filters or changing search keywords."}
                        </p>

                        {isOwnerOrAdmin && visibleTasks.length === 0 && (
                            <button
                                type="button"
                                onClick={handleCreateTask}
                                className="ef-split-btn ef-split-btn-primary mt-6 inline-flex"
                            >
                                <span className="ef-label">CREATE TASK</span>
                                <span className="ef-icon">
                                    <Plus size={16} strokeWidth={2.5} />
                                </span>
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="space-y-6">
                        {groupedProjects.map((project) => {
                            const projectTaskCount =
                                TASK_STATUSES.reduce(
                                    (total, status) =>
                                        total + project.statuses[status].length,
                                    0
                                );

                            return (
                                <section
                                    key={project.id}
                                    className="overflow-hidden rounded-none border-2 border-[#131313] bg-white shadow-[4px_4px_0px_#131313]"
                                >
                                    {/* PROJECT HEADER */}

                                    <div className="flex flex-col justify-between gap-3 border-b-2 border-[#131313] bg-white px-5 py-3.5 sm:flex-row sm:items-center">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-[#131313] bg-[#0A3BFF] text-white shadow-[2px_2px_0px_#131313]">
                                                <FolderKanban size={18} strokeWidth={2.5} />
                                            </div>

                                            <div className="min-w-0">
                                                <h2 className="truncate font-['Barlow_Condensed'] uppercase font-black text-xl text-[#131313]">
                                                    {project.name}
                                                </h2>

                                                <p className="font-['Instrument_Serif'] italic text-xs text-[#525252]">
                                                    {projectTaskCount}{" "}
                                                    {projectTaskCount === 1
                                                        ? "task"
                                                        : "tasks"}
                                                </p>
                                            </div>
                                        </div>

                                        {isOwnerOrAdmin && project.team_id && project.id !== "no-project" && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    navigate(
                                                        `/team/${project.team_id}/project/${project.id}`
                                                    )
                                                }
                                                className="font-['Barlow_Condensed'] uppercase font-bold text-xs tracking-wider text-[#0A3BFF] hover:underline"
                                            >
                                                OPEN PROJECT →
                                            </button>
                                        )}
                                    </div>

                                    {/* STATUS COLUMNS */}

                                    <div className="grid grid-cols-1 gap-4 bg-[#EFEFEF] p-4 lg:grid-cols-3">
                                        {TASK_STATUSES.map((status) => {
                                            const config = STATUS_CONFIG[status];
                                            const statusTasks =
                                                project.statuses[status];

                                            return (
                                                <div
                                                    key={status}
                                                    className="flex min-h-[220px] min-w-0 flex-col rounded-none border-2 border-[#131313] bg-white p-3.5 shadow-[2px_2px_0px_#131313]"
                                                >
                                                    {/* COLUMN HEADER */}

                                                    <div className="mb-3 flex items-center justify-between border-b-2 border-[#131313] pb-2">
                                                        <div className="flex items-center gap-2">
                                                            <span
                                                                className={`h-2.5 w-2.5 ${config.dot}`}
                                                            />

                                                            <h3 className="font-['Barlow_Condensed'] uppercase font-black text-base text-[#131313]">
                                                                {status}
                                                            </h3>
                                                        </div>

                                                        <span className="rounded-none border border-[#131313] bg-[#131313] px-2 py-0.5 text-xs font-['Barlow_Condensed'] font-bold text-white">
                                                            {statusTasks.length}
                                                        </span>
                                                    </div>

                                                    {/* TASK CARDS */}

                                                    <div className="flex flex-1 flex-col gap-3">
                                                        {statusTasks.length === 0 ? (
                                                            <div className="flex flex-1 items-center justify-center rounded-none border-2 border-dashed border-[#131313]/30 bg-[#EFEFEF] p-6 text-center">
                                                                <p className="font-['Instrument_Serif'] italic text-xs text-[#525252]">
                                                                    No tasks in this stage
                                                                </p>
                                                            </div>
                                                        ) : (
                                                            statusTasks.map((task) => (
                                                                <TaskCard
                                                                    key={task.id}
                                                                    task={task}
                                                                    userId={user?.id}
                                                                    isOwnerOrAdmin={isOwnerOrAdmin}
                                                                    updating={
                                                                        String(updatingTaskId) ===
                                                                        String(task.id)
                                                                    }
                                                                    deleting={
                                                                        String(deletingTaskId) ===
                                                                        String(task.id)
                                                                    }
                                                                    onStatusChange={handleStatusChange}
                                                                    onEdit={handleEditTask}
                                                                    onDelete={handleDeleteTask}
                                                                    navigate={navigate}
                                                                />
                                                            ))
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </section>
                            );
                        })}
                    </div>
                )}

                {/* CREATE TASK MODAL */}

                {isOwnerOrAdmin && (
                    <CreateTaskModal
                        open={showTaskModal && !editingTask}
                        onClose={() => setShowTaskModal(false)}
                        onCreate={handleSaveTask}
                        projects={projects}
                        members={members}
                        loading={savingTask}
                    />
                )}

                {/* EDIT TASK MODAL */}

                {isOwnerOrAdmin && (
                    <EditTaskModal
                        open={Boolean(editingTask)}
                        task={editingTask}
                        teamId={teamId}
                        onClose={() => setEditingTask(null)}
                        onSave={handleSaveTask}
                    />
                )}
            </div>
        </div>
    );
}

// ----------------------------------------------------------
// STAT CARD
// ----------------------------------------------------------

function StatCard({ icon, label, value }) {
    return (
        <div className="flex items-center justify-between rounded-none border-2 border-[#131313] bg-white p-3.5 shadow-[3px_3px_0px_#131313]">
            <div>
                <p className="font-['Barlow_Condensed'] uppercase tracking-wider text-[11px] font-bold text-[#525252]">
                    {label}
                </p>
                <p className="mt-1 font-['Barlow_Condensed'] uppercase font-black text-2xl text-[#131313] leading-none">
                    {value}
                </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center border-2 border-[#131313] bg-[#EFEFEF] text-[#131313]">
                {icon}
            </div>
        </div>
    );
}

// ----------------------------------------------------------
// FILTER SELECT
// Options can be strings or { label, value } objects.
// ----------------------------------------------------------

function FilterSelect({
    value,
    onChange,
    options,
    placeholder,
}) {
    return (
        <div className="relative">
            <select
                value={value}
                onChange={(event) => onChange(event.target.value)}
                aria-label={placeholder}
                className="w-full appearance-none rounded-none border-2 border-[#131313] bg-[#EFEFEF] py-2 pl-3 pr-8 text-xs font-['Barlow_Condensed'] font-bold uppercase text-[#131313] outline-none transition focus:bg-white focus:border-[#0A3BFF]"
            >
                {options.map((option) => {
                    const normalized =
                        typeof option === "string"
                            ? { label: option, value: option }
                            : option;

                    return (
                        <option
                            key={normalized.value}
                            value={normalized.value}
                        >
                            {normalized.value === "All" && placeholder
                                ? placeholder
                                : normalized.label}
                        </option>
                    );
                })}
            </select>

            <ChevronDown
                size={14}
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#131313]"
            />
        </div>
    );
}

// ----------------------------------------------------------
// TASK CARD
// ----------------------------------------------------------

function TaskCard({
    task,
    userId,
    isOwnerOrAdmin,
    updating,
    deleting,
    onStatusChange,
    onEdit,
    onDelete,
    navigate,
}) {
    const status = normalizeStatus(task.status);
    const config = STATUS_CONFIG[status];
    const StatusIcon = config.icon;

    const priority = task.priority || "Medium";

    const ownTask =
        String(task.assigned_to) === String(userId);

    const canChangeStatus =
        isOwnerOrAdmin || ownTask;

    const overdue = isOverdue(task.due_date, status);
    const dueToday = isToday(task.due_date);

    const openTask = () => {
        if (!task.team_id || !task.project_id || !task.id) return;

        navigate(
            `/team/${task.team_id}/project/${task.project_id}/task/${task.id}`
        );
    };

    return (
        <article className="rounded-none border-2 border-[#131313] bg-white p-3.5 shadow-[2px_2px_0px_#131313] transition hover:shadow-[4px_4px_0px_#131313] hover:-translate-x-0.5 hover:-translate-y-0.5">
            {/* TITLE AND PRIORITY */}

            <div className="flex items-start justify-between gap-2">
                <button
                    type="button"
                    onClick={openTask}
                    className="min-w-0 text-left font-['Barlow_Condensed'] uppercase font-black text-base text-[#131313] transition hover:text-[#0A3BFF]"
                >
                    {task.title || "Untitled Task"}
                </button>

                <span
                    className={`shrink-0 rounded-none border border-[#131313] px-1.5 py-0.5 text-[9px] font-['Barlow_Condensed'] font-bold uppercase tracking-wider ${
                        PRIORITY_STYLES[priority] ||
                        PRIORITY_STYLES.Medium
                    }`}
                >
                    {priority}
                </span>
            </div>

            {/* DESCRIPTION */}

            {task.description && (
                <p className="mt-1 line-clamp-2 break-words font-['Instrument_Serif'] italic text-xs text-[#525252]">
                    {task.description}
                </p>
            )}

            {/* TASK ATTACHMENTS: visible to anyone who can view this task */}

            <TaskAttachments task={task} isOwnerOrAdmin={isOwnerOrAdmin} />

            {/* ASSIGNEE */}

            <div className="mt-3 flex items-center gap-2">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center border border-[#131313] bg-[#FF70C6] font-['Barlow_Condensed'] font-black text-xs text-[#131313]">
                    {(task.assigned_to_name || "U")
                        .charAt(0)
                        .toUpperCase()}
                </div>

                <span className="truncate font-['Barlow_Condensed'] uppercase text-xs font-bold text-[#525252]">
                    {task.assigned_to_name ||
                        (ownTask ? "ASSIGNED TO YOU" : "UNASSIGNED")}
                </span>
            </div>

            {/* DUE DATE */}

            <div className="mt-2 flex items-center gap-1.5 font-['Barlow_Condensed'] uppercase text-xs font-bold text-[#525252]">
                <Calendar
                    size={12}
                    className={
                        overdue
                            ? "shrink-0 text-[#FF5900]"
                            : "shrink-0 text-[#131313]"
                    }
                />

                <span
                    className={
                        overdue
                            ? "text-[#FF5900] underline"
                            : dueToday
                                ? "text-[#0A3BFF]"
                                : "text-[#525252]"
                    }
                >
                    {getDueDateLabel(task.due_date, status)}
                </span>
            </div>

            {/* STATUS CONTROL */}

            <div className="mt-3 border-t border-[#131313]/15 pt-2.5">
                <div className="relative">
                    <StatusIcon
                        size={13}
                        className={`pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 ${config.color}`}
                    />

                    <select
                        value={status}
                        disabled={!canChangeStatus || updating}
                        onChange={(event) =>
                            onStatusChange(task, event.target.value)
                        }
                        aria-label={`Change status for ${task.title}`}
                        className={`w-full appearance-none rounded-none border-2 border-[#131313] py-1 pl-7 pr-6 text-xs font-['Barlow_Condensed'] font-bold uppercase outline-none transition disabled:cursor-not-allowed disabled:opacity-70 ${config.badge}`}
                    >
                        {TASK_STATUSES.map((taskStatus) => (
                            <option
                                key={taskStatus}
                                value={taskStatus}
                            >
                                {taskStatus}
                            </option>
                        ))}
                    </select>

                    <ChevronDown
                        size={12}
                        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-current"
                    />
                </div>

                {updating && (
                    <p className="mt-1 font-['Barlow_Condensed'] uppercase text-[10px] text-[#525252]">
                        UPDATING STATUS...
                    </p>
                )}
            </div>

            {/* ADMIN/OWNER ACTIONS */}

            {isOwnerOrAdmin && (
                <div className="mt-2.5 flex items-center justify-end gap-1.5 border-t border-[#131313]/10 pt-2">
                    <button
                        type="button"
                        title="Edit task"
                        onClick={() => onEdit(task)}
                        className="inline-flex items-center gap-1 rounded-none border border-[#131313] bg-white px-2 py-1 text-[11px] font-['Barlow_Condensed'] font-bold uppercase tracking-wider text-[#131313] hover:bg-[#FDE38A] transition-colors"
                    >
                        <Pencil size={11} strokeWidth={2.5} />
                        EDIT
                    </button>

                    <button
                        type="button"
                        title="Delete task"
                        disabled={deleting}
                        onClick={() => onDelete(task)}
                        className="inline-flex items-center gap-1 rounded-none border border-[#131313] bg-white px-2 py-1 text-[11px] font-['Barlow_Condensed'] font-bold uppercase tracking-wider text-[#131313] hover:bg-[#FF70C6] transition-colors disabled:opacity-50"
                    >
                        <Trash2 size={11} strokeWidth={2.5} />
                        {deleting ? "DELETING..." : "DELETE"}
                    </button>
                </div>
            )}
        </article>
    );
}

// ----------------------------------------------------------
// TASK ATTACHMENTS
// Uses the documented file endpoints:
// GET    /files/tasks/:taskId
// POST   /files
// DELETE /files/:fileId
// ----------------------------------------------------------

async function openTaskFile(file) {
    const previewWindow = window.open("about:blank", "_blank");
    if (previewWindow) previewWindow.opener = null;

    try {
        const { data } = await api.get(`/files/${file.id}/content`, {
            responseType: "blob",
        });
        const objectUrl = URL.createObjectURL(data);

        if (previewWindow) {
            previewWindow.location.href = objectUrl;
        } else {
            const link = document.createElement("a");
            link.href = objectUrl;
            link.download = file.original_name || "attachment";
            link.click();
        }

        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    } catch (error) {
        previewWindow?.close();
        toast.error(error?.response?.data?.message ?? "Unable to open this file.");
    }
}

function formatFileSize(bytes) {
    const size = Number(bytes);
    if (!Number.isFinite(size) || size <= 0) return null;
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    if (size < 1024 * 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(1)} MB`;
    return `${(size / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

function TaskAttachments({ task, isOwnerOrAdmin }) {
    const [files, setFiles] = useState([]);
    const [loadingFiles, setLoadingFiles] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [deletingFileId, setDeletingFileId] = useState(null);
    const [fileInputKey, setFileInputKey] = useState(0);

    const fetchTaskFiles = useCallback(async () => {
        if (!task?.id) {
            setFiles([]);
            setLoadingFiles(false);
            return;
        }

        try {
            setLoadingFiles(true);
            const response = await api.get(`/files/tasks/${task.id}`);
            const payload = response?.data?.data ?? response?.data ?? {};
            setFiles(Array.isArray(payload.files) ? payload.files : []);
        } catch (error) {
            console.error("FETCH TASK FILES ERROR:", error);
            setFiles([]);
        } finally {
            setLoadingFiles(false);
        }
    }, [task]);

    useEffect(() => {
        fetchTaskFiles();
    }, [fetchTaskFiles]);

    const handleUpload = async (event) => {
        const selectedFiles = Array.from(event.target.files || []);
        if (selectedFiles.length === 0) return;

        if (!task?.project_id || !task?.id) {
            toast.error("This task is missing its project information.");
            setFileInputKey((key) => key + 1);
            return;
        }

        const tooLarge = selectedFiles.find((file) => file.size > 10 * 1024 * 1024);
        if (tooLarge) {
            toast.error(`"${tooLarge.name}" exceeds the 10 MB file limit.`);
            setFileInputKey((key) => key + 1);
            return;
        }

        try {
            setUploading(true);

            for (const file of selectedFiles) {
                const formData = new FormData();
                formData.append("file", file);
                formData.append("projectId", String(task.project_id));
                formData.append("taskId", String(task.id));

                await api.post("/files", formData, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
            }

            toast.success(
                selectedFiles.length === 1
                    ? "File attached to task."
                    : "Files attached to task."
            );
            await fetchTaskFiles();
        } catch (error) {
            console.error("UPLOAD TASK FILE ERROR:", error);
            toast.error(
                error?.response?.data?.message ??
                "Failed to upload file. Check the 10 MB limit and your permissions."
            );
        } finally {
            setUploading(false);
            setFileInputKey((key) => key + 1);
        }
    };

    const handleDelete = async (file) => {
        if (!isOwnerOrAdmin || !file?.id) return;

        const confirmed = window.confirm(
            `Delete "${file.original_name || "this file"}"?`
        );
        if (!confirmed) return;

        try {
            setDeletingFileId(file.id);
            await api.delete(`/files/${file.id}`);
            setFiles((current) =>
                current.filter((item) => String(item.id) !== String(file.id))
            );
            toast.success("File deleted.");
        } catch (error) {
            console.error("DELETE TASK FILE ERROR:", error);
            toast.error(
                error?.response?.data?.message ?? "Failed to delete file."
            );
        } finally {
            setDeletingFileId(null);
        }
    };

    if (loadingFiles && files.length === 0) {
        return (
            <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-400">
                <RefreshCw size={12} className="animate-spin" />
                Loading task files...
            </div>
        );
    }

    if (files.length === 0 && !isOwnerOrAdmin) return null;

    return (
        <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2 text-xs font-semibold text-slate-700">
                    <FileText size={15} className="shrink-0 text-indigo-600" />
                    <span>Task files</span>
                    <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] text-slate-500">
                        {files.length}
                    </span>
                </div>

                {isOwnerOrAdmin && (
                    <label
                        className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 ${
                            uploading ? "pointer-events-none opacity-50" : ""
                        }`}
                    >
                        <Paperclip size={13} />
                        {uploading ? "Uploading..." : "Attach"}
                        <input
                            key={fileInputKey}
                            type="file"
                            multiple
                            className="hidden"
                            disabled={uploading}
                            onChange={handleUpload}
                            aria-label="Attach files to task"
                        />
                    </label>
                )}
            </div>

            {files.length > 0 ? (
                <ul className="space-y-2">
                    {files.map((file) => {
                        const sizeLabel = formatFileSize(file.size);
                        const fileName = file.original_name || file.filename || "Task attachment";

                        return (
                            <li
                                key={file.id}
                                className="flex min-w-0 items-center gap-2"
                            >
                                <FileText size={14} className="shrink-0 text-slate-400" />

                                <div className="min-w-0 flex-1">
                                    {file.id ? (
                                        <button
                                            type="button"
                                            onClick={() => openTaskFile(file)}
                                            title={`Open ${fileName}`}
                                            className="block truncate text-xs font-medium text-indigo-600 hover:text-indigo-800 hover:underline"
                                        >
                                            {fileName}
                                        </button>
                                    ) : (
                                        <span className="block truncate text-xs font-medium text-slate-600">
                                            {fileName}
                                        </span>
                                    )}

                                    <span className="block text-[10px] text-slate-400">
                                        {[
                                            sizeLabel,
                                            file.uploader_name ? `Uploaded by ${file.uploader_name}` : null,
                                        ].filter(Boolean).join(" · ") || file.mime_type || "File"}
                                    </span>
                                </div>

                                {file.id && (
                                    <button
                                        type="button"
                                        onClick={() => openTaskFile(file)}
                                        aria-label={`Open ${fileName}`}
                                        title="Open file"
                                        className="shrink-0 rounded-md p-1.5 text-slate-500 hover:bg-white hover:text-indigo-600"
                                    >
                                        <Download size={14} />
                                    </button>
                                )}

                                {isOwnerOrAdmin && (
                                    <button
                                        type="button"
                                        disabled={String(deletingFileId) === String(file.id)}
                                        onClick={() => handleDelete(file)}
                                        aria-label={`Delete ${fileName}`}
                                        title="Delete file"
                                        className="shrink-0 rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                )}
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <p className="text-xs text-slate-400">
                    No files attached to this task yet.
                </p>
            )}

            <p className="mt-2 text-[10px] text-slate-400">
                Maximum file size: 10 MB per file.
            </p>
        </div>
    );
}

// ----------------------------------------------------------
// STATUS NORMALIZATION
// ----------------------------------------------------------

function normalizeStatus(status) {
    const normalized = String(status || "")
        .trim()
        .toLowerCase();

    if (normalized === "completed" || normalized === "complete") {
        return "Completed";
    }

    if (
        normalized === "in progress" ||
        normalized === "in_progress" ||
        normalized === "in-progress"
    ) {
        return "In Progress";
    }

    return "Todo";
}

// ----------------------------------------------------------
// DATE HELPERS
// ----------------------------------------------------------

function getDateOnly(date) {
    if (!date) return null;

    const dateOnly = String(date).slice(0, 10);
    const parsed = new Date(`${dateOnly}T00:00:00`);

    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function isOverdue(date, status) {
    if (!date || normalizeStatus(status) === "Completed") {
        return false;
    }

    const dueDate = getDateOnly(date);

    if (!dueDate) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return dueDate < today;
}

function isToday(date) {
    if (!date) return false;

    const dueDate = getDateOnly(date);

    if (!dueDate) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return dueDate.getTime() === today.getTime();
}

function getDueDateLabel(date, status) {
    if (!date) return "No due date";

    if (isOverdue(date, status)) return "Overdue";

    if (isToday(date)) return "Due today";

    const dueDate = getDateOnly(date);

    if (!dueDate) return "Invalid date";

    return dueDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}