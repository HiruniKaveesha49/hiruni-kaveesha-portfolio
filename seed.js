const mongoose = require("mongoose");
require("dotenv").config();

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/portfolio";

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  technologies: { type: String, required: true },
  image: { type: String, required: true },
  githubLink: { type: String },
  contribution: { type: String, required: true },
  category: { type: String, default: "web" },
  icon: { type: String, default: "bi-grid-fill" }
});

const Project = mongoose.model("Project", projectSchema);

const projects = [
  {
    title: "Task Management System",
    description: "A web-based system designed to organize tasks, manage project workflows and improve productivity through a structured interface.",
    technologies: "HTML, CSS, JavaScript, PHP, MySQL",
    image: "images/project-task-management.svg",
    githubLink: "https://github.com/Dayaleeswaran/TaskManagement",
    contribution: "Full-Stack Development, Database Design",
    category: "web",
    icon: "bi-kanban-fill"
  },
  {
    title: "Campus Connect Mobile Application",
    description: "A mobile application designed to improve communication, engagement and access to campus information and services.",
    technologies: "Java, Android Studio, Firebase",
    image: "images/project-campus-connect.svg",
    githubLink: "https://github.com/HiruniKaveesha49/CampusConnectMobileApplication",
    contribution: "Mobile Development, UI/UX Design",
    category: "mobile",
    icon: "bi-phone-fill"
  },
  {
    title: "Hospital Theater Management System",
    description: "A robust system to streamline hospital theater scheduling, resource allocation, and patient tracking.",
    technologies: "Java, Spring Boot, MySQL",
    image: "images/project-hospital.svg",
    githubLink: "",
    contribution: "Backend Development, System Architecture",
    category: "web",
    icon: "bi-hospital-fill"
  },
  {
    title: "UNIMATE Smart Student Companion App",
    description: "An AI-driven mobile application to help students organize their academic life, track progress, and receive personalized study recommendations.",
    technologies: "React Native, Node.js, MongoDB",
    image: "images/project-unimate.svg",
    githubLink: "",
    contribution: "Frontend Development, API Integration",
    category: "mobile",
    icon: "bi-backpack-fill"
  },
  {
    title: "C++ Mini Game Collection",
    description: "A collection of classic arcade-style mini-games developed entirely in C++ with custom algorithms.",
    technologies: "C++, SDL2",
    image: "images/project-games.svg",
    githubLink: "",
    contribution: "Game Logic, Physics implementation",
    category: "desktop",
    icon: "bi-controller"
  },
  {
    title: "RudraSafe",
    description: "An innovative digital safety solution developed for disaster management and emergency response coordination.",
    technologies: "Python, Django, React",
    image: "images/project-rudrasafe.svg",
    githubLink: "",
    contribution: "Full-Stack Development",
    category: "innovation",
    icon: "bi-shield-fill-check"
  }
];

mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log("Connected to MongoDB for seeding...");
    
    // Clear existing projects
    await Project.deleteMany({});
    console.log("Cleared existing projects.");

    // Insert new projects
    await Project.insertMany(projects);
    console.log("Successfully inserted seed projects.");

    mongoose.disconnect();
  })
  .catch(err => {
    console.error("Seeding error:", err);
    process.exit(1);
  });
