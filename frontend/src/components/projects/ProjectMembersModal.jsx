
// import { useEffect, useMemo, useState } from "react";
// import toast from "react-hot-toast";
// import {
//   X,
//   Users,
//   Search,
//   UserPlus,
//   Trash2,
//   Loader2,
//   Check,
// } from "lucide-react";
// import useAuthStore from "../../store/authStore";
// import {
//   getProjectMembers,
//   addProjectMember,
//   updateProjectMemberRole,
//   removeProjectMember,
//   leaveProject,
// } from "../../api/projectMember";
// import { getTeamMembers } from "../../api/team";

// export default function ProjectMembersModal({
//   open,
//   onClose,
//   projectId,
//   teamId,
// }) {
//   const [projectMembers, setProjectMembers] = useState([]);
//   const [workspaceMembers, setWorkspaceMembers] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [addingUserId, setAddingUserId] = useState(null);
//   const [removingUserId, setRemovingUserId] = useState(null);
//   const [updatingRoleUserId, setUpdatingRoleUserId] = useState(null);
//   const [leavingProject, setLeavingProject] = useState(false);
//   const [search, setSearch] = useState("");
//   const [projectInfo, setProjectInfo] = useState(null);

//   const currentUser = useAuthStore((state) => state.user);
//   const currentUserId = Number(currentUser?.id);
//   const projectOwnerId = Number(projectInfo?.created_by);

//   const isProjectOwner =
//     Boolean(currentUserId) &&
//     Boolean(projectOwnerId) &&
//     currentUserId === projectOwnerId;

//   const projectRoles = [
//     "Manager",
//     "Developer",
//     "Contributor",
//     "Viewer",
//   ];

//   const fetchMembers = async () => {
//     try {
//       setLoading(true);

//       const [projectResponse, teamResponse] = await Promise.all([
//         getProjectMembers(projectId),
//         getTeamMembers(teamId),
//       ]);

//       const projectData = projectResponse?.data || projectResponse || {};

//       setProjectInfo(projectData?.project || null);
//       setProjectMembers(
//         Array.isArray(projectData?.members)
//           ? projectData.members
//           : []
//       );

//       const teamData =
//         teamResponse?.members ??
//         teamResponse?.data?.members ??
//         teamResponse?.users ??
//         teamResponse?.data?.users ??
//         teamResponse?.data ??
//         teamResponse ??
//         [];

//       setWorkspaceMembers(
//         Array.isArray(teamData) ? teamData : []
//       );
//     } catch (error) {
//       console.error("LOAD PROJECT MEMBERS ERROR:", error);
//       toast.error(
//         error?.response?.data?.message ||
//           "Failed to load project members"
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (!open || !projectId || !teamId) return;

//     setSearch("");
//     fetchMembers();
//   }, [open, projectId, teamId]);

//   const getUserId = (member) =>
//     member.user_id ??
//     member.userId ??
//     member.user?.id ??
//     member.id;

//   const getMemberName = (member) =>
//     member.name ??
//     member.user_name ??
//     member.username ??
//     member.user?.name ??
//     "Unknown member";

//   const getMemberEmail = (member) =>
//     member.email ?? member.user?.email ?? "";

//   const projectMemberIds = useMemo(
//     () =>
//       new Set(
//         projectMembers.map((member) =>
//           Number(getUserId(member))
//         )
//       ),
//     [projectMembers]
//   );

//   const availableMembers = useMemo(() => {
//     const query = search.toLowerCase().trim();

//     return workspaceMembers.filter((member) => {
//       const userId = Number(getUserId(member));

//       if (!userId || projectMemberIds.has(userId)) {
//         return false;
//       }

//       if (projectOwnerId && userId === projectOwnerId) {
//         return false;
//       }

//       const name = String(getMemberName(member)).toLowerCase();
//       const email = String(getMemberEmail(member)).toLowerCase();

//       return (
//         !query ||
//         name.includes(query) ||
//         email.includes(query)
//       );
//     });
//   }, [
//     workspaceMembers,
//     projectMemberIds,
//     projectOwnerId,
//     search,
//   ]);

//   const handleRoleChange = async (member, newRole) => {
//     const userId = getUserId(member);

//     if (!userId) {
//       toast.error("User ID is missing.");
//       return;
//     }

