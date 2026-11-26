import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import useAuthStore from "../store/authStore";
import { getTeamMembers } from "../api/team";

import {
    ArrowLeft,
    FolderOpen,
    CheckCircle2,
    Clock3,
    ListTodo,
    Plus,
    Circle,
    Flag,
    CalendarDays,
    UserRound,
    Users,
    Pencil,
    Video,
} from "lucide-react";

import { getProjectsByTeam, updateProject } from "../api/project";

import {
    createTask,
    getTasksByProject,
    updateTaskById,
    deleteTaskById,
} from "../api/task";

import CreateTaskModal from "../components/tasks/CreateTaskModal";
import TaskDetailsModal from "../components/tasks/TaskDetailsModal";
import EditTaskModal from "../components/tasks/EditTaskModal";
import ProjectMembersModal from "../components/projects/ProjectMembersModal";
import EditProjectModal from "../components/projects/EditProjectModal";
import VideoCallModal from "../components/video/VideoCallModal";

const getTaskStatus = (task) => {
    if (!task) return "Todo";

    const possibleStatus =
        task.status ??
        task.statusName ??
        task.status_name ??
        task.taskStatus ??
        task.task_status ??
        task.currentStatus ??
        task.current_status ??
        task.statusLabel ??
        task.status_label ??
        task.statusValue ??
        task.status_value;

    if (possibleStatus && typeof possibleStatus === "object") {
        return (
            possibleStatus.name ??
            possibleStatus.label ??
            possibleStatus.status ??
            possibleStatus.value ??
            "Todo"
        );
    }

    if (
        possibleStatus !== undefined &&
        possibleStatus !== null &&
        String(possibleStatus).trim() !== ""
    ) {
        return String(possibleStatus);
    }

    return "Todo";
};

const formatTaskStatus = (status) => {
    if (!status) return "Todo";

    const value = String(status)
        .trim()
        .toLowerCase()
        .replace(/-/g, " ")
        .replace(/_/g, " ")
        .replace(/\s+/g, " ");

    if (["todo", "to do", "pending"].includes(value)) {
        return "Todo";
    }

    if (["in progress", "progress"].includes(value)) {
        return "In Progress";
    }

    if (["review", "in review"].includes(value)) {
        return "Review";
    }

    if (["completed", "complete", "done"].includes(value)) {
        return "Completed";
    }

    if (["cancelled", "canceled"].includes(value)) {
        return "Cancelled";
    }

    return String(status);
};

const toBackendStatus = (status) => {
    const normalized = formatTaskStatus(status);

    switch (normalized) {
        case "Todo":
            return "Todo";
        case "In Progress":
            return "In Progress";
        case "Review":
            return "Review";
        case "Completed":
            return "Completed";
        case "Cancelled":
            return "Todo";
        default:
            return "Todo";
    }
};

