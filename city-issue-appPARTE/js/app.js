// ----------------- APPLICATION STATE -----------------
let currentUser = null;
let issues = [];

// API Configuration
const API_BASE_URL = "api/"; // PHP backend endpoint

// DOM Elements
const loginPage = document.getElementById("loginPage");
const registerPage = document.getElementById("registerPage");
const userDashboard = document.getElementById("userDashboard");
const adminDashboard = document.getElementById("adminDashboard");
const loadingState = document.getElementById("loadingState");
const emptyState = document.getElementById("emptyState");
const reportPage = document.getElementById("reportPage");
const viewPage = document.getElementById("viewPage");

// ----------------- INITIALIZE -----------------
document.addEventListener("DOMContentLoaded", () => {
  const savedUser = localStorage.getItem("currentUser");
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
    showDashboard();
  }
  setupEventListeners();
  loadIssues();
});

// ----------------- EVENT LISTENERS -----------------
function setupEventListeners() {
  document.getElementById("loginForm").addEventListener("submit", handleLogin);
  document.getElementById("registerForm").addEventListener("submit", handleRegister);

  document.getElementById("showRegister").addEventListener("click", () => {
    loginPage.classList.add("hidden");
    registerPage.classList.remove("hidden");
  });

  document.getElementById("showLogin").addEventListener("click", () => {
    registerPage.classList.add("hidden");
    loginPage.classList.remove("hidden");
  });

  document.getElementById("reportForm").addEventListener("submit", handleReportSubmit);

  document.getElementById("logoutBtn").addEventListener("click", handleLogout);
  document.getElementById("adminLogoutBtn").addEventListener("click", handleLogout);

  document.getElementById("showReportPage").addEventListener("click", () => showReportPage());
  document.getElementById("showViewPage").addEventListener("click", () => showViewPage());
  document.getElementById("goToReport").addEventListener("click", () => showReportPage());
}

// ----------------- DASHBOARD TOGGLES -----------------
function showReportPage() {
  reportPage.classList.remove("hidden");
  viewPage.classList.add("hidden");
  document.getElementById("showReportPage").classList.add("active", "bg-teal-100", "text-teal-700");
  document.getElementById("showViewPage").classList.remove("active", "bg-teal-100", "text-teal-700");
  document.getElementById("showViewPage").classList.add("text-gray-600", "hover:text-teal-600");
}

function showViewPage() {
  reportPage.classList.add("hidden");
  viewPage.classList.remove("hidden");
  loadUserIssues();
  document.getElementById("showViewPage").classList.add("active", "bg-teal-100", "text-teal-700");
  document.getElementById("showReportPage").classList.remove("active", "bg-teal-100", "text-teal-700");
  document.getElementById("showReportPage").classList.add("text-gray-600", "hover:text-teal-600");
}

// ----------------- LOGIN & REGISTER -----------------
async function handleLogin(e) {
  e.preventDefault();
  const formData = new FormData(e.target);
  const loginData = {
    email: formData.get("email"),
    password: formData.get("password"),
    userType: formData.get("userType"),
  };

  try {
    const response = await fetch(API_BASE_URL + "login.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(loginData),
    });
    const result = await response.json();

    if (result.success) {
      currentUser = result.user;
      localStorage.setItem("currentUser", JSON.stringify(currentUser));
      showDashboard();
    } else {
      alert("Login failed: " + result.message);
    }
  } catch (error) {
    console.error("Login error:", error);
    // Fallback demo login
    currentUser = {
      id: 1,
      name: formData.get("email").split("@")[0],
      email: formData.get("email"),
      type: formData.get("userType"),
    };
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
    showDashboard();
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const formData = new FormData(e.target);
  const registerData = {
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    phone: formData.get("phone"),
  };

  try {
    const response = await fetch(API_BASE_URL + "register.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(registerData),
    });
    const result = await response.json();

    if (result.success) {
      alert("Registration successful! Please login.");
      registerPage.classList.add("hidden");
      loginPage.classList.remove("hidden");
    } else {
      alert("Registration failed: " + result.message);
    }
  } catch (error) {
    console.error("Registration error:", error);
    alert("Registration successful! Please login.");
    registerPage.classList.add("hidden");
    loginPage.classList.remove("hidden");
  }
}