//     if (String(member.role).toLowerCase() === "owner") {
//       toast.error("The project owner's role cannot be changed.");
//       return;
//     }

//     if (String(member.role) === String(newRole)) return;

//     try {
//       setUpdatingRoleUserId(userId);

//       await updateProjectMemberRole(
//         projectId,
//         userId,
//         newRole
//       );

//       toast.success("Project member role updated.");
//       await fetchMembers();
//     } catch (error) {
//       console.error("UPDATE PROJECT MEMBER ROLE ERROR:", error);
//       toast.error(
//         error?.response?.data?.message ||
//           "Failed to update project member role."
//       );
//     } finally {
//       setUpdatingRoleUserId(null);
//     }
//   };

//   const handleAddMember = async (member) => {
//     const userId = getUserId(member);

//     if (!userId) {
//       toast.error("User ID is missing.");
//       return;
//     }

//     if (projectOwnerId && Number(userId) === projectOwnerId) {
//       toast.error("The project owner is already a project member.");
//       return;
//     }

//     try {
//       setAddingUserId(userId);

//       await addProjectMember(projectId, userId);

//       toast.success(
//         `${getMemberName(member)} added to project.`
//       );

//       await fetchMembers();
//     } catch (error) {
//       console.error("ADD PROJECT MEMBER ERROR:", error);
//       toast.error(
//         error?.response?.data?.message ||
//           "Failed to add project member."
//       );
//     } finally {
//       setAddingUserId(null);
//     }
//   };

//   const handleRemoveMember = async (member) => {
//     const userId = getUserId(member);

//     if (!userId) {
//       toast.error("User ID is missing.");
//       return;
//     }

//     if (String(member.role).toLowerCase() === "owner") {
//       toast.error("The project owner cannot be removed.");
//       return;
//     }

//     try {
//       setRemovingUserId(userId);

//       await removeProjectMember(projectId, userId);

//       toast.success("Project member removed.");
//       await fetchMembers();
//     } catch (error) {
//       console.error("REMOVE PROJECT MEMBER ERROR:", error);
//       toast.error(
//         error?.response?.data?.message ||
//           "Failed to remove project member."
//       );
//     } finally {
//       setRemovingUserId(null);
//     }
//   };

//   const handleLeaveProject = async () => {
//     if (leavingProject) return;

//     if (
//       !window.confirm(
//         "Are you sure you want to leave this project?"
//       )
//     ) {
//       return;
//     }

//     try {
//       setLeavingProject(true);

//       await leaveProject(projectId);

//       toast.success("You left the project successfully.");
//       onClose();
//     } catch (error) {
//       console.error("LEAVE PROJECT ERROR:", error);
//       toast.error(
//         error?.response?.data?.message ||
//           "Failed to leave the project."
//       );
//     } finally {
//       setLeavingProject(false);
//     }
//   };

//   const handleClose = () => {
//     if (loading || leavingProject) return;
//     onClose();
//   };

//   if (!open) return null;

//   return (
//     <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 px-2 py-4 backdrop-blur-[2px] sm:px-4">
//       <div
//         role="dialog"
//         aria-modal="true"
//         aria-labelledby="project-members-title"
//         className="relative flex max-h-[92vh] w-full max-w-[700px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
//       >
//         {/* Header */}
//         <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
//           <div className="flex min-w-0 items-center gap-3">
//             <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50">
//               <Users
//                 size={22}
//                 className="text-[#4338CA]"
//               />
//             </div>

//             <div className="min-w-0">
//               <h2
//                 id="project-members-title"
//                 className="text-xl font-bold leading-6 tracking-tight text-slate-900"
//               >
//                 Project Members
//               </h2>

//               <p className="mt-1 text-sm text-slate-500">
//                 Manage members working on this project
//               </p>
//             </div>
//           </div>

//           <button
//             type="button"
//             onClick={handleClose}
//             disabled={leavingProject}
//             aria-label="Close modal"
//             className="ml-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
//           >
//             <X size={21} />
//           </button>
//         </div>

//         {/* Scrollable content */}
//         <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-6">
//           {/* Current members */}
//           <section>
//             <div className="mb-3">
//               <h3 className="text-base font-semibold text-slate-900">
//                 Current Members
//               </h3>

