
require("dotenv").config();

const express = require("express");
const path = require("path");
const db = require("./config/db");

const app = express();

app.use(express.json({ limit: "10mb" }));
app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || 3000;

// Validate resume data before saving
function validateResume(data) {
    const requiredFields = [
        "fullName",
        "jobTitle",
        "email",
        "phone",
        "location",
        "summary"
    ];

    for (const field of requiredFields) {
        if (
            !data[field] ||
            !String(data[field]).trim()
        ) {
            return `${field} is required.`;
        }
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(String(data.email).trim())) {
        return "Please enter a valid email address.";
    }

    if (String(data.summary).trim().length < 20) {
        return "Professional summary must contain at least 20 characters.";
    }

    if (!Array.isArray(data.education) || data.education.length === 0) {
        return "Please add at least one education entry.";
    }

    if (!Array.isArray(data.experience)) {
        return "Experience must be an array.";
    }

    if (!Array.isArray(data.skills) || data.skills.length === 0) {
        return "Please add at least one skill.";
    }

    const arrayFields = [
        "education",
        "experience",
        "internships",
        "links",
        "interests",
        "projects",
        "activities",
        "achievements",
        "languages",
        "skills"
    ];

    for (const field of arrayFields) {
        if (
            data[field] !== undefined &&
            !Array.isArray(data[field])
        ) {
            return `${field} must be an array.`;
        }
    }

    // Links must be an array of strings
    if (data.links) {
        for (const link of data.links) {
            if (typeof link !== "string") {
                return "Each link must be a text URL.";
            }
        }
    }

    const allowedTemplates = [
        "classic",
        "modern",
        "creative",
        "student"
    ];

    if (!allowedTemplates.includes(data.template)) {
        return "Please select a valid resume template.";
    }

    return null;
}

// Prepare data for MySQL
function prepareResume(data) {
    return [
        String(data.fullName).trim(),
        String(data.jobTitle).trim(),
        String(data.email).trim(),
        String(data.phone).trim(),
        String(data.location).trim(),

        data.profile_photo || data.profilePhoto || null,

        String(data.summary).trim(),
        data.career_objective || data.careerObjective || null,

        JSON.stringify(data.education || []),
        JSON.stringify(data.experience || []),
        JSON.stringify(data.internships || []),
        JSON.stringify(data.links || []),
        JSON.stringify(data.interests || []),
        JSON.stringify(data.projects || []),
        JSON.stringify(data.activities || []),
        JSON.stringify(data.achievements || []),
        JSON.stringify(data.languages || []),
        JSON.stringify(data.skills || []),

        data.template || "classic"
    ];
}

// Check server and database connection
app.get("/api/health", async (req, res) => {
    try {
        await db.query("SELECT 1");

        res.json({
            success: true,
            message: "Server and database are working!"
        });

    } catch (error) {
        console.error("Health Check Error:", error);

        res.status(500).json({
            success: false,
            message: "Database connection failed."
        });
    }
});

// Save a new resume
app.post("/api/resumes", async (req, res) => {
    try {
        const errorMessage = validateResume(req.body);

        if (errorMessage) {
            return res.status(400).json({
                success: false,
                message: errorMessage
            });
        }

        const sql = `
            INSERT INTO resumes (
                full_name,
                job_title,
                email,
                phone,
                location,
                profile_photo,
                summary,
                career_objective,
                education,
                experience,
                internships,
                links,
                interests,
                projects,
                activities,
                achievements,
                languages,
                skills,
                template
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const [result] = await db.execute(
            sql,
            prepareResume(req.body)
        );

        // Return both id and resumeId for frontend compatibility
        res.status(201).json({
            success: true,
            message: "Resume saved successfully!",
            id: result.insertId,
            resumeId: result.insertId
        });

    } catch (error) {
        console.error("Save Resume Error:", error);

        res.status(500).json({
            success: false,
            message: error.message || "Unable to save resume."
        });
    }
});
// Get all saved resumes
app.get("/api/resumes", async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT id, full_name, job_title, email, phone, template, created_at
             FROM resumes
             ORDER BY id DESC`
        );

        res.json({
            success: true,
            resumes: rows
        });

    } catch (error) {
        console.error("Get All Resumes Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve saved resumes."
        });
    }
});

app.get("/api/resumes", async (req, res) => {
    try {
        const [rows] = await db.execute(`
            SELECT id, full_name, job_title, email, phone,
                   template, created_at
            FROM resumes
            ORDER BY id DESC
        `);

        res.json({
            success: true,
            resumes: rows
        });
    } catch (error) {
        console.error("Get All Resumes Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve saved resumes."
        });
    }
});
// Get all saved resumes
app.get("/api/resumes", async (req, res) => {
    try {
        const [rows] = await db.execute(`
            SELECT id, full_name, job_title, email, phone,
                   template, created_at
            FROM resumes
            ORDER BY id DESC
        `);

        res.status(200).json({
            success: true,
            resumes: rows
        });

    } catch (error) {
        console.error("Get All Resumes Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Retrieve a resume by ID
app.get("/api/resumes/:id", async (req, res) => {
    try {
        const [rows] = await db.execute(
            "SELECT * FROM resumes WHERE id = ?",
            [req.params.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Resume not found."
            });
        }

        res.json({
            success: true,
            resume: rows[0]
        });

    } catch (error) {
        console.error("Get Resume Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve resume."
        });
    }
});

// Update an existing resume
app.put("/api/resumes/:id", async (req, res) => {
    try {
        const errorMessage = validateResume(req.body);

        if (errorMessage) {
            return res.status(400).json({
                success: false,
                message: errorMessage
            });
        }

        const sql = `
            UPDATE resumes SET
                full_name = ?,
                job_title = ?,
                email = ?,
                phone = ?,
                location = ?,
                profile_photo = ?,
                summary = ?,
                career_objective = ?,
                education = ?,
                experience = ?,
                internships = ?,
                links = ?,
                interests = ?,
                projects = ?,
                activities = ?,
                achievements = ?,
                languages = ?,
                skills = ?,
                template = ?
            WHERE id = ?
        `;

        const [result] = await db.execute(
            sql,
            [...prepareResume(req.body), req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Resume not found."
            });
        }

        res.json({
            success: true,
            message: "Resume updated successfully!",
            id: Number(req.params.id),
            resumeId: Number(req.params.id)
        });

    } catch (error) {
        console.error("Update Resume Error:", error);

        res.status(500).json({
            success: false,
            message: error.message || "Unable to update resume."
        });
    }
});

// Delete a resume
app.delete("/api/resumes/:id", async (req, res) => {
    try {
        const [result] = await db.execute(
            "DELETE FROM resumes WHERE id = ?",
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Resume not found."
            });
        }

        res.json({
            success: true,
            message: "Resume deleted successfully!"
        });

    } catch (error) {
        console.error("Delete Resume Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete resume."
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Resume Builder running at http://localhost:${PORT}`);
});