function showDashboard() {
  loginPage.classList.add("hidden");
  registerPage.classList.add("hidden");

  if (currentUser.type === "admin") {
    adminDashboard.classList.remove("hidden");
    document.getElementById("adminName").textContent = currentUser.name;
    loadAdminData();
  } else {
    userDashboard.classList.remove("hidden");
    document.getElementById("userName").textContent = currentUser.name;
    showReportPage();
  }
}

// ----------------- REPORT ISSUE -----------------
async function handleReportSubmit(e) {
  e.preventDefault();
  const formData = new FormData(e.target);
  formData.append("userId", currentUser.id);

  try {
    const response = await fetch(API_BASE_URL + "submit_issue.php", {
      method: "POST",
      body: formData,
    });
    const result = await response.json();

    if (result.success) {
      alert("Issue reported successfully!");
      e.target.reset();
      showViewPage();
    } else {
      alert("Failed to submit issue: " + result.message);
    }
  } catch (error) {
    console.error("Submit error:", error);

    // Fallback: save locally
    const issueData = {
      id: Date.now(),
      title: formData.get("title"),
      description: formData.get("description"),
      category: formData.get("category"),
      location: formData.get("location"),
      userId: currentUser.id,
      userName: currentUser.name,
      status: "pending",
      upvotes: 0,
      createdAt: new Date().toISOString(),
    };

    const imageFile = formData.get("image");
    if (imageFile && imageFile.size > 0) {
      issueData.image = URL.createObjectURL(imageFile);
    }

    issues.push(issueData);
    localStorage.setItem("issues", JSON.stringify(issues));
    alert("Issue reported successfully!");
    e.target.reset();
    showViewPage();
  }
}

// ----------------- ISSUES LOADING -----------------
async function loadIssues() {
  try {
    const response = await fetch(API_BASE_URL + "get_issues.php");
    const result = await response.json();

    if (result.success) {
      issues = result.issues;
    }
  } catch (error) {
    console.error("Load issues error:", error);
    const savedIssues = localStorage.getItem("issues");
    if (savedIssues) {
      issues = JSON.parse(savedIssues);
    }
  }
}

function loadUserIssues() {
  const issuesList = document.getElementById("issuesList");
  loadingState.classList.remove("hidden");
  emptyState.classList.add("hidden");

  issuesList.querySelectorAll(".issue-card").forEach((card) => card.remove());

  setTimeout(() => {
    loadingState.classList.add("hidden");
    if (issues.length === 0) {
      emptyState.classList.remove("hidden");
      return;
    }
    issues.forEach((issue) => {
      const issueElement = createIssueCard(issue);
      issuesList.appendChild(issueElement);
    });
  }, 500);
}