//               <p className="mt-1 text-xs text-slate-500">
//                 {projectMembers.length}{" "}
//                 {projectMembers.length === 1
//                   ? "member"
//                   : "members"}
//               </p>
//             </div>

//             {loading ? (
//               <div className="flex h-24 items-center justify-center">
//                 <Loader2
//                   size={25}
//                   className="animate-spin text-[#4338CA]"
//                 />
//               </div>
//             ) : projectMembers.length === 0 ? (
//               <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center">
//                 <Users
//                   size={26}
//                   className="mx-auto text-slate-300"
//                 />

//                 <p className="mt-2 text-sm text-slate-500">
//                   No project members yet.
//                 </p>
//               </div>
//             ) : (
//               <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200">
//                 {projectMembers.map((member) => {
//                   const userId = getUserId(member);
//                   const name = getMemberName(member);
//                   const email = getMemberEmail(member);
//                   const role = member.role || "Contributor";
//                   const isOwner =
//                     role.toLowerCase() === "owner";

//                   const removing =
//                     String(removingUserId) === String(userId);

//                   const updatingRole =
//                     String(updatingRoleUserId) ===
//                     String(userId);

//                   return (
//                     <div
//                       key={`${userId}-${member.id || ""}`}
//                       className="flex min-w-0 items-center justify-between gap-3 px-4 py-3 transition hover:bg-slate-50"
//                     >
//                       <div className="flex min-w-0 items-center gap-3">
//                         <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50">
//                           <span className="text-sm font-semibold text-[#4338CA]">
//                             {String(name)
//                               .charAt(0)
//                               .toUpperCase()}
//                           </span>
//                         </div>

//                         <div className="min-w-0">
//                           <p className="truncate text-sm font-medium text-slate-900">
//                             {name}
//                           </p>

//                           {email && (
//                             <p className="truncate text-xs text-slate-500">
//                               {email}
//                             </p>
//                           )}
//                         </div>
//                       </div>

//                       <div className="flex shrink-0 items-center gap-2">
//                         {isOwner ? (
//                           <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-[#4338CA]">
//                             Owner
//                           </span>
//                         ) : (
//                           <>
//                             <div className="relative">
//                               <select
//                                 value={role}
//                                 disabled={updatingRole || removing}
//                                 onChange={(event) =>
//                                   handleRoleChange(
//                                     member,
//                                     event.target.value
//                                   )
//                                 }
//                                 className="max-w-[125px] appearance-none rounded-lg border border-slate-200 bg-white px-2 py-2 pr-6 text-xs font-medium text-slate-700 outline-none transition focus:border-[#4338CA] focus:ring-2 focus:ring-indigo-100 disabled:opacity-60"
//                               >
//                                 {projectRoles.map(
//                                   (projectRole) => (
//                                     <option
//                                       key={projectRole}
//                                       value={projectRole}
//                                     >
//                                       {projectRole}
//                                     </option>
//                                   )
//                                 )}

//                                 {!projectRoles.includes(role) && (
//                                   <option value={role}>
//                                     {role}
//                                   </option>
//                                 )}
//                               </select>

//                               {updatingRole && (
//                                 <Loader2
//                                   size={13}
//                                   className="absolute right-2 top-1/2 -translate-y-1/2 animate-spin text-[#4338CA]"
//                                 />
//                               )}
//                             </div>

//                             <button
//                               type="button"
//                               disabled={removing || updatingRole}
//                               onClick={() =>
//                                 handleRemoveMember(member)
//                               }
//                               title="Remove member"
//                               aria-label={`Remove ${name}`}
//                               className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
//                             >
//                               {removing ? (
//                                 <Loader2
//                                   size={16}
//                                   className="animate-spin"
//                                 />
//                               ) : (
//                                 <Trash2 size={16} />
//                               )}
//                             </button>
//                           </>
//                         )}
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>
//             )}
//           </section>

//           <div className="my-7 border-t border-slate-200" />

//           {/* Add workspace members */}
//           <section>
//             <div className="mb-4 flex items-start justify-between gap-4">
//               <div>
//                 <h3 className="text-base font-semibold text-slate-900">
//                   Add Workspace Members
//                 </h3>

//                 <p className="mt-1 text-xs leading-5 text-slate-500">
//                   Add existing workspace members to this project.
//                 </p>
//               </div>

