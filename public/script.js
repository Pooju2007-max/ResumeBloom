
"use strict";

// ==========================================
// RESUMEBLOOM - ONLINE RESUME BUILDER
// ==========================================

const form = document.getElementById("resumeForm");

let savedResumeId = null;
let savedResumeSnapshot = null;

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function getValue(id) {
    const element = document.getElementById(id);
    return element ? element.value.trim() : "";
}

function setText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value || "";
    }
}

function splitItems(value) {
    return value
        .split(",")
        .map(item => item.trim())
        .filter(item => item.length > 0);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function renderList(id, items, emptyMessage = "Not provided") {
    const container = document.getElementById(id);

    if (!container) return;

    if (!items || items.length === 0) {
        container.textContent = emptyMessage;
        return;
    }

    container.innerHTML = items.map(item => {
        if (typeof item === "string") {
            return `<div class="preview-item">
                <p>${escapeHTML(item)}</p>
            </div>`;
        }

        const values = Object.values(item).filter(value =>
            value && String(value).trim()
        );

        return `<div class="preview-item">
            ${values.map(value =>
                `<p>${escapeHTML(value)}</p>`
            ).join("")}
        </div>`;
    }).join("");
}
// ==========================================
// ADD DYNAMIC FORM ENTRIES
// ==========================================

function createEntry(containerId, fields, className) {
    const container = document.getElementById(containerId);

    if (!container) {
        alert("Form section not found: " + containerId);
        return;
    }

    const entry = document.createElement("div");
    entry.className = className + " dynamic-entry";

    fields.forEach(field => {
        const element = document.createElement(
            field.type === "textarea" ? "textarea" : "input"
        );

        if (field.type !== "textarea") {
            element.type = field.type || "text";
        }

        element.className = field.className;
        element.placeholder = field.placeholder;

        if (field.required) {
            element.required = true;
        }

        if (field.maxLength) {
            element.maxLength = field.maxLength;
        }

        entry.appendChild(element);
    });

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "remove-entry-btn";
    removeButton.textContent = "Remove";

    removeButton.addEventListener("click", () => {
        entry.remove();
        updatePreview();
    });

    entry.appendChild(removeButton);
    container.appendChild(entry);

    updatePreview();
}

function addEducation() {
    createEntry("educationContainer", [
        {
            className: "qualification",
            placeholder: "Qualification",
            required: true
        },
        {
            className: "institution",
            placeholder: "School / College / University",
            required: true
        },
        {
            className: "eduYear",
            placeholder: "Year",
            required: true
        }
    ], "education-entry");
}

function addExperience() {
    createEntry("experienceContainer", [
        {
            className: "role",
            placeholder: "Job Role"
        },
        {
            className: "company",
            placeholder: "Company Name"
        },
        {
            className: "duration",
            placeholder: "Duration"
        },
        {
            className: "responsibilities",
            placeholder: "Describe your responsibilities",
            type: "textarea"
        }
    ], "experience-entry");
}

function addInternship() {
    createEntry("internshipsContainer", [
        {
            className: "internRole",
            placeholder: "Internship Role"
        },
        {
            className: "internCompany",
            placeholder: "Company Name"
        },
        {
            className: "internDuration",
            placeholder: "Duration"
        },
        {
            className: "internDescription",
            placeholder: "Describe your internship",
            type: "textarea"
        }
    ], "internship-entry");
}

function addProject() {
    createEntry("projectsContainer", [
        {
            className: "projectName",
            placeholder: "Project Name"
        },
        {
            className: "projectTech",
            placeholder: "Technologies Used"
        },
        {
            className: "projectDescription",
            placeholder: "Project Description",
            type: "textarea"
        },
        {
            className: "projectLink",
            placeholder: "Project Link (optional)",
            type: "url"
        }
    ], "project-entry");
}

function addActivity() {
    createEntry("activitiesContainer", [
        {
            className: "activityName",
            placeholder: "Activity Name"
        },
        {
            className: "activityDescription",
            placeholder: "Activity Description",
            type: "textarea"
        }
    ], "activity-entry");
}

function addAchievement() {
    createEntry("achievementsContainer", [
        {
            className: "achievementName",
            placeholder: "Achievement / Certification"
        },
        {
            className: "achievementYear",
            placeholder: "Year"
        },
        {
            className: "achievementDescription",
            placeholder: "Description",
            type: "textarea"
        }
    ], "achievement-entry");
}

// Make functions available to HTML onclick attributes.
window.addEducation = addEducation;
window.addExperience = addExperience;
window.addInternship = addInternship;
window.addProject = addProject;
window.addActivity = addActivity;
window.addAchievement = addAchievement;

// ==========================================
// COLLECT RESUME DATA
// ==========================================

function collectResumeData() {

    const education = Array.from(
        document.querySelectorAll("#educationContainer .education-entry")
    ).map(entry => ({
        qualification: entry.querySelector(".qualification")?.value.trim() || "",
        institution: entry.querySelector(".institution")?.value.trim() || "",
        year: entry.querySelector(".eduYear")?.value.trim() || ""
    }));

    const experience = Array.from(
        document.querySelectorAll("#experienceContainer .experience-entry")
    ).map(entry => ({
        role: entry.querySelector(".role")?.value.trim() || "",
        company: entry.querySelector(".company")?.value.trim() || "",
        duration: entry.querySelector(".duration")?.value.trim() || "",
        details: entry.querySelector(".responsibilities")?.value.trim() || ""
    }));

    const internships = Array.from(
        document.querySelectorAll("#internshipsContainer .internship-entry")
    ).map(entry => ({
        role: entry.querySelector(".internRole")?.value.trim() || "",
        company: entry.querySelector(".internCompany")?.value.trim() || "",
        duration: entry.querySelector(".internDuration")?.value.trim() || "",
        details: entry.querySelector(".internDescription")?.value.trim() || ""
    }));

    const projects = Array.from(
        document.querySelectorAll("#projectsContainer .project-entry")
    ).map(entry => ({
        name: entry.querySelector(".projectName")?.value.trim() || "",
        technologies: entry.querySelector(".projectTech")?.value.trim() || "",
        description: entry.querySelector(".projectDescription")?.value.trim() || "",
        link: entry.querySelector(".projectLink")?.value.trim() || ""
    }));

    const activities = Array.from(
        document.querySelectorAll("#activitiesContainer .activity-entry")
    ).map(entry => ({
        name: entry.querySelector(".activityName")?.value.trim() || "",
        description: entry.querySelector(".activityDescription")?.value.trim() || ""
    }));

    const achievements = Array.from(
        document.querySelectorAll("#achievementsContainer .achievement-entry")
    ).map(entry => ({
        name: entry.querySelector(".achievementName")?.value.trim() || "",
        year: entry.querySelector(".achievementYear")?.value.trim() || "",
        description: entry.querySelector(".achievementDescription")?.value.trim() || ""
    }));

    return {
        fullName: getValue("fullName"),
        jobTitle: getValue("jobTitle"),
        email: getValue("email"),
        phone: getValue("phone"),
        location: getValue("location"),

        profile_photo: getValue("profilePhoto"),

        summary: getValue("summary"),
        career_objective: getValue("careerObjective"),

        education,
        experience,
        internships,
        projects,
        activities,
        achievements,
links: [
    getValue("linkedin"),
    getValue("github"),
    getValue("portfolio")
].filter(Boolean),

        interests: splitItems(getValue("interests")),
        languages: splitItems(getValue("languages")),
        skills: splitItems(getValue("skills")),

        template: getValue("template") || "classic"
    };
}

// ==========================================
// VALIDATE RESUME INPUTS
// ==========================================

function validateResume(data) {

    if (!data.fullName) {
        alert("Please enter your full name.");
        document.getElementById("fullName")?.focus();
        return false;
    }

    if (!/^[a-zA-Z][a-zA-Z\s.'-]{1,99}$/.test(data.fullName)) {
        alert("Please enter a valid full name.");
        document.getElementById("fullName")?.focus();
        return false;
    }

    if (!data.jobTitle) {
        alert("Please enter your job title.");
        document.getElementById("jobTitle")?.focus();
        return false;
    }

    if (!data.email) {
        alert("Please enter your email address.");
        document.getElementById("email")?.focus();
        return false;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(data.email)) {
        alert("Please enter a valid email address.");
        document.getElementById("email")?.focus();
        return false;
    }

    if (!data.phone) {
        alert("Please enter your phone number.");
        document.getElementById("phone")?.focus();
        return false;
    }

    const phonePattern = /^\+?[0-9\s().-]{7,20}$/;

    if (!phonePattern.test(data.phone)) {
        alert("Please enter a valid phone number.");
        document.getElementById("phone")?.focus();
        return false;
    }

    if (!data.location) {
        alert("Please enter your location.");
        document.getElementById("location")?.focus();
        return false;
    }

    if (!data.summary) {
        alert("Please enter your professional summary.");
        document.getElementById("summary")?.focus();
        return false;
    }

    if (data.summary.length < 20) {
        alert("Your professional summary must contain at least 20 characters.");
        document.getElementById("summary")?.focus();
        return false;
    }

    if (data.education.length === 0) {
        alert("Please enter at least one education detail.");
        return false;
    }

    for (const item of data.education) {
        if (!item.qualification || !item.institution || !item.year) {
            alert("Please complete all fields in your education section.");
            return false;
        }
    }

    if (data.skills.length === 0) {
        alert("Please enter at least one skill.");
        document.getElementById("skills")?.focus();
        return false;
    }

    // Check that optional repeated entries are either fully completed
    // or completely empty.

    const sections = [
        {
            items: data.experience,
            fields: ["role", "company", "duration", "details"],
            name: "Work Experience"
        },
        {
            items: data.internships,
            fields: ["role", "company", "duration", "details"],
            name: "Internship"
        },
        {
            items: data.projects,
            fields: ["name", "technologies", "description"],
            name: "Project"
        },
        {
            items: data.activities,
            fields: ["name", "description"],
            name: "Activity"
        },
        {
            items: data.achievements,
            fields: ["name", "year", "description"],
            name: "Achievement"
        }
    ];

    for (const section of sections) {
        for (const item of section.items) {
            const values = section.fields.map(field => item[field] || "");
            const hasSomeValue = values.some(value => value.trim());
            const hasMissingValue = values.some(value => !value.trim());

            if (hasSomeValue && hasMissingValue) {
                alert("Please complete all required fields in the " + section.name + " section.");
                return false;
            }
        }
    }

    // Validate optional links when provided.

   

   for (const link of data.links) {
    if (!isValidURL(link)) {
        alert("Please enter a valid LinkedIn, GitHub or Portfolio URL.");
        return false;
    }
}

    for (const project of data.projects) {
        if (project.link && !isValidURL(project.link)) {
            alert("Please enter a valid project URL.");
            return false;
        }
    }

    return true;
}

function isValidURL(value) {
    try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
}

// ==========================================
// LIVE RESUME PREVIEW
// ==========================================

function updatePreview() {

    const data = collectResumeData();

    setText("previewName", data.fullName || "Your Name");
    setText("previewJob", data.jobTitle || "Your Job Title");

    setText(
        "previewContact",
        [data.email, data.phone, data.location]
            .filter(Boolean)
            .join(" | ") || "Email | Phone | Location"
    );

    setText("previewSummary", data.summary || "Your professional summary will appear here.");

    setText("previewCareerObjective", data.career_objective);

    setText("previewSkills", data.skills.join(", ") || "Your skills will appear here.");

    renderList("previewEducation", data.education);
    renderList("previewExperience", data.experience);
    renderList("previewInternships", data.internships);
    renderList("previewProjects", data.projects);
    renderList("previewActivities", data.activities);
    renderList("previewAchievements", data.achievements);

    setText("previewInterests", data.interests.join(", "));
    setText("previewLanguages", data.languages.join(", "));

   const linksText = data.links.join(" | ");

    setText("previewLinks", linksText);

    const preview = document.getElementById("resumePreview");

    if (preview) {
        preview.className = "resume-preview " + data.template;
    }

    const photoInput = document.getElementById("profilePhoto");
    const previewPhoto = document.getElementById("previewPhoto");

    if (photoInput && previewPhoto && photoInput.files?.[0]) {
        const file = photoInput.files[0];

        if (file.type.startsWith("image/")) {
            previewPhoto.src = URL.createObjectURL(file);
            previewPhoto.style.display = "block";
        }
    }
}

// ==========================================
// TEMPLATE SELECTION
// ==========================================

function selectTemplate(templateName) {

    const templateSelect = document.getElementById("template");

    if (templateSelect) {
        templateSelect.value = templateName;
    }

    updatePreview();

    document.getElementById("builder")?.scrollIntoView({
        behavior: "smooth"
    });
}

window.selectTemplate = selectTemplate;

// ==========================================
// SAVE RESUME TO MYSQL
// ==========================================

async function saveResume(event) {

    if (event) {
        event.preventDefault();
    }

    const data = collectResumeData();

    if (!validateResume(data)) {
        return;
    }

    const saveButton = form.querySelector(".save-btn");

    if (saveButton) {
        saveButton.disabled = true;
        saveButton.textContent = "Saving...";
    }

    try {

        const url = savedResumeId
            ? `/api/resumes/${savedResumeId}`
            : "/api/resumes";

        const method = savedResumeId ? "PUT" : "POST";

        const response = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        let result;

        try {
            result = await response.json();
        } catch {
            throw new Error("The server returned an invalid response.");
        }

        if (!response.ok) {
            throw new Error(
                result.message || "Unable to save the resume."
            );
        }

        const returnedId =
            result.id ??
            result.data?.id ??
            result.resume?.id;

        if (returnedId !== undefined && returnedId !== null) {
            savedResumeId = returnedId;
        }

        if (!savedResumeId) {
            throw new Error(
                "The server did not return the saved resume ID. Please check your backend response."
            );
        }

        // Save a snapshot so changes made after saving require another save.
        savedResumeSnapshot = JSON.stringify(data);

        updatePreview();

        alert(
            "Resume saved successfully! You can now download your PDF."
        );

    } catch (error) {

        console.error("Resume saving error:", error);

        alert(
            "Resume could not be saved.\n\n" + error.message
        );

    } finally {

        if (saveButton) {
            saveButton.disabled = false;
            saveButton.textContent = "Save Resume";
        }
    }
}

// ==========================================
// DOWNLOAD PDF
// ==========================================

function downloadResume() {

    const data = collectResumeData();

    if (!savedResumeId || !savedResumeSnapshot) {
        alert("Please save your resume first before downloading the PDF.");
        return;
    }

    if (!validateResume(data)) {
        return;
    }

    // Do not download if the form has changed since the last save.
    if (JSON.stringify(data) !== savedResumeSnapshot) {
        alert("You have made changes to your resume. Please save the updated resume before downloading the PDF.");
        return;
    }

    updatePreview();

    const originalTitle = document.title;
    document.title = (data.fullName || "My") + "_Resume";

    window.print();

    document.title = originalTitle;
}

window.downloadResume = downloadResume;

// ==========================================
// EVENT LISTENERS
// ==========================================

if (!form) {
    console.error("Resume form with ID 'resumeForm' was not found.");
} else {

    form.addEventListener("submit", saveResume);

    // Update live preview when the user types or changes an input.
    form.addEventListener("input", updatePreview);
    form.addEventListener("change", updatePreview);
}

// Initial preview
document.addEventListener("DOMContentLoaded", updatePreview);

updatePreview();

// ==========================================
// SAVED RESUMES - VIEW, EDIT AND DELETE
// ==========================================

function parseSavedJSON(value) {
    if (Array.isArray(value)) return value;
    if (!value) return [];

    try {
        return JSON.parse(value);
    } catch {
        return [];
    }
}


async function loadSavedResumes() {
    const container = document.getElementById("savedResumesList");
    const section = document.getElementById("savedResumes");

    if (!container) return;

    container.textContent = "Loading saved resumes...";

    try {
        const response = await fetch("/api/resumes");
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to load resumes.");
        }

        const resumes = result.resumes || [];

        // Create or update dashboard statistics.
        let stats = document.getElementById("resumeDashboardStats");

        if (!stats && section) {
            stats = document.createElement("div");
            stats.id = "resumeDashboardStats";
            stats.className = "resume-dashboard-stats";

            section.insertBefore(stats, container);
        }

        if (stats) {
            stats.innerHTML = `
                <div class="stat-card">
                    <span class="stat-icon">📄</span>
                    <div>
                        <h3>${resumes.length}</h3>
                        <p>Total Saved Resumes</p>
                    </div>
                </div>
                <div class="stat-card">
                    <span class="stat-icon">✨</span>
                    <div>
                        <h3>${resumes.length > 0 ? "Active" : "Ready"}</h3>
                        <p>Your Resume Collection</p>
                    </div>
                </div>
            `;
        }

        container.innerHTML = "";

        if (resumes.length === 0) {
            container.innerHTML = `
                <div class="empty-resumes">
                    <div class="empty-icon">📁</div>
                    <h3>No resumes saved yet</h3>
                    <p>Create your first professional resume to see it here.</p>
                    <a href="#builder" class="empty-create-btn">
                        Create New Resume
                    </a>
                </div>
            `;
            return;
        }

        const grid = document.createElement("div");
        grid.className = "saved-resumes-grid";

        resumes.forEach(resume => {
            const card = document.createElement("div");
            card.className = "saved-resume-card";

            const date = resume.created_at
                ? new Date(resume.created_at).toLocaleDateString()
                : "Date unavailable";

            const heading = document.createElement("h3");
            heading.textContent = resume.full_name || "Untitled Resume";

            const job = document.createElement("p");
            job.className = "resume-card-job";
            job.textContent = resume.job_title || "No job title";

            const email = document.createElement("p");
            email.className = "resume-card-email";
            email.textContent = resume.email || "";

            const dateText = document.createElement("p");
            dateText.className = "resume-card-date";
            dateText.textContent = "Saved: " + date;

            const actions = document.createElement("div");
            actions.className = "resume-card-actions";

            const viewButton = document.createElement("button");
            viewButton.type = "button";
            viewButton.className = "view-resume-btn";
            viewButton.textContent = "View";
            viewButton.addEventListener("click", () => {
                openSavedResume(resume.id, "view");
            });

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "edit-resume-btn";
            editButton.textContent = "Edit";
            editButton.addEventListener("click", () => {
                openSavedResume(resume.id, "edit");
            });

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "delete-resume-btn";
            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click", () => {
                deleteSavedResume(resume.id, resume.full_name);
            });

            actions.append(viewButton, editButton, deleteButton);
            card.append(heading, job, email, dateText, actions);
            grid.appendChild(card);
        });

        container.appendChild(grid);

    } catch (error) {
        console.error(error);
        container.textContent = error.message;
    }
}

    

        
           

