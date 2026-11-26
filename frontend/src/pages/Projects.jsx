import { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

import useAuthStore from "../store/authStore";

import {
  getMyProjectChats,
  createProject,
  updateProject,
  deleteProject,
} from "../api/project";

import { getTeamMembers } from "../api/team";

import ProjectsCard from "../components/projects/ProjectsCard";
import CreateProjectModal from "../components/projects/CreateProjectModal";
import EditProjectModal from "../components/projects/EditProjectModal";

export default function Projects() {
  const navigate = useNavigate();
  const { teamId } = useParams();

  const user = useAuthStore((state) => state.user);

  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);

  const [members, setMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(true);

  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showEditProjectModal, setShowEditProjectModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deletingProjectId, setDeletingProjectId] = useState(null);

  // Load projects
  const fetchProjects = useCallback(async () => {
    if (!teamId) {
      setProjects([]);
      setLoadingProjects(false);
      return;
    }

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
        err?.response?.data?.message || "Failed to load projects."
      );
    } finally {
      setLoadingProjects(false);
    }
  }, [teamId]);

  // Load team members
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
    } catch (err) {
      console.error("FETCH MEMBERS ERROR:", err);
      setMembers([]);

      toast.error(
        err?.response?.data?.message || "Failed to load team members."
      );
    } finally {
      setLoadingMembers(false);
    }
  }, [teamId]);

  useEffect(() => {
    fetchProjects();
    fetchMembers();
  }, [fetchProjects, fetchMembers]);

  // Current user's workspace role
  const currentUser = members.find(
    (member) =>
      String(member.id ?? member.user_id) === String(user?.id)
  );

  const currentUserRole = currentUser?.role || "Member";

  // Create project
  const handleCreateProject = async (data) => {
    try {
      await createProject({
        teamId: Number(teamId),
        name: data.name,
        description: data.description,
        githubRepository: data.githubUrl?.trim() || "",
      });

      toast.success("Project created successfully!");
      setShowProjectModal(false);

      await fetchProjects();
    } catch (err) {
      console.error("CREATE PROJECT ERROR:", err);

      toast.error(
        err?.response?.data?.message || "Failed to create project."
      );

      throw err;
    }
  };

  // Open edit modal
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
    if (!project || deletingProjectId !== null) return;

    const confirmed = window.confirm(
      `Delete "${project.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingProjectId(project.id);

      await deleteProject(Number(project.id));

      toast.success("Project deleted successfully!");

      setProjects((previous) =>
        previous.filter((item) => item.id !== project.id)
      );

      await fetchProjects();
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

  // Loading
  if (loadingProjects && loadingMembers) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-transparent">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin border-4 border-[#131313] border-t-[#0A3BFF]" />
          <p className="mt-3 font-['Barlow_Condensed'] uppercase tracking-wider text-xs font-bold text-[#525252]">
            LOADING PROJECTS...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-transparent px-0 pb-6 pt-0 text-[#131313]">
      {/* Page header */}
      <div className="mb-6 border-b-2 border-[#131313] pb-5">
        <div className="flex items-center gap-2 mb-2">
          <span className="h-2.5 w-2.5 bg-[#0A3BFF]" />
          <p className="font-['Barlow_Condensed'] uppercase tracking-widest text-xs font-bold text-[#525252]">
            Workspace Projects
          </p>
        </div>
        <h1 className="font-['Barlow_Condensed'] uppercase font-black tracking-tight text-[#131313] text-4xl sm:text-5xl leading-none">
          PROJECTS <span className="font-['Instrument_Serif'] font-normal italic lowercase text-4xl sm:text-5xl text-[#0A3BFF]">overview</span>
        </h1>
        <p className="mt-2 font-['Instrument_Serif'] italic text-base text-[#525252]">
          Manage and access your active projects, repos, and collaboration spaces.
        </p>
      </div>

      {/* Projects list */}
      <ProjectsCard
        projects={projects}
        loading={loadingProjects}
        onCreateProject={() => setShowProjectModal(true)}
        onProjectClick={(project) =>
          navigate(`/team/${teamId}/project/${project.id}`)
        }
        onEditProject={handleEditProject}
        onDeleteProject={handleDeleteProject}
        currentUserRole={currentUserRole}
        deletingProjectId={deletingProjectId}
      />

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
    </div>
  );
}