//               <UserPlus
//                 size={20}
//                 className="shrink-0 text-slate-400"
//               />
//             </div>

//             <div className="relative">
//               <Search
//                 size={18}
//                 className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
//               />

//               <input
//                 type="text"
//                 value={search}
//                 onChange={(event) =>
//                   setSearch(event.target.value)
//                 }
//                 placeholder="Search by name or email..."
//                 aria-label="Search workspace members"
//                 className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#4338CA] focus:ring-2 focus:ring-indigo-100"
//               />
//             </div>

//             <div className="mt-3 overflow-hidden rounded-xl border border-slate-200">
//               {loading ? (
//                 <div className="flex h-20 items-center justify-center">
//                   <Loader2
//                     size={22}
//                     className="animate-spin text-[#4338CA]"
//                   />
//                 </div>
//               ) : availableMembers.length === 0 ? (
//                 <div className="p-6 text-center">
//                   <Check
//                     size={24}
//                     className="mx-auto text-emerald-500"
//                   />

//                   <p className="mt-2 text-sm font-medium text-slate-700">
//                     {search.trim()
//                       ? "No matching workspace members"
//                       : "All workspace members are already in this project"}
//                   </p>
//                 </div>
//               ) : (
//                 <div className="max-h-64 divide-y divide-slate-200 overflow-y-auto">
//                   {availableMembers.map((member) => {
//                     const userId = getUserId(member);
//                     const name = getMemberName(member);
//                     const email = getMemberEmail(member);

//                     const adding =
//                       String(addingUserId) === String(userId);

//                     return (
//                       <div
//                         key={userId}
//                         className="flex min-w-0 items-center justify-between gap-3 px-4 py-3 transition hover:bg-slate-50"
//                       >
//                         <div className="flex min-w-0 items-center gap-3">
//                           <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100">
//                             <span className="text-xs font-semibold text-slate-600">
//                               {String(name)
//                                 .charAt(0)
//                                 .toUpperCase()}
//                             </span>
//                           </div>

//                           <div className="min-w-0">
//                             <p className="truncate text-sm font-medium text-slate-800">
//                               {name}
//                             </p>

//                             {email && (
//                               <p className="truncate text-xs text-slate-500">
//                                 {email}
//                               </p>
//                             )}
//                           </div>
//                         </div>

//                         <button
//                           type="button"
//                           disabled={adding}
//                           onClick={() =>
//                             handleAddMember(member)
//                           }
//                           className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[#4338CA] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#3730A3] focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-50"
//                         >
//                           {adding ? (
//                             <Loader2
//                               size={14}
//                               className="animate-spin"
//                             />
//                           ) : (
//                             <UserPlus size={14} />
//                           )}

//                           {adding ? "Adding..." : "Add"}
//                         </button>
//                       </div>
//                     );
//                   })}
//                 </div>
//               )}
//             </div>
//           </section>

//           {/* Leave project */}
//           {!isProjectOwner && (
//             <div className="mt-7 border-t border-slate-200 pt-5">
//               <button
//                 type="button"
//                 onClick={handleLeaveProject}
//                 disabled={leavingProject || loading}
//                 className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
//               >
//                 {leavingProject ? (
//                   <>
//                     <Loader2
//                       size={16}
//                       className="animate-spin"
//                     />
//                     Leaving project...
//                   </>
//                 ) : (
//                   <>
//                     <Trash2 size={16} />
//                     Leave Project
//                   </>
//                 )}
//               </button>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }



import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  X,
  Users,
  Search,
  UserPlus,
  Trash2,
  Loader2,
  Check,
} from "lucide-react";
import useAuthStore from "../../store/authStore";
import {
  getProjectMembers,
  addProjectMember,
  updateProjectMemberRole,
  removeProjectMember,
  leaveProject,
} from "../../api/projectMember";
import { getTeamMembers } from "../../api/team";

