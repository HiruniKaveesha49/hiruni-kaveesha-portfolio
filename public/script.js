const GITHUB_USERNAME = "HiruniKaveesha49";

const root = document.documentElement;
const navbar = document.getElementById("mainNavbar");
const navbarMenu = document.getElementById("navbarMenu");
const themeToggle = document.getElementById("themeToggle");
const projectModal = document.getElementById("projectModal");
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const backToTop = document.getElementById("backToTop");

/* =========================================================
   THEME
   ========================================================= */
function applyTheme(theme) {
  root.setAttribute("data-bs-theme", theme);
  localStorage.setItem("portfolio-theme", theme);

  const isDark = theme === "dark";

  themeToggle.innerHTML = isDark
    ? '<i class="bi bi-sun-fill" aria-hidden="true"></i>'
    : '<i class="bi bi-moon-stars-fill" aria-hidden="true"></i>';

  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Switch to light theme" : "Switch to dark theme"
  );
}

const savedTheme = localStorage.getItem("portfolio-theme");
const systemPrefersDark = window.matchMedia(
  "(prefers-color-scheme: dark)"
).matches;

applyTheme(savedTheme || (systemPrefersDark ? "dark" : "light"));

themeToggle.addEventListener("click", () => {
  const currentTheme = root.getAttribute("data-bs-theme");
  applyTheme(currentTheme === "dark" ? "light" : "dark");
});

/* =========================================================
   NAVIGATION, SCROLLING AND BACK-TO-TOP
   ========================================================= */
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetSelector = link.getAttribute("href");

    if (!targetSelector || targetSelector === "#") {
      return;
    }

    const target = document.querySelector(targetSelector);

    if (!target) {
      return;
    }

    event.preventDefault();
    target.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

    bootstrap.Collapse.getInstance(navbarMenu)?.hide();
  });
});

function updateScrollUI() {
  navbar.classList.toggle("scrolled", window.scrollY > 20);
  backToTop.classList.toggle("visible", window.scrollY > 650);
}

window.addEventListener("scroll", updateScrollUI, { passive: true });
updateScrollUI();

backToTop.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});

/* =========================================================
   HERO TYPING EFFECT
   ========================================================= */
const typingText = document.getElementById("typingText");

const roles = [
  "Management & IT Undergraduate",
  "Digital Solutions Enthusiast",
  "Team-Oriented Problem Solver"
];

let roleIndex = 0;
let characterIndex = roles[0].length;
let deleting = true;

function updateTypingText() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    typingText.textContent = roles[0];
    return;
  }

  const currentRole = roles[roleIndex];

  if (deleting) {
    characterIndex -= 1;
  } else {
    characterIndex += 1;
  }

  typingText.textContent = currentRole.slice(0, characterIndex);

  let delay = deleting ? 45 : 75;

  if (!deleting && characterIndex === currentRole.length) {
    deleting = true;
    delay = 1600;
  }

  if (deleting && characterIndex === 0) {
    deleting = false;
    roleIndex = (roleIndex + 1) % roles.length;
    delay = 350;
  }

  window.setTimeout(updateTypingText, delay);
}

window.setTimeout(updateTypingText, 1800);

/* =========================================================
   REVEAL ANIMATIONS AND PROGRESS BARS
   ========================================================= */
const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      entry.target.classList.add("visible");

      entry.target
        .querySelectorAll(".progress-bar[data-progress]")
        .forEach((bar) => {
          bar.style.width = `${bar.dataset.progress}%`;
        });

      observer.unobserve(entry.target);
    });
  },
  {
    threshold: 0.12
  }
);

document.querySelectorAll(".reveal").forEach((element) => {
  revealObserver.observe(element);
});

/* =========================================================
   PROJECT FILTER
   ========================================================= */
const filterButtons = document.querySelectorAll("[data-filter]");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((item) => {
      item.classList.remove("active");
      item.setAttribute("aria-pressed", "false");
    });

    button.classList.add("active");
    button.setAttribute("aria-pressed", "true");

    const selectedFilter = button.dataset.filter;
    const projectColumns = document.querySelectorAll(".project-column");

    projectColumns.forEach((column) => {
      const categories = column.dataset.category.split(" ");
      const shouldShow =
        selectedFilter === "all" || categories.includes(selectedFilter);

      column.classList.toggle("filter-hidden", !shouldShow);
    });
  });
});

