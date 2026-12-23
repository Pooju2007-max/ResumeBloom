
CREATE DATABASE IF NOT EXISTS resume_builder;

USE resume_builder;

CREATE TABLE IF NOT EXISTS resumes (

    id INT AUTO_INCREMENT PRIMARY KEY,

    -- Personal Details
    full_name VARCHAR(100) NOT NULL,
    job_title VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    location VARCHAR(150) NOT NULL,
    profile_photo TEXT NULL,

    -- Professional Information
    summary TEXT NOT NULL,
    career_objective TEXT NULL,

    -- Multiple entries stored as JSON
    education JSON NOT NULL,
    experience JSON NOT NULL,
    internships JSON NULL,
    links JSON NULL,
    interests JSON NULL,
    projects JSON NULL,
    activities JSON NULL,
    achievements JSON NULL,
    languages JSON NULL,
    skills JSON NOT NULL,

    -- Resume design
    template VARCHAR(30) NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);