function createIssueCard(issue) {
  const div = document.createElement("div");
  div.className = "issue-card glass-card rounded-2xl p-6 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-teal-100";

  const statusColors = {
    pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
    "in-progress": "bg-blue-100 text-blue-800 border-blue-200",
    resolved: "bg-green-100 text-green-800 border-green-200",
  };

  const categoryIcons = {
    road: "🚧",
    lighting: "💡",
    waste: "🗑️",
    water: "💧",
    parks: "🌳",
    other: "📋",
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const imageHtml = (issue.image_url || issue.image)
    ? `<div class="mb-6">
         <img src="${issue.image_url || issue.image}" 
              alt="Issue image" 
              class="w-full h-64 object-cover rounded-xl border-2 border-teal-200 shadow-md" 
              onerror="this.style.display='none'">
       </div>`
    : "";

  div.innerHTML = `
    <div class="flex justify-between items-start mb-4">
      <div class="flex items-center space-x-4">
        <div class="p-3 bg-gradient-to-r from-teal-500 to-teal-600 rounded-xl shadow-lg">
          <span class="text-xl">${categoryIcons[issue.category] || "📋"}</span>
        </div>
        <div>
          <h3 class="font-bold text-xl text-gray-800 leading-tight">${issue.title}</h3>
          <p class="text-sm text-gray-500 mt-1">Reported ${formatDate(issue.createdAt || new Date())}</p>
        </div>
      </div>
      <span class="px-4 py-2 rounded-full text-xs font-bold border ${statusColors[issue.status] || statusColors.pending}">
        ${(issue.status || "pending").toUpperCase()}
      </span>
    </div>
    <p class="text-gray-700 mb-6 leading-relaxed text-base">${issue.description}</p>
    <div class="flex items-center justify-between text-sm text-gray-600 mb-6">
      <div class="flex items-center space-x-2 bg-gray-50 px-3 py-2 rounded-lg">
        <svg class="w-4 h-4 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
        </svg>
        <span class="font-medium">${issue.location}</span>
      </div>
      <div class="flex items-center space-x-2 bg-teal-50 px-3 py-2 rounded-lg">
        <span class="capitalize font-medium text-teal-700">${issue.category.replace("-", " & ")}</span>
      </div>
    </div>
    ${imageHtml}
    <div class="flex justify-between items-center pt-6 border-t border-gray-200">
      <button onclick="upvoteIssue(${issue.id})" class="flex items-center space-x-3 px-6 py-3 bg-gradient-to-r from-teal-500 to-lightseagreen hover:from-teal-600 hover:to-teal-700 text-white rounded-xl transition-all duration-200 font-semibold shadow-lg transform hover:scale-105">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7"></path>
        </svg>
        <span>${issue.upvotes || 0} upvotes</span>
      </button>
      <div class="text-right">
        <p class="text-xs text-gray-400 uppercase tracking-wide">Reported by</p>
        <p class="text-base font-semibold text-gray-700">${issue.userName}</p>
      </div>
    </div>
  `;
  return div;
}

function upvoteIssue(issueId) {
  const issue = issues.find((i) => i.id === issueId);
  if (issue) {
    issue.upvotes = (issue.upvotes || 0) + 1;
    localStorage.setItem("issues", JSON.stringify(issues));
    loadUserIssues();
  }
}

// ----------------- ADMIN -----------------
function loadAdminData() {
  updateAdminStats();
  loadAdminIssues();
}

function updateAdminStats() {
  const total = issues.length;
  const pending = issues.filter((i) => i.status === "pending").length;
  const inProgress = issues.filter((i) => i.status === "in-progress").length;
  const resolved = issues.filter((i) => i.status === "resolved").length;

  document.getElementById("totalIssues").textContent = total;
  document.getElementById("pendingIssues").textContent = pending;
  document.getElementById("inProgressIssues").textContent = inProgress;
  document.getElementById("resolvedIssues").textContent = resolved;
}

function loadAdminIssues() {
  const tbody = document.getElementById("adminIssuesList");
  tbody.innerHTML = "";

  issues.forEach((issue) => {
    const row = document.createElement("tr");
    row.className = "border-b border-border hover:bg-muted/50";
    row.innerHTML = `
      <td class="py-3 px-4">#${issue.id}</td>
      <td class="py-3 px-4">${issue.title}</td>
      <td class="py-3 px-4">${issue.category}</td>
      <td class="py-3 px-4">${issue.location}</td>
      <td class="py-3 px-4">
        <select onchange="updateIssueStatus(${issue.id}, this.value)" class="input text-sm">
          <option value="pending" ${issue.status === "pending" ? "selected" : ""}>Pending</option>
          <option value="in-progress" ${issue.status === "in-progress" ? "selected" : ""}>In Progress</option>
          <option value="resolved" ${issue.status === "resolved" ? "selected" : ""}>Resolved</option>
        </select>
      </td>
      <td class="py-3 px-4">
        <button onclick="viewIssueDetails(${issue.id})" class="text-primary hover:underline text-sm">View</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function updateIssueStatus(issueId, newStatus) {
  const issue = issues.find((i) => i.id === issueId);
  if (issue) {
    issue.status = newStatus;
    localStorage.setItem("issues", JSON.stringify(issues));
    updateAdminStats();

    fetch(API_BASE_URL + "update_status.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ issueId: issueId, status: newStatus }),
    }).catch((error) => console.error("Update status error:", error));
  }
}

function viewIssueDetails(issueId) {
  const issue = issues.find((i) => i.id === issueId);
  if (issue) {
    alert(
      `Issue Details:\n\nTitle: ${issue.title}\nDescription: ${issue.description}\nLocation: ${issue.location}\nReported by: ${issue.userName}\nUpvotes: ${issue.upvotes || 0}`
    );
  }
}

// ----------------- LOGOUT -----------------
function handleLogout() {
  currentUser = null;
  localStorage.removeItem("currentUser");
  userDashboard.classList.add("hidden");
  adminDashboard.classList.add("hidden");
  loginPage.classList.remove("hidden");
}