/* =========================================================
   PROJECT MODAL
   ========================================================= */
projectModal.addEventListener("show.bs.modal", (event) => {
  const button = event.relatedTarget;

  if (!button) {
    return;
  }

  const title = button.dataset.title || "Project";
  const type = button.dataset.type || "Project";
  const description = button.dataset.description || "";
  const technologies = button.dataset.tech || "Not specified";
  const role = button.dataset.role || "Not specified";
  const link = button.dataset.link || "#";
  const iconClass = button.dataset.icon || "bi-grid-fill";

  document.getElementById("projectModalTitle").textContent = title;
  document.getElementById("projectModalType").textContent = type;
  document.getElementById("projectModalDescription").textContent =
    description;
  document.getElementById("projectModalTech").textContent = technologies;
  document.getElementById("projectModalRole").textContent = role;

  document.getElementById(
    "modalProjectIcon"
  ).innerHTML = `<i class="bi ${iconClass}" aria-hidden="true"></i>`;

  const modalLink = document.getElementById("projectModalLink");

  if (link && link !== "#") {
    modalLink.href = link;
    modalLink.classList.remove("d-none");
  } else {
    modalLink.href = "#";
    modalLink.classList.add("d-none");
  }
});

/* =========================================================
   GITHUB PUBLIC API
   ========================================================= */
function escapeHtml(value) {
  if (!value) return "";
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}

/* =========================================================
   DYNAMIC PROJECTS API
   ========================================================= */
async function loadProjects() {
  const container = document.getElementById("projectGrid");
  if (!container) return;
  
  try {
    const response = await fetch("/api/projects");
    if (!response.ok) throw new Error("Failed to load projects");
    
    const projects = await response.json();
    
    if (projects.length === 0) {
      container.innerHTML = '<div class="col-12 text-center text-body-secondary py-5">No projects found. Database might be empty.</div>';
      return;
    }
    
    let html = "";
    projects.forEach((project, index) => {
      const colors = ["visual-blue", "visual-green", "visual-orange", "visual-purple", "visual-red", "visual-dark"];
      const visualColor = colors[index % colors.length];
      
      const numStr = (index + 1).toString().padStart(2, '0');
      
      let filterCategory = "web";
      if (project.category.toLowerCase().includes("mobile")) filterCategory = "mobile";
      if (project.category.toLowerCase().includes("desktop")) filterCategory = "desktop";
      if (project.category.toLowerCase().includes("innovation") || project.category.toLowerCase().includes("extension")) filterCategory += " innovation";
      
      let techTags = "";
      if (project.technologies) {
          techTags = project.technologies.split(',').slice(0, 3).map(tech => `<span class="project-tag">${tech.trim()}</span>`).join('');
      }
      
      let codeLink = "";
      if (project.githubLink && project.githubLink.trim() !== "" && project.githubLink !== "#") {
          codeLink = `<a class="btn btn-outline-secondary rounded-pill" href="${project.githubLink}" target="_blank" rel="noreferrer"><i class="bi bi-github me-1" aria-hidden="true"></i> Code</a>`;
      }
      
      let iconClass = project.iconClass || "bi-kanban-fill";
      
      html += `
        <div class="col-md-6 col-xl-4 project-column reveal" data-category="${filterCategory}">
          <article class="project-card h-100">
            <div class="project-visual ${visualColor}">
              <div class="project-number">${numStr}</div>
              <i class="bi ${iconClass} project-icon" aria-hidden="true"></i>
              <span class="project-type">${escapeHtml(project.category)}</span>
            </div>
            
            <figure class="project-preview mb-0">
              <img src="${escapeHtml(project.imageUrl || 'images/project-task-management.svg')}" alt="${escapeHtml(project.title)}" loading="lazy">
              <figcaption>Illustrative project preview</figcaption>
            </figure>
            
            <div class="project-content">
              <h3 class="h4 fw-bold">${escapeHtml(project.title)}</h3>
              <p class="text-body-secondary">${escapeHtml(project.description)}</p>
              
              <div class="d-flex flex-wrap gap-2 mb-4">
                ${techTags}
              </div>
              
              <div class="d-flex flex-wrap gap-2 mt-auto">
                <button
                  class="btn btn-primary rounded-pill project-details"
                  type="button"
                  data-bs-toggle="modal"
                  data-bs-target="#projectModal"
                  data-title="${escapeHtml(project.title)}"
                  data-type="${escapeHtml(project.category)}"
                  data-icon="${iconClass}"
                  data-description="${escapeHtml(project.description)}"
                  data-tech="${escapeHtml(project.technologies)}"
                  data-role="${escapeHtml(project.individualRole)}"
                  data-link="${escapeHtml(project.githubLink || '#')}"
                >
                  View details
                </button>
                ${codeLink}
              </div>
            </div>
          </article>
        </div>
      `;
    });
    
    container.innerHTML = html;
    
    // Re-observe the dynamically added elements
    document.querySelectorAll("#projectGrid .reveal").forEach((element) => {
      if (typeof revealObserver !== "undefined") {
        revealObserver.observe(element);
      }
    });
    
  } catch (error) {
    console.error("Error loading projects:", error);
    container.innerHTML = '<div class="col-12 text-center text-danger py-5">Failed to load projects. Ensure the server and database are running.</div>';
  }
}


