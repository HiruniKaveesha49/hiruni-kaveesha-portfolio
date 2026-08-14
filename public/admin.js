let adminKey = localStorage.getItem('adminKey') || '';

const loginSection = document.getElementById('loginSection');
const dashboardSection = document.getElementById('dashboardSection');
const loginBtn = document.getElementById('loginBtn');
const adminKeyInput = document.getElementById('adminKeyInput');
const loginError = document.getElementById('loginError');
const logoutBtn = document.getElementById('logoutBtn');

const messagesTableBody = document.getElementById('messagesTableBody');
const projectsTableBody = document.getElementById('projectsTableBody');

const projectModal = new bootstrap.Modal(document.getElementById('projectEditModal'));
const projectForm = document.getElementById('projectForm');
const saveProjectBtn = document.getElementById('saveProjectBtn');

// Initial Check
if (adminKey) {
  verifyAndLoad();
}

loginBtn.addEventListener('click', () => {
  adminKey = adminKeyInput.value.trim();
  verifyAndLoad();
});

logoutBtn.addEventListener('click', () => {
  adminKey = '';
  localStorage.removeItem('adminKey');
  dashboardSection.style.display = 'none';
  loginSection.style.display = 'block';
});

async function verifyAndLoad() {
  try {
    const res = await fetch('/api/messages', { headers: { 'x-admin-key': adminKey } });
    if (!res.ok) throw new Error('Invalid Key');
    
    localStorage.setItem('adminKey', adminKey);
    loginError.style.display = 'none';
    loginSection.style.display = 'none';
    dashboardSection.style.display = 'block';
    
    loadMessages();
    loadProjects();
  } catch (error) {
    loginError.style.display = 'block';
    adminKey = '';
    localStorage.removeItem('adminKey');
  }
}

async function loadMessages() {
  const res = await fetch('/api/messages', { headers: { 'x-admin-key': adminKey } });
  const data = await res.json();
  if (data.success) {
    messagesTableBody.innerHTML = data.messages.map(m => `
      <tr>
        <td>${new Date(m.createdAt).toLocaleString()}</td>
        <td>${m.name}</td>
        <td>${m.email}</td>
        <td>${m.subject}</td>
        <td>${m.message}</td>
      </tr>
    `).join('');
  }
}

async function loadProjects() {
  const res = await fetch('/api/projects');
  const data = await res.json();
  if (data.success) {
    window.projectsData = data.projects;
    projectsTableBody.innerHTML = data.projects.map(p => `
      <tr>
        <td>${p.title}</td>
        <td>${p.category}</td>
        <td>${p.technologies}</td>
        <td>
          <button class="btn btn-sm btn-primary edit-project-btn rounded-pill" data-id="${p._id}">Edit</button>
          <button class="btn btn-sm btn-danger delete-project-btn rounded-pill" data-id="${p._id}">Delete</button>
        </td>
      </tr>
    `).join('');
  }
}

document.getElementById('addProjectBtn').addEventListener('click', () => {
  projectForm.reset();
  document.getElementById('projectId').value = '';
});

projectsTableBody.addEventListener('click', async (e) => {
  if (e.target.classList.contains('edit-project-btn')) {
    const id = e.target.dataset.id;
    const project = window.projectsData.find(p => p._id === id);
    if (project) {
      document.getElementById('projectId').value = project._id;
      document.getElementById('projectTitle').value = project.title;
      document.getElementById('projectCategory').value = project.category;
      document.getElementById('projectDescription').value = project.description;
      document.getElementById('projectTechnologies').value = project.technologies;
      document.getElementById('projectImage').value = project.image;
      document.getElementById('projectGithub').value = project.githubLink || '';
      document.getElementById('projectContribution').value = project.contribution;
      document.getElementById('projectIcon').value = project.icon;
      projectModal.show();
    }
  } else if (e.target.classList.contains('delete-project-btn')) {
    const id = e.target.dataset.id;
    if (confirm('Are you sure you want to delete this project?')) {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
        headers: { 'x-admin-key': adminKey }
      });
      if (res.ok) loadProjects();
    }
  }
});

saveProjectBtn.addEventListener('click', async () => {
  const id = document.getElementById('projectId').value;
  const projectData = {
    title: document.getElementById('projectTitle').value,
    category: document.getElementById('projectCategory').value,
    description: document.getElementById('projectDescription').value,
    technologies: document.getElementById('projectTechnologies').value,
    image: document.getElementById('projectImage').value,
    githubLink: document.getElementById('projectGithub').value,
    contribution: document.getElementById('projectContribution').value,
    icon: document.getElementById('projectIcon').value
  };

  const method = id ? 'PUT' : 'POST';
  const url = id ? `/api/projects/${id}` : '/api/projects';

  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'x-admin-key': adminKey
    },
    body: JSON.stringify(projectData)
  });

  if (res.ok) {
    projectModal.hide();
    loadProjects();
  } else {
    alert('Failed to save project');
  }
});