export default function ProjectDetails() {
    const { teamId, projectId } = useParams();
    const navigate = useNavigate();
    const user = useAuthStore((state) => state.user);

    const [currentUserRole, setCurrentUserRole] = useState("Member");
    const [teamMembers, setTeamMembers] = useState([]);
    const [creatingTask, setCreatingTask] = useState(false);
    const [project, setProject] = useState(null);
    const [loadingProject, setLoadingProject] = useState(true);

    const [tasks, setTasks] = useState([]);
    const [loadingTasks, setLoadingTasks] = useState(true);

    const [showTaskModal, setShowTaskModal] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);
    const [editingTask, setEditingTask] = useState(null);
    const [showEditTaskModal, setShowEditTaskModal] = useState(false);
    const [deletingTask, setDeletingTask] = useState(false);

    const [showProjectMembersModal, setShowProjectMembersModal] =
        useState(false);
    const [showEditProjectModal, setShowEditProjectModal] = useState(false);
    const [showVideoModal, setShowVideoModal] = useState(false);
    const [savingProject, setSavingProject] = useState(false);

    const canCreateTask = ["owner", "admin"].includes(
        String(currentUserRole || "").trim().toLowerCase()
    );

    const fetchProject = async () => {
        try {
            setLoadingProject(true);

            const response = await getProjectsByTeam(teamId);

            const projects =
                response?.projects ??
                response?.data?.projects ??
                response?.data ??
                response ??
                [];

            const foundProject = Array.isArray(projects)
                ? projects.find(
                      (item) => String(item.id) === String(projectId)
                  )
                : null;

            if (!foundProject) {
                toast.error("Project not found");
                navigate(`/team/${teamId}`);
                return;
            }

            setProject(foundProject);
        } catch (err) {
            console.error("FETCH PROJECT ERROR:", err);
            toast.error(
                err?.response?.data?.message ||
                    "Failed to load project."
            );
        } finally {
            setLoadingProject(false);
        }
    };

    const fetchTasks = async () => {
        try {
            setLoadingTasks(true);

            const response = await getTasksByProject(projectId);

            const taskList =
                response?.tasks ??
                response?.data?.tasks ??
                response?.data ??
                response ??
                [];

            setTasks(Array.isArray(taskList) ? taskList : []);
        } catch (err) {
            console.error("FETCH TASKS ERROR:", err);
            toast.error(
                err?.response?.data?.message ||
                    "Failed to load tasks."
            );
        } finally {
            setLoadingTasks(false);
        }
    };

    const fetchCurrentUserRole = async () => {
        try {
            const response = await getTeamMembers(teamId);
            const members =
                response?.members ??
                response?.data?.members ??
                response?.data ??
                response ??
                [];

            const memberList = Array.isArray(members) ? members : [];
            setTeamMembers(memberList);

            const currentUser = memberList.find((member) =>
                String(member.id ?? member.user_id ?? member.userId ?? member.user?.id) ===
                String(user?.id)
            );

            setCurrentUserRole(currentUser?.role || "Member");
        } catch (err) {
            console.error("FETCH CURRENT USER ROLE ERROR:", err);
            // Fail closed: if the role cannot be confirmed, hide restricted actions.
            setTeamMembers([]);
            setCurrentUserRole("Member");
        }
    };

    useEffect(() => {
        if (!teamId || !projectId) return;

        fetchProject();
        fetchTasks();
        fetchCurrentUserRole();
    }, [teamId, projectId, user?.id]);

    const handleUpdateProject = async (data) => {
        if (!project?.id) {
            toast.error("Project ID is missing.");
            return;
        }

        try {
            setSavingProject(true);

            const name = data.name?.trim();
            const description = data.description?.trim() || "";

            const response = await updateProject(Number(project.id), {
                name,
                description,
            });

            const updatedProject =
                response?.project ??
                response?.data?.project ??
                response?.data ??
                null;

            setProject((current) => ({
                ...current,
                ...(updatedProject || {}),
                name,
                description,
            }));

            setShowEditProjectModal(false);
            toast.success("Project updated successfully!");

            await fetchProject();
        } catch (err) {
            console.error("UPDATE PROJECT ERROR:", err);
            toast.error(
                err?.response?.data?.message ||
                    err?.message ||
                    "Failed to update project."
            );
            throw err;
        } finally {
            setSavingProject(false);
        }
    };

    const handleCreateTask = async (data) => {
        if (!canCreateTask) {
            toast.error("Only project owners and admins can create tasks.");
            return;
        }

        try {
            setCreatingTask(true);

            const newTaskData = {
                projectId: Number(data.projectId || projectId),
                title: data.title?.trim(),
                description: data.description?.trim() || "",
                priority: data.priority || "Medium",
                assignedTo: data.assignedTo ? Number(data.assignedTo) : null,
                dueDate: data.dueDate || null,
            };

            await createTask(newTaskData);

            toast.success("Task created successfully!");
            setShowTaskModal(false);

            await fetchTasks();
        } catch (err) {
            console.error("CREATE TASK ERROR:", err);
            toast.error(
                err?.response?.data?.message ||
                    "Failed to create task."
            );
            throw err;
        } finally {
            setCreatingTask(false);
        }
    };

    const handleOpenTask = (task) => {
        setSelectedTask({
            ...task,
            status: formatTaskStatus(getTaskStatus(task)),
        });
    };

    const handleEditTask = (task) => {
        if (!task) return;

        setSelectedTask(null);
        setEditingTask({
            ...task,
            status: formatTaskStatus(getTaskStatus(task)),
        });
        setShowEditTaskModal(true);
    };

    const handleSaveTask = async (data) => {
        if (!editingTask?.id) {
            toast.error("Task ID is missing.");
            return;
        }

        try {
            const updateData = {
                title: data.title?.trim(),
                description: data.description?.trim() || "",
                priority: data.priority || "Medium",
                status: toBackendStatus(data.status),
                assignedTo: data.assignedTo
                    ? Number(data.assignedTo)
                    : null,
                dueDate: data.dueDate || null,
            };

            await updateTaskById(editingTask.id, updateData);
            await fetchTasks();

            toast.success("Task updated successfully!");

            setShowEditTaskModal(false);
            setEditingTask(null);
            setSelectedTask(null);
        } catch (err) {
            console.error("UPDATE TASK ERROR:", err);
            toast.error(
                err?.response?.data?.message ||
                    "Failed to update task."
            );
            throw err;
        }
    };

    const handleDeleteTask = async (task) => {
        if (!task?.id) {
            toast.error("Task ID is missing.");
            return;
        }

        try {
            setDeletingTask(true);

            await deleteTaskById(task.id);

            toast.success("Task deleted successfully!");
            setSelectedTask(null);

            await fetchTasks();
        } catch (err) {
            console.error("DELETE TASK ERROR:", err);
            toast.error(
                err?.response?.data?.message ||
                    "Failed to delete task."
            );
            throw err;
        } finally {
            setDeletingTask(false);
        }
    };

    const handleCloseEdit = () => {
        setShowEditTaskModal(false);
        setEditingTask(null);
    };

    const openChat = () => {
        navigate(`/team/${teamId}/project/${projectId}/chat`);
    };

    if (loadingProject) {
        return (
            <div className="flex min-h-full items-center justify-center bg-transparent px-4 py-16">
                <div className="text-center">
                    <div className="mx-auto h-8 w-8 animate-spin border-4 border-[#131313] border-t-[#0A3BFF]" />
                    <p className="mt-3 font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252]">
                        LOADING PROJECT...
                    </p>
                </div>
            </div>
        );
    }

    if (!project) return null;

    const projectStatus = project.status || "Active";
    const isProjectCompleted =
        String(projectStatus).toLowerCase() === "completed";

    const totalTasks = tasks.length;

    const completedTasks = tasks.filter(
        (task) =>
            formatTaskStatus(getTaskStatus(task)) === "Completed"
    ).length;

    const inProgressTasks = tasks.filter(
        (task) =>
            formatTaskStatus(getTaskStatus(task)) === "In Progress"
    ).length;

    const githubRepository =
        project.github_repository ||
        project.githubRepository ||
        project.github_url ||
        "";

    const projectStatusClass = isProjectCompleted
        ? "bg-[#0A3BFF] text-white"
        : String(projectStatus).toLowerCase() === "planning"
          ? "bg-[#FDE38A] text-[#131313]"
          : "bg-[#FF70C6] text-[#131313]";

    return (
        <div className="min-h-full bg-transparent px-0 pb-6 pt-0 text-[#131313]">
            <div className="mx-auto w-full">
                {/* Back navigation */}
                <button
                    type="button"
                    onClick={() => navigate(`/team/${teamId}`)}
                    className="mb-6 inline-flex items-center gap-2 rounded-none border-2 border-[#131313] bg-white px-3 py-1.5 font-['Barlow_Condensed'] font-bold uppercase tracking-wider text-xs text-[#131313] transition hover:bg-[#131313] hover:text-white shadow-[2px_2px_0px_#131313]"
                >
                    <ArrowLeft size={14} strokeWidth={2.5} />
                    BACK TO WORKSPACE
                </button>

                {/* Project header */}
                <section className="rounded-none border-2 border-[#131313] bg-white p-6 shadow-[4px_4px_0px_#131313]">
                    <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
                        <div className="flex min-w-0 items-start gap-4">
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center border-2 border-[#131313] bg-[#0A3BFF] text-white shadow-[2px_2px_0px_#131313]">
                                <FolderOpen
                                    size={28}
                                    strokeWidth={2.5}
                                />
                            </div>

                            <div className="min-w-0 pt-0.5">
                                <p className="font-['Barlow_Condensed'] uppercase tracking-widest text-xs font-bold text-[#525252]">
                                    PROJECT
                                </p>

                                <h1 className="mt-1 break-words font-['Barlow_Condensed'] uppercase font-black tracking-tight text-[#131313] text-3xl sm:text-4xl leading-none">
                                    {project.name}
                                </h1>

                                <p className="mt-2 break-words font-['Instrument_Serif'] italic text-base text-[#525252]">
                                    {project.description || "No description"}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            {["owner", "admin"].includes(
                                String(currentUserRole).trim().toLowerCase()
                            ) && (
                                <button
                                    type="button"
                                    onClick={() => setShowEditProjectModal(true)}
                                    className="inline-flex items-center justify-center gap-1.5 rounded-none border-2 border-[#131313] bg-white px-3 py-2 text-xs font-['Barlow_Condensed'] font-bold uppercase tracking-wider text-[#131313] shadow-[2px_2px_0px_#131313] hover:bg-[#FDE38A] transition-colors"
                                >
                                    <Pencil size={14} strokeWidth={2.5} />
                                    EDIT
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={() =>
                                    setShowProjectMembersModal(true)
                                }
                                className="inline-flex items-center justify-center gap-1.5 rounded-none border-2 border-[#131313] bg-white px-3 py-2 text-xs font-['Barlow_Condensed'] font-bold uppercase tracking-wider text-[#131313] shadow-[2px_2px_0px_#131313] hover:bg-[#FF70C6] transition-colors"
                            >
                                <Users size={14} strokeWidth={2.5} />
                                MEMBERS
                            </button>

                            <button
                                type="button"
                                onClick={() => setShowVideoModal(true)}
                                className="inline-flex items-center justify-center gap-1.5 rounded-none border-2 border-[#131313] bg-[#0A3BFF] px-3.5 py-2 text-xs font-['Barlow_Condensed'] font-bold uppercase tracking-wider text-white shadow-[2px_2px_0px_#131313] hover:bg-[#131313] transition-colors"
                            >
                                <Video size={14} strokeWidth={2.5} />
                                VIDEO CALL
                            </button>

                            <button
                                type="button"
                                onClick={openChat}
                                className="inline-flex items-center justify-center gap-1.5 rounded-none border-2 border-[#131313] bg-[#131313] px-3.5 py-2 text-xs font-['Barlow_Condensed'] font-bold uppercase tracking-wider text-white shadow-[2px_2px_0px_#131313] hover:bg-[#0A3BFF] transition-colors"
                            >
                                PROJECT CHAT →
                            </button>

                            {githubRepository ? (
                                <a
                                    href={githubRepository}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center rounded-none border-2 border-[#131313] bg-white px-3 py-2 text-xs font-['Barlow_Condensed'] font-bold uppercase tracking-wider text-[#131313] shadow-[2px_2px_0px_#131313] hover:bg-[#EFEFEF] transition-colors"
                                >
                                    GITHUB REPO ↗
                                </a>
                            ) : null}

                            <span
                                className={`inline-flex items-center rounded-none border-2 border-[#131313] px-3 py-1.5 text-xs font-['Barlow_Condensed'] font-bold uppercase tracking-wider shadow-[2px_2px_0px_#131313] ${projectStatusClass}`}
                            >
                                {projectStatus}
                            </span>
                        </div>
                    </div>
                </section>

                {/* Task statistics */}
                <section className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="flex items-center justify-between rounded-none border-2 border-[#131313] bg-white p-4 shadow-[4px_4px_0px_#131313]">
                        <div>
                            <p className="font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252]">
                                TOTAL TASKS
                            </p>
                            <p className="mt-1 font-['Barlow_Condensed'] uppercase font-black text-3xl text-[#131313] leading-none">
                                {totalTasks}
                            </p>
                        </div>
                        <div className="flex h-11 w-11 items-center justify-center border-2 border-[#131313] bg-[#0A3BFF] text-white shadow-[2px_2px_0px_#131313]">
                            <ListTodo size={20} strokeWidth={2.5} />
                        </div>
                    </div>

                    <div className="flex items-center justify-between rounded-none border-2 border-[#131313] bg-white p-4 shadow-[4px_4px_0px_#131313]">
                        <div>
                            <p className="font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252]">
                                COMPLETED
                            </p>
                            <p className="mt-1 font-['Barlow_Condensed'] uppercase font-black text-3xl text-[#131313] leading-none">
                                {completedTasks}
                            </p>
                        </div>
                        <div className="flex h-11 w-11 items-center justify-center border-2 border-[#131313] bg-[#FF70C6] text-[#131313] shadow-[2px_2px_0px_#131313]">
                            <CheckCircle2 size={20} strokeWidth={2.5} />
                        </div>
                    </div>

                    <div className="flex items-center justify-between rounded-none border-2 border-[#131313] bg-white p-4 shadow-[4px_4px_0px_#131313]">
                        <div>
                            <p className="font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252]">
                                IN PROGRESS
                            </p>
                            <p className="mt-1 font-['Barlow_Condensed'] uppercase font-black text-3xl text-[#131313] leading-none">
                                {inProgressTasks}
                            </p>
                        </div>
                        <div className="flex h-11 w-11 items-center justify-center border-2 border-[#131313] bg-[#FF5900] text-white shadow-[2px_2px_0px_#131313]">
                            <Clock3 size={20} strokeWidth={2.5} />
                        </div>
                    </div>
                </section>

                {/* Tasks */}
                <section className="mt-6 rounded-none border-2 border-[#131313] bg-white shadow-[4px_4px_0px_#131313]">
                    <div className="flex flex-col gap-4 border-b-2 border-[#131313] bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-baseline gap-2">
                            <h2 className="font-['Barlow_Condensed'] uppercase font-black text-2xl text-[#131313] tracking-tight">
                                TASKS
                            </h2>
                            <span className="font-['Instrument_Serif'] italic text-base text-[#525252]">
                                ({tasks.length})
                            </span>
                        </div>

                        {canCreateTask && (
                            <button
                                type="button"
                                onClick={() => setShowTaskModal(true)}
                                className="ef-split-btn ef-split-btn-primary"
                            >
                                <span className="ef-label text-xs">CREATE TASK</span>
                                <span className="ef-icon">
                                    <Plus size={15} strokeWidth={2.5} />
                                </span>
                            </button>
                        )}
                    </div>

                    {loadingTasks && (
                        <div className="flex min-h-48 flex-col items-center justify-center p-10">
                            <div className="h-8 w-8 animate-spin border-4 border-[#131313] border-t-[#0A3BFF]" />
                            <p className="mt-3 font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252]">
                                LOADING TASKS...
                            </p>
                        </div>
                    )}

                    {!loadingTasks && tasks.length === 0 && (
                        <div className="flex min-h-56 flex-col items-center justify-center p-10 text-center">
                            <div className="flex h-12 w-12 items-center justify-center border-2 border-[#131313] bg-[#FDE38A] text-[#131313] shadow-[2px_2px_0px_#131313]">
                                <ListTodo
                                    size={24}
                                    strokeWidth={2.5}
                                />
                            </div>
                            <h3 className="mt-4 font-['Barlow_Condensed'] uppercase font-black text-xl text-[#131313]">
                                NO TASKS YET
                            </h3>
                            <p className="mt-1 font-['Instrument_Serif'] italic text-sm text-[#525252]">
                                {canCreateTask
                                    ? "Create a task to start organizing the sprint."
                                    : "No tasks have been added to this project yet."}
                            </p>
                            {canCreateTask && (
                                <button
                                    type="button"
                                    onClick={() => setShowTaskModal(true)}
                                    className="ef-split-btn ef-split-btn-primary mt-4"
                                >
                                    <span className="ef-label">CREATE TASK</span>
                                    <span className="ef-icon">
                                        <Plus size={15} strokeWidth={2.5} />
                                    </span>
                                </button>
                            )}
                        </div>
                    )}

                    {!loadingTasks && tasks.length > 0 && (
                        <div className="space-y-3 p-4 sm:p-5">
                            {tasks.map((task) => {
                                const taskStatus = formatTaskStatus(
                                    getTaskStatus(task)
                                );
                                const taskPriority = task.priority || "Medium";
                                const completed = taskStatus === "Completed";
                                const inProgress =
                                    taskStatus === "In Progress";
                                const review = taskStatus === "Review";
                                const dueDate =
                                    task.dueDate || task.due_date || "";
                                const assignedToName =
                                    task.assigned_to_name ||
                                    task.assignedToName ||
                                    "";

                                return (
                                    <div
                                        key={task.id}
                                        role="button"
                                        tabIndex={0}
                                        onClick={() => handleOpenTask(task)}
                                        onKeyDown={(event) => {
                                            if (
                                                event.key === "Enter" ||
                                                event.key === " "
                                            ) {
                                                event.preventDefault();
                                                handleOpenTask(task);
                                            }
                                        }}
                                        className="group flex w-full cursor-pointer flex-col gap-3 rounded-none border-2 border-[#131313] bg-[#EFEFEF] p-3 text-left transition hover:bg-[#FDE38A]/30 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div
                                                className={`flex h-9 w-9 shrink-0 items-center justify-center border-2 border-[#131313] ${
                                                    completed
                                                        ? "bg-[#0A3BFF] text-white"
                                                        : inProgress
                                                          ? "bg-[#FF5900] text-white"
                                                          : review
                                                            ? "bg-[#FF70C6] text-[#131313]"
                                                            : "bg-white text-[#131313]"
                                                }`}
                                            >
                                                {completed ? (
                                                    <CheckCircle2
                                                        size={18}
                                                        strokeWidth={2.5}
                                                    />
                                                ) : (
                                                    <Circle
                                                        size={18}
                                                        strokeWidth={2.5}
                                                    />
                                                )}
                                            </div>

                                            <div className="min-w-0">
                                                <h3 className="truncate font-['Barlow_Condensed'] uppercase font-black text-lg text-[#131313] group-hover:text-[#0A3BFF]">
                                                    {task.title ||
                                                        task.name ||
                                                        "Untitled Task"}
                                                </h3>
                                                <p className="truncate font-['Instrument_Serif'] italic text-xs text-[#525252]">
                                                    {task.description ||
                                                        "No description"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end">
                                            <span
                                                className={`inline-flex items-center rounded-none border border-[#131313] px-2 py-0.5 text-[10px] font-['Barlow_Condensed'] font-bold uppercase tracking-wider ${
                                                    taskPriority === "Urgent"
                                                        ? "bg-[#FF5900] text-white"
                                                        : taskPriority === "High"
                                                          ? "bg-[#FF70C6] text-[#131313]"
                                                          : "bg-white text-[#131313]"
                                                }`}
                                            >
                                                <Flag
                                                    size={11}
                                                    className="mr-1"
                                                />
                                                {taskPriority}
                                            </span>

                                            <span
                                                className={`inline-flex items-center rounded-none border border-[#131313] px-2 py-0.5 text-[10px] font-['Barlow_Condensed'] font-bold uppercase tracking-wider ${
                                                    completed
                                                        ? "bg-[#0A3BFF] text-white"
                                                        : inProgress
                                                          ? "bg-[#FF5900] text-white"
                                                          : review
                                                            ? "bg-[#FF70C6] text-[#131313]"
                                                            : "bg-white text-[#131313]"
                                                }`}
                                            >
                                                {taskStatus}
                                            </span>

                                            {assignedToName && (
                                                <span className="inline-flex max-w-[150px] items-center gap-1.5 truncate text-xs font-['Barlow_Condensed'] font-bold uppercase text-[#525252]">
                                                    <UserRound
                                                        size={12}
                                                        className="shrink-0 text-[#131313]"
                                                    />
                                                    <span className="truncate">
                                                        {assignedToName}
                                                    </span>
                                                </span>
                                            )}

                                            {dueDate && (
                                                <span className="inline-flex items-center gap-1.5 text-xs font-['Barlow_Condensed'] font-bold uppercase text-[#525252]">
                                                    <CalendarDays size={12} />
                                                    {dueDate}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>

            {/* Create task modal */}
            <CreateTaskModal
                open={showTaskModal && canCreateTask}
                onClose={() => setShowTaskModal(false)}
                onCreate={handleCreateTask}
                projects={project ? [project] : []}
                members={teamMembers}
                initialProjectId={projectId || ""}
                loading={creatingTask}
            />

            {/* Task details modal */}
            <TaskDetailsModal
                task={selectedTask}
                onClose={() => setSelectedTask(null)}
                onEdit={handleEditTask}
                onDelete={handleDeleteTask}
                deletingTask={deletingTask}
            />

            {/* Edit task modal */}
            <EditTaskModal
                open={showEditTaskModal}
                task={editingTask}
                teamId={teamId}
                onClose={handleCloseEdit}
                onSave={handleSaveTask}
            />

            {/* Edit project modal */}
            <EditProjectModal
                open={showEditProjectModal}
                project={project}
                onClose={() => setShowEditProjectModal(false)}
                onUpdate={handleUpdateProject}
                loading={savingProject}
            />

            {/* Project members modal */}
            <ProjectMembersModal
                open={showProjectMembersModal}
                onClose={() => setShowProjectMembersModal(false)}
                projectId={projectId}
                teamId={teamId}
            />

            {/* Video call modal */}
            <VideoCallModal
                open={showVideoModal}
                onClose={() => setShowVideoModal(false)}
                projectId={projectId}
                projectName={project?.name || "Project Room"}
                currentUser={user}
            />
        </div>
    );
}