async function loadRepositories() {
  const container = document.getElementById("githubProjects");

  try {
    const response = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=4`
    );

    if (!response.ok) {
      throw new Error(`GitHub API request failed: ${response.status}`);
    }

    const repositories = await response.json();

    if (!repositories.length) {
      container.innerHTML = `
        <div class="col-12">
          <div class="alert alert-warning mb-0">
            No public repositories were found.
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = repositories
      .map(
        (repository) => `
          <div class="col-md-6">
            <article class="repo-card">
              <div class="d-flex justify-content-between align-items-start gap-3 mb-3">
                <span class="github-icon" style="width:44px;height:44px;border-radius:12px;font-size:1.2rem;">
                  <i class="bi bi-github" aria-hidden="true"></i>
                </span>

                <span class="small text-body-secondary">
                  ★ ${repository.stargazers_count}
                </span>
              </div>

              <h4 class="h5 fw-bold">
                <a
                  class="stretched-link"
                  href="${repository.html_url}"
                  target="_blank"
                  rel="noreferrer"
                >
                  ${escapeHtml(repository.name)}
                </a>
              </h4>

              <p class="small text-body-secondary">
                ${escapeHtml(repository.description || "No description provided.")}
              </p>

              <div class="d-flex justify-content-between gap-2 small">
                <span>${escapeHtml(repository.language || "Various")}</span>
                <span class="text-body-secondary">
                  Updated ${new Date(repository.updated_at).toLocaleDateString()}
                </span>
              </div>
            </article>
          </div>
        `
      )
      .join("");
  } catch (error) {
    console.error(error);

    container.innerHTML = `
      <div class="col-12">
        <div class="alert alert-danger mb-0" role="alert">
          GitHub repositories could not be loaded. Check the internet
          connection, username or API rate limit.
        </div>
      </div>
    `;
  }
}

loadRepositories();
loadProjects();

/* =========================================================
   BOOTSTRAP FORM VALIDATION
   ========================================================= */
contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  event.stopPropagation();

  if (!contactForm.checkValidity()) {
    contactForm.classList.add("was-validated");

    formStatus.textContent =
      "Please correct the highlighted fields.";

    formStatus.className =
      "mb-0 fw-semibold text-danger";

    return;
  }

  const submitButton = contactForm.querySelector('button[type="submit"]');
  const originalButtonHtml = submitButton.innerHTML;

  submitButton.disabled = true;
  submitButton.innerHTML =
    '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Sending...';

  formStatus.textContent = "";
  formStatus.className = "mb-0 fw-semibold";

  const formData = new FormData(contactForm);

  const payload = {
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    message: formData.get("message"),
    company: formData.get("company")
  };

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Message could not be sent.");
    }

    formStatus.textContent =
      "Thank you. Your message was sent successfully.";

    formStatus.className =
      "mb-0 fw-semibold text-success";

    contactForm.reset();
    contactForm.classList.remove("was-validated");
  } catch (error) {
    console.error(error);

    formStatus.textContent =
      error.message || "Something went wrong. Please try again.";

    formStatus.className =
      "mb-0 fw-semibold text-danger";
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = originalButtonHtml;
  }
});

/* =========================================================
   CURRENT YEAR AND BOOTSTRAP SCROLLSPY REFRESH
   ========================================================= */
document.getElementById("currentYear").textContent =
  new Date().getFullYear();

window.addEventListener("load", () => {
  bootstrap.ScrollSpy.getOrCreateInstance(document.body).refresh();
});