export default function ProjectMembersModal({
  open,
  onClose,
  projectId,
  teamId,
}) {
  const [projectMembers, setProjectMembers] = useState([]);
  const [workspaceMembers, setWorkspaceMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [addingUserId, setAddingUserId] = useState(null);
  const [removingUserId, setRemovingUserId] = useState(null);
  const [updatingRoleUserId, setUpdatingRoleUserId] = useState(null);
  const [leavingProject, setLeavingProject] = useState(false);
  const [search, setSearch] = useState("");
  const [projectInfo, setProjectInfo] = useState(null);

  const currentUser = useAuthStore((state) => state.user);
  const currentUserId = Number(currentUser?.id);
  const projectOwnerId = Number(projectInfo?.created_by);

  const isProjectOwner =
    Boolean(currentUserId) &&
    Boolean(projectOwnerId) &&
    currentUserId === projectOwnerId;

  // Resolve the current user's role from the workspace membership list.
  const currentTeamMember = workspaceMembers.find(
    (member) =>
      Number(
        member.user_id ??
          member.userId ??
          member.user?.id ??
          member.id
      ) === currentUserId
  );

  const currentTeamRole = String(
    currentTeamMember?.role ??
      currentTeamMember?.team_role ??
      currentTeamMember?.teamRole ??
      ""
  ).toLowerCase();

  // Only the project owner, workspace owner, or workspace admin can manage members.
  const canManageMembers =
    isProjectOwner ||
    currentTeamRole === "owner" ||
    currentTeamRole === "admin";

  const projectRoles = [
    "Manager",
    "Developer",
    "Contributor",
    "Viewer",
  ];

  const fetchMembers = async () => {
    try {
      setLoading(true);

      const [projectResponse, teamResponse] = await Promise.all([
        getProjectMembers(projectId),
        getTeamMembers(teamId),
      ]);

      const projectData = projectResponse?.data || projectResponse || {};

      setProjectInfo(projectData?.project || null);
      setProjectMembers(
        Array.isArray(projectData?.members)
          ? projectData.members
          : []
      );

      const teamData =
        teamResponse?.members ??
        teamResponse?.data?.members ??
        teamResponse?.users ??
        teamResponse?.data?.users ??
        teamResponse?.data ??
        teamResponse ??
        [];

      setWorkspaceMembers(
        Array.isArray(teamData) ? teamData : []
      );
    } catch (error) {
      console.error("LOAD PROJECT MEMBERS ERROR:", error);
      toast.error(
        error?.response?.data?.message ||
          "Failed to load project members"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open || !projectId || !teamId) return;

    setSearch("");
    fetchMembers();
  }, [open, projectId, teamId]);

  const getUserId = (member) =>
    member.user_id ??
    member.userId ??
    member.user?.id ??
    member.id;

  const getMemberName = (member) =>
    member.name ??
    member.user_name ??
    member.username ??
    member.user?.name ??
    "Unknown member";

  const getMemberEmail = (member) =>
    member.email ?? member.user?.email ?? "";

  const projectMemberIds = useMemo(
    () =>
      new Set(
        projectMembers.map((member) =>
          Number(getUserId(member))
        )
      ),
    [projectMembers]
  );

  const availableMembers = useMemo(() => {
    const query = search.toLowerCase().trim();

    return workspaceMembers.filter((member) => {
      const userId = Number(getUserId(member));

      if (!userId || projectMemberIds.has(userId)) {
        return false;
      }

      if (projectOwnerId && userId === projectOwnerId) {
        return false;
      }

      const name = String(getMemberName(member)).toLowerCase();
      const email = String(getMemberEmail(member)).toLowerCase();

      return (
        !query ||
        name.includes(query) ||
        email.includes(query)
      );
    });
  }, [
    workspaceMembers,
    projectMemberIds,
    projectOwnerId,
    search,
  ]);

  const handleRoleChange = async (member, newRole) => {
    if (!canManageMembers) {
      toast.error("Only project owners and admins can manage project members.");
      return;
    }

    const userId = getUserId(member);

    if (!userId) {
      toast.error("User ID is missing.");
      return;
    }

    if (String(member.role).toLowerCase() === "owner") {
      toast.error("The project owner's role cannot be changed.");
      return;
    }

    if (String(member.role) === String(newRole)) return;

    try {
      setUpdatingRoleUserId(userId);

      await updateProjectMemberRole(
        projectId,
        userId,
        newRole
      );

      toast.success("Project member role updated.");
      await fetchMembers();
    } catch (error) {
      console.error("UPDATE PROJECT MEMBER ROLE ERROR:", error);
      toast.error(
        error?.response?.data?.message ||
          "Failed to update project member role."
      );
    } finally {
      setUpdatingRoleUserId(null);
    }
  };

  const handleAddMember = async (member) => {
    if (!canManageMembers) {
      toast.error("Only project owners and admins can manage project members.");
      return;
    }

    const userId = getUserId(member);

    if (!userId) {
      toast.error("User ID is missing.");
      return;
    }

    if (projectOwnerId && Number(userId) === projectOwnerId) {
      toast.error("The project owner is already a project member.");
      return;
    }

    try {
      setAddingUserId(userId);

      await addProjectMember(projectId, userId);

      toast.success(
        `${getMemberName(member)} added to project.`
      );

      await fetchMembers();
    } catch (error) {
      console.error("ADD PROJECT MEMBER ERROR:", error);
      toast.error(
        error?.response?.data?.message ||
          "Failed to add project member."
      );
    } finally {
      setAddingUserId(null);
    }
  };

  const handleRemoveMember = async (member) => {
    if (!canManageMembers) {
      toast.error("Only project owners and admins can manage project members.");
      return;
    }

    const userId = getUserId(member);

    if (!userId) {
      toast.error("User ID is missing.");
      return;
    }

    if (String(member.role).toLowerCase() === "owner") {
      toast.error("The project owner cannot be removed.");
      return;
    }

    try {
      setRemovingUserId(userId);

      await removeProjectMember(projectId, userId);

      toast.success("Project member removed.");
      await fetchMembers();
    } catch (error) {
      console.error("REMOVE PROJECT MEMBER ERROR:", error);
      toast.error(
        error?.response?.data?.message ||
          "Failed to remove project member."
      );
    } finally {
      setRemovingUserId(null);
    }
  };

  const handleLeaveProject = async () => {
    if (leavingProject) return;

    if (
      !window.confirm(
        "Are you sure you want to leave this project?"
      )
    ) {
      return;
    }

    try {
      setLeavingProject(true);

      await leaveProject(projectId);

      toast.success("You left the project successfully.");
      onClose();
    } catch (error) {
      console.error("LEAVE PROJECT ERROR:", error);
      toast.error(
        error?.response?.data?.message ||
          "Failed to leave the project."
      );
    } finally {
      setLeavingProject(false);
    }
  };

  const handleClose = () => {
    if (loading || leavingProject) return;
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 px-2 py-4 backdrop-blur-[2px] sm:px-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-members-title"
        className="relative flex max-h-[92vh] w-full max-w-[700px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50">
              <Users
                size={22}
                className="text-[#4338CA]"
              />
            </div>

            <div className="min-w-0">
              <h2
                id="project-members-title"
                className="text-xl font-bold leading-6 tracking-tight text-slate-900"
              >
                Project Members
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {canManageMembers ? "Manage members working on this project" : "View members working on this project"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={leavingProject}
            aria-label="Close modal"
            className="ml-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X size={21} />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-6">
          {/* Current members */}
          <section>
            <div className="mb-3">
              <h3 className="text-base font-semibold text-slate-900">
                Current Members
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                {projectMembers.length}{" "}
                {projectMembers.length === 1
                  ? "member"
                  : "members"}
              </p>
            </div>

            {loading ? (
              <div className="flex h-24 items-center justify-center">
                <Loader2
                  size={25}
                  className="animate-spin text-[#4338CA]"
                />
              </div>
            ) : projectMembers.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center">
                <Users
                  size={26}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-2 text-sm text-slate-500">
                  No project members yet.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200">
                {projectMembers.map((member) => {
                  const userId = getUserId(member);
                  const name = getMemberName(member);
                  const email = getMemberEmail(member);
                  const role = member.role || "Contributor";
                  const isOwner =
                    role.toLowerCase() === "owner";

                  const removing =
                    String(removingUserId) === String(userId);

                  const updatingRole =
                    String(updatingRoleUserId) ===
                    String(userId);

                  return (
                    <div
                      key={`${userId}-${member.id || ""}`}
                      className="flex min-w-0 items-center justify-between gap-3 px-4 py-3 transition hover:bg-slate-50"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50">
                          <span className="text-sm font-semibold text-[#4338CA]">
                            {String(name)
                              .charAt(0)
                              .toUpperCase()}
                          </span>
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-900">
                            {name}
                          </p>

                          {email && (
                            <p className="truncate text-xs text-slate-500">
                              {email}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {isOwner ? (
                          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-[#4338CA]">
                            Owner
                          </span>
                        ) : canManageMembers ? (
                          <>
                            <div className="relative">
                              <select
                                value={role}
                                disabled={updatingRole || removing}
                                onChange={(event) =>
                                  handleRoleChange(
                                    member,
                                    event.target.value
                                  )
                                }
                                className="max-w-[125px] appearance-none rounded-lg border border-slate-200 bg-white px-2 py-2 pr-6 text-xs font-medium text-slate-700 outline-none transition focus:border-[#4338CA] focus:ring-2 focus:ring-indigo-100 disabled:opacity-60"
                              >
                                {projectRoles.map(
                                  (projectRole) => (
                                    <option
                                      key={projectRole}
                                      value={projectRole}
                                    >
                                      {projectRole}
                                    </option>
                                  )
                                )}

                                {!projectRoles.includes(role) && (
                                  <option value={role}>
                                    {role}
                                  </option>
                                )}
                              </select>

                              {updatingRole && (
                                <Loader2
                                  size={13}
                                  className="absolute right-2 top-1/2 -translate-y-1/2 animate-spin text-[#4338CA]"
                                />
                              )}
                            </div>

                            <button
                              type="button"
                              disabled={removing || updatingRole}
                              onClick={() =>
                                handleRemoveMember(member)
                              }
                              title="Remove member"
                              aria-label={`Remove ${name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                            >
                              {removing ? (
                                <Loader2
                                  size={16}
                                  className="animate-spin"
                                />
                              ) : (
                                <Trash2 size={16} />
                              )}
                            </button>
                          </>
                        ) : (
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                            {role}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <div className="my-7 border-t border-slate-200" />

          {/* Add workspace members: owners and admins only */}
          {canManageMembers && (
          <section>
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Add Workspace Members
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Add existing workspace members to this project.
                </p>
              </div>

              <UserPlus
                size={20}
                className="shrink-0 text-slate-400"
              />
            </div>

            <div className="relative">
              <Search
                size={18}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search by name or email..."
                aria-label="Search workspace members"
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#4338CA] focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="mt-3 overflow-hidden rounded-xl border border-slate-200">
              {loading ? (
                <div className="flex h-20 items-center justify-center">
                  <Loader2
                    size={22}
                    className="animate-spin text-[#4338CA]"
                  />
                </div>
              ) : availableMembers.length === 0 ? (
                <div className="p-6 text-center">
                  <Check
                    size={24}
                    className="mx-auto text-emerald-500"
                  />

                  <p className="mt-2 text-sm font-medium text-slate-700">
                    {search.trim()
                      ? "No matching workspace members"
                      : "All workspace members are already in this project"}
                  </p>
                </div>
              ) : (
                <div className="max-h-64 divide-y divide-slate-200 overflow-y-auto">
                  {availableMembers.map((member) => {
                    const userId = getUserId(member);
                    const name = getMemberName(member);
                    const email = getMemberEmail(member);

                    const adding =
                      String(addingUserId) === String(userId);

                    return (
                      <div
                        key={userId}
                        className="flex min-w-0 items-center justify-between gap-3 px-4 py-3 transition hover:bg-slate-50"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100">
                            <span className="text-xs font-semibold text-slate-600">
                              {String(name)
                                .charAt(0)
                                .toUpperCase()}
                            </span>
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-800">
                              {name}
                            </p>

                            {email && (
                              <p className="truncate text-xs text-slate-500">
                                {email}
                              </p>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={adding}
                          onClick={() =>
                            handleAddMember(member)
                          }
                          className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[#4338CA] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#3730A3] focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {adding ? (
                            <Loader2
                              size={14}
                              className="animate-spin"
                            />
                          ) : (
                            <UserPlus size={14} />
                          )}

                          {adding ? "Adding..." : "Add"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
          )}

          {/* Leave project */}
          {!isProjectOwner && (
            <div className="mt-7 border-t border-slate-200 pt-5">
              <button
                type="button"
                onClick={handleLeaveProject}
                disabled={leavingProject || loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {leavingProject ? (
                  <>
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                    Leaving project...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Leave Project
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
