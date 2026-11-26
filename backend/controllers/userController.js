
import pool from "../config/db.js";

const getAuthenticatedUserId = (req) => {
    const id =
        req.user?.id ??
        req.user?.userId ??
        req.user?.user_id;

    const parsed = Number(id);

    return Number.isInteger(parsed) && parsed > 0
        ? parsed
        : null;
};

const mapProfile = (row, role) => {
    let skills = row.skills ?? [];

    if (typeof skills === "string") {
        try {
            skills = JSON.parse(skills);
        } catch {
            skills = [];
        }
    }

    return {
        id: row.id,
        name: row.name ?? "",
        email: row.email ?? "",
        ...(role ? { role } : {}),
        githubUrl: row.github_url ?? "",
        bio: row.bio ?? "",
        avatar: row.avatar ?? null,
        skills: Array.isArray(skills) ? skills : [],
        created_at: row.created_at,
    };
};

// GET /api/users/profile
export const getProfile = async (req, res, next) => {
    try {
        const userId = getAuthenticatedUserId(req);

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Invalid user ID. Please log in again.",
            });
        }

        const result = await pool.query(
            `SELECT
                id,
                name,
                email,
                github_url,
                bio,
                avatar,
                skills,
                created_at
             FROM public.users
             WHERE id = $1
             LIMIT 1`,
            [userId]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "User profile not found.",
            });
        }

        return res.status(200).json({
            success: true,
            profile: mapProfile(result.rows[0], req.user?.role),
        });
    } catch (error) {
        next(error);
    }
};

// PUT /api/users/profile
export const updateProfile = async (req, res, next) => {
    try {
        const userId = getAuthenticatedUserId(req);

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Invalid user ID. Please log in again.",
            });
        }

        const name =
            typeof req.body.name === "string"
                ? req.body.name.trim()
                : "";

        const githubUrl =
            typeof req.body.githubUrl === "string"
                ? req.body.githubUrl.trim()
                : "";

        const bio =
            typeof req.body.bio === "string"
                ? req.body.bio.trim()
                : "";

        const avatar =
            req.body.avatar == null || req.body.avatar === ""
                ? null
                : String(req.body.avatar);

        const skills = req.body.skills;

        // Validate name
        if (!name || name.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Name is required and must be at most 100 characters.",
            });
        }

        // Validate GitHub URL and bio
        if (githubUrl.length > 500 || bio.length > 500) {
            return res.status(400).json({
                success: false,
                message: "GitHub URL and bio must each be at most 500 characters.",
            });
        }

        if (githubUrl) {
            try {
                const url = new URL(githubUrl);

                if (
                    !["http:", "https:"].includes(url.protocol) ||
                    !["github.com", "www.github.com"].includes(
                        url.hostname.toLowerCase()
                    )
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Please enter a valid GitHub profile URL.",
                    });
                }
            } catch {
                return res.status(400).json({
                    success: false,
                    message: "Please enter a valid GitHub profile URL.",
                });
            }
        }

        // Validate avatar
        const allowedAvatars = new Set([
            "robot",
            "wizard",
            "person",
            "bird",
            "developer",
            "student",
            "astronaut",
        ]);

        if (avatar !== null && !allowedAvatars.has(avatar)) {
            return res.status(400).json({
                success: false,
                message: "Please choose a valid avatar.",
            });
        }

        // Validate skills
        if (
            !Array.isArray(skills) ||
            skills.length > 50 ||
            skills.some(
                (skill) =>
                    typeof skill !== "string" ||
                    !skill.trim() ||
                    skill.trim().length > 40
            )
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Skills must be an array of up to 50 names, each 1–40 characters long.",
            });
        }

        // Remove duplicate skills, ignoring letter case
        const normalizedSkills = [
            ...new Map(
                skills.map((skill) => {
                    const cleaned = skill.trim();
                    return [cleaned.toLowerCase(), cleaned];
                })
            ).values(),
        ];

        const result = await pool.query(
            `UPDATE public.users
             SET
                name = $1,
                github_url = $2,
                bio = $3,
                avatar = $4,
                skills = $5::jsonb
             WHERE id = $6
             RETURNING
                id,
                name,
                email,
                github_url,
                bio,
                avatar,
                skills,
                created_at`,
            [
                name,
                githubUrl || null,
                bio || null,
                avatar,
                JSON.stringify(normalizedSkills),
                userId,
            ]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "User profile not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile saved successfully.",
            profile: mapProfile(result.rows[0], req.user?.role),
        });
    } catch (error) {
        next(error);
    }
};