// Load a saved resume into the form
async function openSavedResume(id, mode) {
    try {
        const response = await fetch(`/api/resumes/${id}`);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to open resume.");
        }

        const resume = result.resume;

        const education = parseSavedJSON(resume.education);
        const experience = parseSavedJSON(resume.experience);
        const internships = parseSavedJSON(resume.internships);
        const projects = parseSavedJSON(resume.projects);
        const activities = parseSavedJSON(resume.activities);
        const achievements = parseSavedJSON(resume.achievements);
        const links = parseSavedJSON(resume.links);

        const setValue = (field, value) => {
            const element = document.getElementById(field);
            if (element) element.value = value ?? "";
        };

        setValue("fullName", resume.full_name);
        setValue("jobTitle", resume.job_title);
        setValue("email", resume.email);
        setValue("phone", resume.phone);
        setValue("location", resume.location);
        setValue("profilePhoto", resume.profile_photo);
        setValue("summary", resume.summary);
        setValue("careerObjective", resume.career_objective);
        setValue("interests", parseSavedJSON(resume.interests).join(", "));
        setValue("languages", parseSavedJSON(resume.languages).join(", "));
        setValue("skills", parseSavedJSON(resume.skills).join(", "));
        setValue("template", resume.template || "classic");

        setValue("linkedin", links[0] || "");
        setValue("github", links[1] || "");
        setValue("portfolio", links[2] || "");

        // Clear existing repeated entries
        const sections = [
            "educationContainer",
            "experienceContainer",
            "internshipsContainer",
            "projectsContainer",
            "activitiesContainer",
            "achievementsContainer"
        ];

        sections.forEach(section => {
            document.getElementById(section).innerHTML = "";
        });

        // Restore education
        education.forEach(item => {
            addEducation();
            const entry = document.querySelector(
                "#educationContainer .education-entry:last-child"
            );
            entry.querySelector(".qualification").value = item.qualification || "";
            entry.querySelector(".institution").value = item.institution || "";
            entry.querySelector(".eduYear").value = item.year || "";
        });

        // Restore work experience
        experience.forEach(item => {
            addExperience();
            const entry = document.querySelector(
                "#experienceContainer .experience-entry:last-child"
            );
            entry.querySelector(".role").value = item.role || "";
            entry.querySelector(".company").value = item.company || "";
            entry.querySelector(".duration").value = item.duration || "";
            entry.querySelector(".responsibilities").value = item.details || "";
        });

        // Restore internships
        internships.forEach(item => {
            addInternship();
            const entry = document.querySelector(
                "#internshipsContainer .internship-entry:last-child"
            );
            entry.querySelector(".internRole").value = item.role || "";
            entry.querySelector(".internCompany").value = item.company || "";
            entry.querySelector(".internDuration").value = item.duration || "";
            entry.querySelector(".internDescription").value = item.details || "";
        });

        // Restore projects
        projects.forEach(item => {
            addProject();
            const entry = document.querySelector(
                "#projectsContainer .project-entry:last-child"
            );
            entry.querySelector(".projectName").value = item.name || "";
            entry.querySelector(".projectTech").value = item.technologies || "";
            entry.querySelector(".projectDescription").value = item.description || "";
            entry.querySelector(".projectLink").value = item.link || "";
        });

        // Restore activities
        activities.forEach(item => {
            addActivity();
            const entry = document.querySelector(
                "#activitiesContainer .activity-entry:last-child"
            );
            entry.querySelector(".activityName").value = item.name || "";
            entry.querySelector(".activityDescription").value = item.description || "";
        });

        // Restore achievements
        achievements.forEach(item => {
            addAchievement();
            const entry = document.querySelector(
                "#achievementsContainer .achievement-entry:last-child"
            );
            entry.querySelector(".achievementName").value = item.name || "";
            entry.querySelector(".achievementYear").value = item.year || "";
            entry.querySelector(".achievementDescription").value = item.description || "";
        });

        // Mark this as the currently selected saved resume.
        savedResumeId = Number(id);

        updatePreview();

        // Set the snapshot only when viewing, so PDF download is allowed
        // for the unchanged saved version.
        const currentData = collectResumeData();
        savedResumeSnapshot = JSON.stringify(currentData);

        document.getElementById("builder").scrollIntoView({
            behavior: "smooth"
        });

        if (mode === "edit") {
            alert("Resume loaded for editing. Make your changes and click Save Resume to update it.");
        } else {
            alert("Saved resume loaded. You can view its preview or edit it.");
        }

    } catch (error) {
        console.error(error);
        alert("Unable to open resume: " + error.message);
    }
}

// Delete a saved resume
async function deleteSavedResume(id, name) {
    const confirmed = confirm(
        `Are you sure you want to delete the resume for ${name}?`
    );

    if (!confirmed) return;

    try {
        const response = await fetch(`/api/resumes/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to delete resume.");
        }

        if (Number(savedResumeId) === Number(id)) {
            savedResumeId = null;
            savedResumeSnapshot = null;
        }

        alert("Resume deleted successfully!");

        loadSavedResumes();

    } catch (error) {
        console.error(error);
        alert("Delete failed: " + error.message);
    }
}

window.loadSavedResumes = loadSavedResumes;
window.openSavedResume = openSavedResume;
window.deleteSavedResume = deleteSavedResume;

// Load saved resumes when the page opens
document.addEventListener("DOMContentLoaded", () => {
    loadSavedResumes();
});

