const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");
const mongoose = require("mongoose");
const nodemailer = require("nodemailer");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/portfolio";

mongoose.connect(MONGODB_URI)
  .then(() => console.log("Connected to MongoDB at " + MONGODB_URI))
  .catch(err => {
    console.error("MongoDB connection error (Database functionality will be disabled):", err.message);
  });

// Models
const messageSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  subject: { type: String, required: true },
  message: { type: String, required: true },
  company: { type: String }, // Honeypot
  ip: { type: String },
  createdAt: { type: Date, default: Date.now }
});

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

const Message = mongoose.model("Message", messageSchema);
const Project = mongoose.model("Project", projectSchema);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
  })
);

app.use(express.json({ limit: "20kb" }));
app.use(express.urlencoded({ extended: false, limit: "20kb" }));

const apiRouter = express.Router();

apiRouter.use(
  "/contact",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 8,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many messages were sent from this connection. Please try again later."
    }
  })
);

app.use(express.static(PUBLIC_DIR, { extensions: ["html"] }));

function cleanText(value, maxLength) {
  return String(value || "")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function smtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_PORT &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.CONTACT_TO_EMAIL
  );
}

async function sendNotificationEmail(message) {
  if (!smtpConfigured()) {
    return false;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: String(process.env.SMTP_SECURE).toLowerCase() === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: process.env.CONTACT_TO_EMAIL,
    replyTo: message.email,
    subject: `[Portfolio] ${message.subject}`,
    text: [
      `Name: ${message.name}`,
      `Email: ${message.email}`,
      `Subject: ${message.subject}`,
      "",
      message.message
    ].join("\n")
  });

  return true;
}

// Middleware for Admin Auth
function requireAdmin(req, res, next) {
  const adminKey = req.get("x-admin-key");
  if (!process.env.ADMIN_KEY || adminKey !== process.env.ADMIN_KEY) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized."
    });
  }
  next();
}

apiRouter.get("/health", (req, res) => {
  res.json({
    success: true,
    service: "Hiruni Kaveesha Portfolio API",
    timestamp: new Date().toISOString(),
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
  });
});

apiRouter.post("/contact", async (req, res) => {
  try {
    // Honeypot field. Real visitors should leave it empty.
    if (cleanText(req.body.company, 100)) {
      return res.status(200).json({
        success: true,
        message: "Message received."
      });
    }

    const name = cleanText(req.body.name, 80);
    const email = cleanText(req.body.email, 120).toLowerCase();
    const subject = cleanText(req.body.subject, 140);
    const messageText = cleanText(req.body.message, 3000);

    if (name.length < 2) {
      return res.status(400).json({ success: false, message: "Please enter your name." });
    }

    if (!validEmail(email)) {
      return res.status(400).json({ success: false, message: "Please enter a valid email address." });
    }

    if (subject.length < 3) {
      return res.status(400).json({ success: false, message: "Please enter a subject." });
    }

    if (messageText.length < 10) {
      return res.status(400).json({ success: false, message: "Please enter a longer message." });
    }

    const newMessage = new Message({
      name,
      email,
      subject,
      message: messageText,
      ip: req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.socket.remoteAddress || ""
    });

    await newMessage.save();

    let emailSent = false;
    try {
      emailSent = await sendNotificationEmail(newMessage);
    } catch (emailError) {
      console.error("SMTP notification failed:", emailError.message);
    }

    return res.status(201).json({
      success: true,
      message: "Thank you. Your message was sent successfully.",
      emailNotification: emailSent
    });
  } catch (error) {
    console.error("Contact API error:", error);
    return res.status(500).json({
      success: false,
      message: "The message could not be saved. Please try again."
    });
  }
});

// Admin endpoint to read messages
apiRouter.get("/messages", requireAdmin, async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 }).limit(1000);
    return res.json({
      success: true,
      count: messages.length,
      messages
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Could not read messages." });
  }
});

// Project Endpoints
apiRouter.get("/projects", async (req, res) => {
  try {
    const projects = await Project.find();
    res.json({ success: true, projects });
  } catch (error) {
    res.status(500).json({ success: false, message: "Could not fetch projects." });
  }
});

apiRouter.post("/projects", requireAdmin, async (req, res) => {
  try {
    const project = new Project(req.body);
    await project.save();
    res.status(201).json({ success: true, project });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

apiRouter.put("/projects/:id", requireAdmin, async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!project) return res.status(404).json({ success: false, message: "Project not found" });
    res.json({ success: true, project });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

apiRouter.delete("/projects/:id", requireAdmin, async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ success: false, message: "Project not found" });
    res.json({ success: true, message: "Project deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

app.use("/api", apiRouter);
app.use("/.netlify/functions/api", apiRouter);

app.use((req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, "index.html"));
});

if (!process.env.NETLIFY && process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Portfolio running at http://localhost:${PORT}`);
  });
}

module.exports = app;
