
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import useAuthStore from "../store/authStore";

import {
    getMyProjectChats,
    createProject,
    updateProject,
    deleteProject,
} from "../api/project";

import {
    getTeamMembers,
    addTeamMember,
    removeTeamMember,
    makeMemberAdmin,
    removeAdminRole,
} from "../api/team";

import { getTeamActivity } from "../api/activity";

import TeamActivityCard from "../components/dashboard/TeamActivityCard";
import CreateProjectModal from "../components/projects/CreateProjectModal";
import EditProjectModal from "../components/projects/EditProjectModal";
import AddTeamMemberModal from "../components/teams/AddTeamMemberModal";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import StatsCards from "../components/dashboard/StatsCards";
import ProjectsCard from "../components/projects/ProjectsCard";
import TeamMembersCard from "../components/dashboard/TeamMembersCard";
import ConfirmActionModal from "../components/common/ConfirmActionModal";

export default function Dashboard() {
    const navigate = useNavigate();
    const { teamId } = useParams();
    const user = useAuthStore((state) => state.user);

    const [projects, setProjects] = useState([]);
    const [loadingProjects, setLoadingProjects] = useState(true);

    const [activities, setActivities] = useState([]);
    const [loadingActivities, setLoadingActivities] = useState(true);

    const [showEditProjectModal, setShowEditProjectModal] = useState(false);
    const [editingProject, setEditingProject] = useState(null);

    const [members, setMembers] = useState([]);
    const [loadingMembers, setLoadingMembers] = useState(true);

    const [showProjectModal, setShowProjectModal] = useState(false);
    const [showAddMemberModal, setShowAddMemberModal] = useState(false);
    const [addingMember, setAddingMember] = useState(false);

    const [updatingUserId, setUpdatingUserId] = useState(null);
    const [confirmAction, setConfirmAction] = useState(null);
    const [confirmLoading, setConfirmLoading] = useState(false);

    const [deletingProjectId, setDeletingProjectId] = useState(null);

    // Load projects
    const fetchProjects = async () => {
        try {
            setLoadingProjects(true);

            const response = await getMyProjectChats(teamId);

            const projectList =
                response?.projects ??
                response?.data?.projects ??
                response?.data ??
                response ??
                [];

            setProjects(Array.isArray(projectList) ? projectList : []);
        } catch (err) {
            console.error("FETCH PROJECTS ERROR:", err);
            setProjects([]);

            toast.error(
                err?.response?.data?.message ||
                    "Failed to load projects."
            );
        } finally {
            setLoadingProjects(false);
        }
    };

    // Load team members
    const fetchMembers = async () => {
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
        } catch (err) {
            console.error("FETCH MEMBERS ERROR:", err);
            setMembers([]);

            toast.error(
                err?.response?.data?.message ||
                    "Failed to load team members."
            );
        } finally {
            setLoadingMembers(false);
        }
    };

    // Load team activities
    const fetchActivities = async () => {
        try {
            setLoadingActivities(true);

            const response = await getTeamActivity(teamId);

            const activityList =
                response?.activities ??
                response?.data?.activities ??
                response?.data ??
                response ??
                [];

            setActivities(
                Array.isArray(activityList) ? activityList : []
            );
        } catch (err) {
            console.error("FETCH TEAM ACTIVITY ERROR:", err);
            setActivities([]);
        } finally {
            setLoadingActivities(false);
        }
    };

    // Initial load
    useEffect(() => {
        if (!teamId) return;

        fetchProjects();
        fetchMembers();
        fetchActivities();
    }, [teamId]);

    // Create project
    const handleCreateProject = async (data) => {
        try {
            await createProject({
                teamId: Number(teamId),
                name: data.name,
                description: data.description,
                githubRepository: data.githubUrl
            });

           

            toast.success("Project created successfully!");
            setShowProjectModal(false);

            await fetchProjects();
            await fetchActivities();
        } catch (err) {
            console.error("CREATE PROJECT ERROR:", err);

            toast.error(
                err?.response?.data?.message ||
                    "Failed to create project."
            );

            throw err;
        }
    };

    // Open edit project modal
    const handleEditProject = (project) => {
        if (!project) return;

        setEditingProject(project);
        setShowEditProjectModal(true);
    };

    // Update project
    const handleUpdateProject = async (data) => {
        if (!editingProject) return;

        try {
            await updateProject(Number(editingProject.id), {
                name: data.name,
                description: data.description,
            });

            toast.success("Project updated successfully!");
            setShowEditProjectModal(false);
            setEditingProject(null);

            await fetchProjects();
            await fetchActivities();
        } catch (err) {
            console.error("UPDATE PROJECT ERROR:", err);

            toast.error(
                err?.response?.data?.message ||
                    err?.message ||
                    "Failed to update project."
            );

            throw err;
        }
    };

    // Delete project
    const handleDeleteProject = async (project) => {
        if (!project) return;

        const confirmed = window.confirm(
            `Delete "${project.name}"? This action cannot be undone.`
        );

        if (!confirmed) return;

        try {
            setDeletingProjectId(project.id);

            await deleteProject(Number(project.id));

            toast.success("Project deleted successfully!");

            await fetchProjects();
            await fetchActivities();
        } catch (err) {
            console.error("DELETE PROJECT ERROR:", err);

            toast.error(
                err?.response?.data?.message ||
                    err?.message ||
                    "Failed to delete project."
            );
        } finally {
            setDeletingProjectId(null);
        }
    };

    // Open add member modal
    const handleOpenAddMember = () => {
        setShowAddMemberModal(true);
    };

    // Add member
    const handleAddMember = async (userId) => {
        try {
            setAddingMember(true);

            await addTeamMember(Number(teamId), Number(userId));

            toast.success("Member added successfully!");
            setShowAddMemberModal(false);

            await fetchMembers();
            await fetchActivities();
        } catch (err) {
            console.error("ADD MEMBER ERROR:", err);

            toast.error(
                err?.response?.data?.message ||
                    err?.message ||
                    "Failed to add member."
            );
        } finally {
            setAddingMember(false);
        }
    };

    // Make member admin
    const handleMakeAdmin = (member) => {
        if (!member) return;

        const memberId = member.id ?? member.user_id;

        if (!memberId) {
            toast.error("Member ID is missing.");
            return;
        }

        setConfirmAction({
            type: "make-admin",
            member,
        });
    };

    // Remove admin role
    const handleRemoveAdmin = (member) => {
        if (!member) return;

        const memberId = member.id ?? member.user_id;

        if (!memberId) {
            toast.error("Member ID is missing.");
            return;
        }

        setConfirmAction({
            type: "remove-admin",
            member,
        });
    };

    // Remove member
    const handleRemoveMember = (member) => {
        if (!member) return;

        const memberId = member.id ?? member.user_id;

        if (!memberId) {
            toast.error("Member ID is missing.");
            return;
        }

        if (String(memberId) === String(user?.id)) {
            toast.error("You cannot remove yourself from the team.");
            return;
        }

        if (member.role === "Owner") {
            toast.error("Team owner cannot be removed.");
            return;
        }

        setConfirmAction({
            type: "remove-member",
            member,
        });
    };

    // Confirm member action
    const handleConfirmAction = async () => {
        if (!confirmAction?.member) return;

        const member = confirmAction.member;
        const memberId = member.id ?? member.user_id;

        try {
            setConfirmLoading(true);
            setUpdatingUserId(memberId);

            if (confirmAction.type === "make-admin") {
                await makeMemberAdmin(Number(teamId), Number(memberId));

                toast.success(
                    `${member.name || "Member"} is now an Admin.`
                );
            }

            if (confirmAction.type === "remove-admin") {
                await removeAdminRole(Number(teamId), Number(memberId));

                toast.success(
                    `${member.name || "Member"} is now a regular Member.`
                );
            }

            if (confirmAction.type === "remove-member") {
                await removeTeamMember(Number(teamId), Number(memberId));

                toast.success(
                    `${member.name || "Member"} removed from the team.`
                );
            }

            setConfirmAction(null);

            await fetchMembers();
            await fetchActivities();
        } catch (err) {
            console.error("CONFIRM ACTION ERROR:", err);

            toast.error(
                err?.response?.data?.message ||
                    err?.message ||
                    "Action failed."
            );
        } finally {
            setConfirmLoading(false);
            setUpdatingUserId(null);
        }
    };

    // Current user and role
    const currentUser = members.find(
        (member) =>
            String(member.id ?? member.user_id) === String(user?.id)
    );

    const currentUserRole = currentUser?.role || "Member";

    // Loading state
    if (loadingProjects && loadingMembers) {
        return (
            <div className="flex min-h-full items-center justify-center bg-[#F8FAFC]">
                <div className="text-center">
                    <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#4338CA] border-t-[#E0E7FF]" />

                    <p className="mt-3 text-sm text-[#64748B]">
                        Loading workspace...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full min-w-0 bg-transparent px-0 pb-6 pt-0 text-[#131313]">
            {/* Header */}
            <div>
                <DashboardHeader
                    workspaceName={`Workspace #${teamId}`}
                    userName={user?.name}
                />
            </div>

            {/* Stats */}
            <StatsCards
                projects={projects.length}
                members={members.length}
                admins={
                    members.filter((member) => member.role === "Admin").length
                }
                role={currentUserRole}
            />

            {/* Main content */}
            <div className="mt-4 grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-3">
                {/* Left: Projects and Quick Links */}
                <div className="min-w-0 space-y-4 xl:col-span-2">
                    <ProjectsCard
                        projects={projects}
                        loading={loadingProjects}
                        onCreateProject={() => setShowProjectModal(true)}
                        onProjectClick={(project) =>
                            navigate(
                                `/team/${teamId}/project/${project.id}`
                            )
                        }
                        onEditProject={handleEditProject}
                        onDeleteProject={handleDeleteProject}
                        currentUserRole={currentUserRole}
                        deletingProjectId={deletingProjectId}
                    />

                    {/* <QuickLinks /> */}
                </div>

                {/* Right: Team and Activity */}
                <div className="min-w-0 space-y-4">
                    <TeamMembersCard
                        members={members}
                        loading={loadingMembers}
                        onAddMember={handleOpenAddMember}
                        onRemoveMember={handleRemoveMember}
                        onMakeAdmin={handleMakeAdmin}
                        onRemoveAdmin={handleRemoveAdmin}
                        onViewAll={() =>
                            navigate(`/team/${teamId}/members`)
                        }
                        currentUserId={user?.id}
                        currentUserRole={currentUserRole}
                        updatingUserId={updatingUserId}
                    />

                    <TeamActivityCard
                        activities={activities}
                        loading={loadingActivities}
                    />
                </div>
            </div>

            {/* Create project modal */}
            <CreateProjectModal
                open={showProjectModal}
                onClose={() => setShowProjectModal(false)}
                onCreate={handleCreateProject}
            />

            {/* Edit project modal */}
            <EditProjectModal
                open={showEditProjectModal}
                onClose={() => {
                    setShowEditProjectModal(false);
                    setEditingProject(null);
                }}
                project={editingProject}
                onUpdate={handleUpdateProject}
            />

            {/* Add member modal */}
            <AddTeamMemberModal
                open={showAddMemberModal}
                onClose={() => setShowAddMemberModal(false)}
                onAdd={handleAddMember}
                loading={addingMember}
            />

            {/* Confirm member action */}
            <ConfirmActionModal
                open={!!confirmAction}
                title={
                    confirmAction?.type === "make-admin"
                        ? "Make Admin"
                        : confirmAction?.type === "remove-admin"
                          ? "Remove Admin Role"
                          : "Remove Member"
                }
                message={
                    confirmAction?.type === "make-admin"
                        ? `Make ${
                              confirmAction?.member?.name || "this member"
                          } an Admin?`
                        : confirmAction?.type === "remove-admin"
                          ? `Remove Admin role from ${
                                confirmAction?.member?.name || "this member"
                            }?`
                          : `Remove ${
                                confirmAction?.member?.name || "this member"
                            } from the team?`
                }
                confirmText={
                    confirmAction?.type === "make-admin"
                        ? "Make Admin"
                        : confirmAction?.type === "remove-admin"
                          ? "Remove Admin"
                          : "Remove Member"
                }
                cancelText="Cancel"
                loading={confirmLoading}
                onConfirm={handleConfirmAction}
                onCancel={() => setConfirmAction(null)}
            />
        </div>
    );
}
