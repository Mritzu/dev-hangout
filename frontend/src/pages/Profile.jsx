
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
    ArrowLeft,
    Code2,
    Plus,
    X,
    Check,
    Sparkles,
} from "lucide-react";

import useAuthStore from "../store/authStore";
import TeamsNavbar from "../components/layout/TeamsNavbar";
import api from "../api/axios";

const AVATARS = [
    { id: "robot", emoji: "🤖" },
    { id: "wizard", emoji: "🧙" },
    { id: "person", emoji: "👩🏻‍💻" },
    { id: "bird", emoji: "🐤" },
    { id: "developer", emoji: "👨🏻‍💻" },
    { id: "student", emoji: "👨🏻‍🎓" },
    { id: "astronaut", emoji: "🧑🏻‍🚀" },
];

export default function Profile() {
    const navigate = useNavigate();
    const user = useAuthStore((state) => state.user);
    const setUser = useAuthStore((state) => state.setUser);

    const [name, setName] = useState(user?.name || "");
    const [githubUrl, setGithubUrl] = useState("");
    const [bio, setBio] = useState("");
    const [avatar, setAvatar] = useState(null);
    const [skills, setSkills] = useState([]);
    const [skillInput, setSkillInput] = useState("");
    const [loadingProfile, setLoadingProfile] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        let active = true;

        const loadProfile = async () => {
            try {
                const { data } = await api.get("/users/profile");
                const profile = data.profile;
                console.log("Loaded profile:", data);

                // const response = await api.get("/users/profile");
                // console.log("API response:", response);

// console.log("Full API response:", response);
// console.log("Response data:", response.data);
// console.log("Response keys:", Object.keys(response.data ?? {}));

                if (!active || !profile) return;

                setName(profile.name || "");
                setGithubUrl(profile.githubUrl || "");
                setBio(profile.bio || "");
                
                setAvatar(profile.avatar || null);
                setSkills(Array.isArray(profile.skills) ? profile.skills : []);

                if (setUser) {
                    setUser({ ...(user || {}), ...profile });
                }
            } catch (error) {
                if (active) {
                    toast.error(
                        error.response?.data?.message ||
                        "Could not load your profile."
                    );
                }
            } finally {
                if (active) setLoadingProfile(false);
            }
        };

        loadProfile();
        return () => {
            active = false;
        };
        // Load once when the profile page mounts; the API is the source of truth.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const addSkill = () => {
        const skill = skillInput.trim();

        if (!skill) return;

        if (
            skills.some(
                (existing) =>
                    existing.toLowerCase() === skill.toLowerCase()
            )
        ) {
            toast.error("This skill has already been added.");
            return;
        }

        setSkills((current) => [...current, skill]);
        setSkillInput("");
    };

    const removeSkill = (skillToRemove) => {
        setSkills((current) =>
            current.filter((skill) => skill !== skillToRemove)
        );
    };

    const handleSave = async (event) => {
        event.preventDefault();

        if (!name.trim()) {
            toast.error("Please enter your full name.");
            return;
        }

        setSaving(true);
        try {
            const payload = {
                name: name.trim(),
                githubUrl: githubUrl.trim(),
                bio: bio.trim(),
                avatar,
                skills,
            };

            const { data } = await api.put("/users/profile", payload);
            const savedProfile = data.profile;

            setName(savedProfile.name || "");
            setGithubUrl(savedProfile.githubUrl || "");
            setBio(savedProfile.bio || "");
            setAvatar(savedProfile.avatar || null);
            setSkills(Array.isArray(savedProfile.skills) ? savedProfile.skills : []);

            if (setUser) {
                setUser({ ...(user || {}), ...savedProfile });
            }

            toast.success(data.message || "Profile saved successfully.");
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Could not save your profile. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const selectedAvatar = AVATARS.find(
        (item) => item.id === avatar
    );

    const initials = name.trim().charAt(0).toUpperCase() || "U";

    const inputClass =
        "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#4338CA] focus:ring-2 focus:ring-indigo-100";

    const labelClass =
        "mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-600";

    return (
        <div className="min-h-screen bg-[#F8FAFC] text-slate-800">
            <TeamsNavbar />

            <main className="min-h-[calc(100vh-62px)] px-4 py-6 sm:px-6 sm:py-8">
                <div className="mx-auto max-w-[900px]">
                    {/* Back button */}
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="mb-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#4338CA]"
                    >
                        <ArrowLeft size={16} />
                        Back
                    </button>

                    {/* Page heading */}
                    <div className="mb-7">
                        <div className="mb-2 flex items-center gap-2">
                            <Sparkles
                                size={15}
                                className="text-[#4338CA]"
                            />
                            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4338CA]">
                                Your Account
                            </span>
                        </div>

                        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-[34px]">
                            My Profile
                        </h1>

                        <p className="mt-2 text-sm text-slate-500">
                            Manage your personal information and preferences
                        </p>
                    </div>

                    {/* Profile form card */}
                    <form
                        onSubmit={handleSave}
                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                    >
                        {loadingProfile && (
                            <div className="border-b border-indigo-100 bg-indigo-50 px-5 py-3 text-sm text-indigo-700 sm:px-7">
                                Loading your saved profile...
                            </div>
                        )}
                        {/* Card heading */}
                        <div className="border-b border-slate-100 px-5 py-4 sm:px-7">
                            <h2 className="text-base font-semibold text-slate-900">
                                Personal Information
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Update your profile details and developer skills.
                            </p>
                        </div>

                        <div className="p-5 sm:p-7">
                            {/* Avatar selection */}
                            <section className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center">
                                <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-full border-4 border-indigo-50 bg-[#4338CA] text-3xl text-white shadow-sm">
                                    {selectedAvatar ? (
                                        <span>{selectedAvatar.emoji}</span>
                                    ) : (
                                        initials
                                    )}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="mb-3 text-xs font-semibold text-slate-700">
                                        Choose your avatar
                                    </p>

                                    <div className="flex flex-wrap items-center gap-2.5">
                                        {AVATARS.map((item) => (
                                            <button
                                                key={item.id}
                                                type="button"
                                                aria-label={`Choose avatar ${item.emoji}`}
                                                aria-pressed={avatar === item.id}
                                                onClick={() => setAvatar(item.id)}
                                                className={`relative flex h-10 w-10 items-center justify-center rounded-full text-lg transition ${
                                                    avatar === item.id
                                                        ? "bg-indigo-50 ring-2 ring-[#4338CA] ring-offset-2"
                                                        : "border border-slate-200 bg-slate-50 hover:border-indigo-200 hover:bg-indigo-50"
                                                }`}
                                            >
                                                {item.emoji}

                                                {avatar === item.id && (
                                                    <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#4338CA] text-white">
                                                        <Check size={10} />
                                                    </span>
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </section>

                            {/* Name and GitHub */}
                            <section className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="profile-name"
                                        className={labelClass}
                                    >
                                        Full Name
                                    </label>

                                    <input
                                        id="profile-name"
                                        type="text"
                                        value={name}
                                        onChange={(event) =>
                                            setName(event.target.value)
                                        }
                                        placeholder="Your full name"
                                        maxLength={100}
                                        required
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="profile-github"
                                        className={`${labelClass} flex items-center gap-1.5`}
                                    >
                                        <Code2 size={14} />
                                        GitHub URL
                                    </label>

                                    <input
                                        id="profile-github"
                                        type="url"
                                        value={githubUrl}
                                        onChange={(event) =>
                                            setGithubUrl(event.target.value)
                                        }
                                        placeholder="https://github.com/yourhandle"
                                        className={inputClass}
                                    />
                                </div>
                            </section>

                            {/* Bio */}
                            <section className="mt-6">
                                <label
                                    htmlFor="profile-bio"
                                    className={labelClass}
                                >
                                    Bio
                                </label>

                                <textarea
                                    id="profile-bio"
                                    value={bio}
                                    onChange={(event) =>
                                        setBio(event.target.value)
                                    }
                                    placeholder="Tell your team a bit about yourself..."
                                    rows={4}
                                    maxLength={500}
                                    className={`${inputClass} resize-y leading-6`}
                                />

                                <p className="mt-1.5 text-right text-xs text-slate-400">
                                    {bio.length}/500
                                </p>
                            </section>

                            {/* Skills */}
                            <section className="mt-6">
                                <h2 className="text-sm font-semibold text-slate-800">
                                    Skills &amp; Technologies
                                </h2>

                                <p className="mt-1 text-xs text-slate-500">
                                    Add the technologies you work with.
                                </p>

                                {skills.length === 0 ? (
                                    <p className="mt-3 text-sm text-slate-400">
                                        No skills added yet
                                    </p>
                                ) : (
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {skills.map((skill) => (
                                            <span
                                                key={skill}
                                                className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-[#4338CA]"
                                            >
                                                {skill}

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        removeSkill(skill)
                                                    }
                                                    aria-label={`Remove ${skill}`}
                                                    className="rounded-full text-indigo-400 transition hover:text-red-600"
                                                >
                                                    <X size={13} />
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                                    <input
                                        type="text"
                                        value={skillInput}
                                        onChange={(event) =>
                                            setSkillInput(event.target.value)
                                        }
                                        onKeyDown={(event) => {
                                            if (event.key === "Enter") {
                                                event.preventDefault();
                                                addSkill();
                                            }
                                        }}
                                        placeholder="Add skill (e.g. React, Node.js)"
                                        maxLength={40}
                                        className={`${inputClass} max-w-[400px]`}
                                    />

                                    <button
                                        type="button"
                                        onClick={addSkill}
                                        disabled={!skillInput.trim()}
                                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#4338CA] transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        <Plus size={15} />
                                        Add Skill
                                    </button>
                                </div>
                            </section>

                            {/* Email */}
                            <section className="mt-6">
                                <label
                                    htmlFor="profile-email"
                                    className={labelClass}
                                >
                                    Email Address
                                </label>

                                <input
                                    id="profile-email"
                                    type="email"
                                    value={user?.email || ""}
                                    readOnly
                                    className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500 outline-none"
                                />

                                <p className="mt-1.5 text-xs text-slate-400">
                                    Your email address cannot be edited here.
                                </p>
                            </section>

                            {/* Save and role */}
                            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
                                <button
                                    type="submit"
                                    disabled={saving || loadingProfile}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#4338CA] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#3730A3] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <Check size={16} />
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>

                                <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
                                    {user?.role || "Member"}
                                </span>
                            </div>

                            <p className="mt-4 text-xs leading-5 text-slate-400">
                                Your profile changes are saved to your Dev Hangout account.
                            </p>
                        </div>
                    </form>

                    <div className="py-6 text-center text-xs text-slate-400">
                        Dev Hangout · Developer Collaboration & Real-Time Workspace
                    </div>
                </div>
            </main>
        </div>
    );
}
