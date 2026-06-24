/* -------------------------------------------------------------
 * AuraStudy — Core Application Logic & State Controller
 * ------------------------------------------------------------- */

// App State
let state = {
  tasks: [],
  streak: 0,
  lastCompletionDate: "", // YYYY-MM-DD format
  theme: "dark"
};

// Config & Priorities Mapping
const PRIORITY_WEIGHTS = {
  high: 3,
  medium: 2,
  low: 1
};

// DOM Elements
const taskForm = document.getElementById("task-form");
const taskTitleInput = document.getElementById("task-title");
const taskSubjectInput = document.getElementById("task-subject");
const taskDueInput = document.getElementById("task-due");
const taskPrioritySelect = document.getElementById("task-priority");

const tasksListContainer = document.getElementById("tasks-list");
const subjectDistributionContainer = document.getElementById("subject-distribution-list");

const valTotal = document.getElementById("val-total");
const valCompleted = document.getElementById("val-completed");
const valPending = document.getElementById("val-pending");
const valStreak = document.getElementById("val-streak");
const streakSub = document.getElementById("streak-sub");

const progressPercent = document.getElementById("progress-percent");
const progressFill = document.getElementById("progress-fill");

const searchInput = document.getElementById("search-input");
const sortSelect = document.getElementById("sort-select");

const statusChipsContainer = document.getElementById("status-chips");
const priorityChipsContainer = document.getElementById("priority-chips");

const themeToggleBtn = document.getElementById("theme-toggle");
const currentDateSpan = document.getElementById("current-date");
const toastContainer = document.getElementById("toast-container");
const confettiContainer = document.getElementById("confetti-container");

// Active filters state
let activeFilters = {
  status: "all",
  priority: "all",
  search: ""
};

// -------------------------------------------------------------
// INITIALIZATION
// -------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  loadState();
  initDateDisplay();
  initTheme();
  setupEventListeners();
  checkAndUpdateStreakOnLoad();
  
  // Set default due date to tomorrow's date
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  taskDueInput.value = tomorrow.toISOString().split('T')[0];
  // Set minimum date to today (preventing planning in the past if desired, though we let users pick any)
  const todayStr = new Date().toISOString().split('T')[0];
  taskDueInput.min = todayStr;

  renderApp();
  
  // Dynamic stat cards hover effect: trace cursor location for subtle lighting card-glow CSS variable
  setupStatCardsGlow();
});

// Load state from LocalStorage
function loadState() {
  const savedState = localStorage.getItem("aura_study_state");
  if (savedState) {
    try {
      state = JSON.parse(savedState);
      if (!state.tasks) state.tasks = [];
      if (typeof state.streak !== "number") state.streak = 0;
      if (typeof state.lastCompletionDate !== "string") state.lastCompletionDate = "";
      if (typeof state.theme !== "string") state.theme = "dark";
    } catch (e) {
      console.error("Error parsing saved state:", e);
    }
  }
}

// Save state to LocalStorage
function saveState() {
  localStorage.setItem("aura_study_state", JSON.stringify(state));
}

// Initialize date display header
function initDateDisplay() {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const today = new Date();
  currentDateSpan.textContent = today.toLocaleDateString('en-US', options);
}

// -------------------------------------------------------------
// STREAK COUNTER ENGINE
// -------------------------------------------------------------
// Utility to get Date String in Local Timezone (YYYY-MM-DD)
function getLocalDateString(date = new Date()) {
  const offset = date.getTimezoneOffset();
  const adjustedDate = new Date(date.getTime() - (offset * 60 * 1000));
  return adjustedDate.toISOString().split('T')[0];
}

// Check and update streak expiry when loading the page
function checkAndUpdateStreakOnLoad() {
  if (!state.lastCompletionDate) {
    state.streak = 0;
    saveState();
    return;
  }

  const todayStr = getLocalDateString(new Date());
  const lastDate = new Date(state.lastCompletionDate + "T00:00:00");
  const todayDate = new Date(todayStr + "T00:00:00");

  // Calculate day difference in calendar dates
  const timeDiff = todayDate.getTime() - lastDate.getTime();
  const dayDiff = Math.round(timeDiff / (1000 * 3600 * 24));

  // If the last completion was before yesterday, streak is broken!
  if (dayDiff > 1) {
    state.streak = 0;
    saveState();
    showToast("Streak reset! Let's build a new study streak today.", "warning");
  }
}

// Logic when completing a task
function handleStreakOnTaskCompletion() {
  const todayStr = getLocalDateString(new Date());
  
  if (!state.lastCompletionDate) {
    // Brand new streak
    state.streak = 1;
    state.lastCompletionDate = todayStr;
    saveState();
    showToast("First task completed! Study streak started! 🔥", "success");
    return;
  }

  const lastDate = new Date(state.lastCompletionDate + "T00:00:00");
  const todayDate = new Date(todayStr + "T00:00:00");
  
  const timeDiff = todayDate.getTime() - lastDate.getTime();
  const dayDiff = Math.round(timeDiff / (1000 * 3600 * 24));

  if (dayDiff === 1) {
    // Completed yesterday, so consecutive day completion!
    state.streak += 1;
    state.lastCompletionDate = todayStr;
    saveState();
    showToast(`Streak extended! ${state.streak} days in a row! 🔥`, "success");
  } else if (dayDiff > 1) {
    // Streak was broken, restarting today
    state.streak = 1;
    state.lastCompletionDate = todayStr;
    saveState();
    showToast("New study streak started! Let's keep it up. 🔥", "success");
  } else if (dayDiff === 0) {
    // Already completed a task today, streak is safe but doesn't increment again today
    state.lastCompletionDate = todayStr;
    saveState();
  }
}

// -------------------------------------------------------------
// THEME SWITCHER
// -------------------------------------------------------------
function initTheme() {
  const savedTheme = state.theme || "dark";
  document.documentElement.setAttribute("data-theme", savedTheme);
  updateThemeToggleIcon();
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute("data-theme");
  const newTheme = currentTheme === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", newTheme);
  state.theme = newTheme;
  saveState();
  updateThemeToggleIcon();
  showToast(`Switched to ${newTheme === 'dark' ? 'Dark' : 'Light'} Mode`, "info");
}

function updateThemeToggleIcon() {
  // Lucide icons are redrawn automatically by the system
  lucide.createIcons();
}

// -------------------------------------------------------------
// DOM EVENT LISTENERS
// -------------------------------------------------------------
function setupEventListeners() {
  // Theme toggle
  themeToggleBtn.addEventListener("click", toggleTheme);

  // Form submit
  taskForm.addEventListener("submit", handleAddTask);

  // Search input
  searchInput.addEventListener("input", (e) => {
    activeFilters.search = e.target.value.toLowerCase().trim();
    renderApp();
  });

  // Sort change
  sortSelect.addEventListener("change", renderApp);

  // Status Chips Filter
  statusChipsContainer.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    
    // Toggle active class
    statusChipsContainer.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    
    activeFilters.status = chip.dataset.status;
    renderApp();
  });

  // Priority Chips Filter
  priorityChipsContainer.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    
    // Toggle active class
    priorityChipsContainer.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    
    activeFilters.priority = chip.dataset.priority;
    renderApp();
  });
}

// Card lighting visual effect
function setupStatCardsGlow() {
  const cards = document.querySelectorAll(".stat-card");
  cards.forEach(card => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);
    });
  });
}

// -------------------------------------------------------------
// CRUD OPERATIONS
// -------------------------------------------------------------

// Add task
function handleAddTask(e) {
  e.preventDefault();

  const title = taskTitleInput.value.trim();
  const subject = taskSubjectInput.value.trim();
  const due = taskDueInput.value;
  const priority = taskPrioritySelect.value;

  if (!title || !subject || !due) {
    showToast("Please fill in all task fields", "warning");
    return;
  }

  const newTask = {
    id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
    title,
    subject,
    due,
    priority,
    completed: false,
    created: Date.now()
  };

  state.tasks.push(newTask);
  saveState();
  
  // Reset form inputs (keep date tomorrow by default)
  taskTitleInput.value = "";
  taskSubjectInput.value = "";
  
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  taskDueInput.value = tomorrow.toISOString().split('T')[0];
  
  showToast(`Added task: "${title}"`, "success");
  renderApp();
}

// Toggle complete
function toggleTaskComplete(taskId) {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) return;

  task.completed = !task.completed;
  
  if (task.completed) {
    handleStreakOnTaskCompletion();
    triggerConfetti();
  } else {
    showToast("Task marked as pending", "info");
  }

  saveState();
  renderApp();
}

// Delete task
function deleteTask(taskId) {
  const taskCard = document.querySelector(`[data-id="${taskId}"]`);
  if (taskCard) {
    // Add slide-out animation class
    taskCard.classList.add("slide-out");
    
    // Wait for animation to finish (300ms) before changing state
    setTimeout(() => {
      state.tasks = state.tasks.filter(t => t.id !== taskId);
      saveState();
      showToast("Task deleted", "error");
      renderApp();
    }, 300);
  }
}

// -------------------------------------------------------------
// RENDER METHODS
// -------------------------------------------------------------
function renderApp() {
  updateDashboardMetrics();
  renderTaskList();
  renderSubjectDistribution();
  
  // Refresh Lucide Icons
  lucide.createIcons();
}

// Update counts & progress metrics
function updateDashboardMetrics() {
  const total = state.tasks.length;
  const completed = state.tasks.filter(t => t.completed).length;
  const pending = total - completed;

  // Animate counter values
  animateCounter(valTotal, parseInt(valTotal.textContent) || 0, total);
  animateCounter(valCompleted, parseInt(valCompleted.textContent) || 0, completed);
  animateCounter(valPending, parseInt(valPending.textContent) || 0, pending);

  // Update streak counter widget
  valStreak.textContent = state.streak;
  if (state.streak > 0) {
    streakSub.textContent = `${state.streak} Day Streak — Keep it up!`;
    document.getElementById("card-streak").classList.add("has-streak");
  } else {
    streakSub.textContent = "Complete a task today!";
    document.getElementById("card-streak").classList.remove("has-streak");
  }

  // Progress Bar update
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  progressPercent.textContent = `${percent}%`;
  progressFill.style.width = `${percent}%`;
}

// Simple counter animation
function animateCounter(element, start, end) {
  if (start === end) {
    element.textContent = end;
    return;
  }
  
  const duration = 400; // ms
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Easing out quadratic
    const easeProgress = progress * (2 - progress);
    const currentVal = Math.round(start + easeProgress * (end - start));
    
    element.textContent = currentVal;

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      element.textContent = end;
    }
  }

  requestAnimationFrame(update);
}

// Filter, sort, and render task list
function renderTaskList() {
  let filteredTasks = [...state.tasks];

  // 1. Search Filter
  if (activeFilters.search) {
    filteredTasks = filteredTasks.filter(task => 
      task.title.toLowerCase().includes(activeFilters.search) ||
      task.subject.toLowerCase().includes(activeFilters.search)
    );
  }

  // 2. Status Filter
  if (activeFilters.status !== "all") {
    const targetStatus = activeFilters.status === "completed";
    filteredTasks = filteredTasks.filter(task => task.completed === targetStatus);
  }

  // 3. Priority Filter
  if (activeFilters.priority !== "all") {
    filteredTasks = filteredTasks.filter(task => task.priority === activeFilters.priority);
  }

  // 4. Sort tasks
  const sortVal = sortSelect.value;
  filteredTasks.sort((a, b) => {
    if (sortVal === "due-asc") {
      return new Date(a.due) - new Date(b.due);
    } else if (sortVal === "due-desc") {
      return new Date(b.due) - new Date(a.due);
    } else if (sortVal === "priority-desc") {
      return PRIORITY_WEIGHTS[b.priority] - PRIORITY_WEIGHTS[a.priority];
    } else if (sortVal === "priority-asc") {
      return PRIORITY_WEIGHTS[a.priority] - PRIORITY_WEIGHTS[b.priority];
    } else if (sortVal === "created-desc") {
      return b.created - a.created;
    }
    return 0;
  });

  // Empty state handling
  if (filteredTasks.length === 0) {
    tasksListContainer.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">
          <i data-lucide="clipboard-list"></i>
        </div>
        <h3>No tasks found</h3>
        <p>Try resetting filters or adding new study tasks to schedule!</p>
      </div>
    `;
    return;
  }

  // Render cards
  const todayStr = getLocalDateString(new Date());
  
  tasksListContainer.innerHTML = filteredTasks.map(task => {
    const isCompleted = task.completed;
    const isOverdue = !isCompleted && task.due < todayStr;
    const formattedDue = formatDueDate(task.due);
    
    return `
      <div class="task-card ${isCompleted ? 'completed' : ''}" data-id="${task.id}">
        <div class="task-checkbox-container">
          <button class="task-checkbox-btn" aria-label="Toggle Complete" onclick="toggleTaskComplete('${task.id}')">
            <i data-lucide="check"></i>
          </button>
        </div>
        
        <div class="task-details">
          <h4 class="task-title-text">${escapeHtml(task.title)}</h4>
          <div class="task-meta-row">
            <span class="task-subject-badge">${escapeHtml(task.subject)}</span>
            <span class="priority-badge priority-${task.priority}">${task.priority}</span>
            <span class="task-due-info ${isOverdue ? 'overdue' : ''}">
              <i data-lucide="calendar"></i>
              <span>${isOverdue ? 'Overdue: ' : ''}${formattedDue}</span>
            </span>
          </div>
        </div>
        
        <button class="btn-delete" aria-label="Delete Task" onclick="deleteTask('${task.id}')">
          <i data-lucide="trash-2"></i>
        </button>
      </div>
    `;
  }).join("");
}

// Render dynamic distribution of subjects count
function renderSubjectDistribution() {
  const subjectsMap = {};
  
  state.tasks.forEach(task => {
    const sub = task.subject.trim().toLowerCase();
    if (sub) {
      // Capitalize first letter
      const capSub = sub.charAt(0).toUpperCase() + sub.slice(1);
      subjectsMap[capSub] = (subjectsMap[capSub] || 0) + 1;
    }
  });

  const subjectEntries = Object.entries(subjectsMap);

  if (subjectEntries.length === 0) {
    subjectDistributionContainer.innerHTML = `<p class="empty-state-text">No active subjects</p>`;
    return;
  }

  // Sort subjects by task count descending
  subjectEntries.sort((a, b) => b[1] - a[1]);

  subjectDistributionContainer.innerHTML = subjectEntries.map(([subject, count]) => `
    <div class="subject-item">
      <span class="subject-name">${escapeHtml(subject)}</span>
      <span class="subject-count">${count} task${count > 1 ? 's' : ''}</span>
    </div>
  `).join("");
}

// -------------------------------------------------------------
// UTILITIES
// -------------------------------------------------------------

// Format date into a human readable form: "Jun 24, 2026" or "Today" or "Tomorrow"
function formatDueDate(dueDateStr) {
  const todayStr = getLocalDateString(new Date());
  
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = getLocalDateString(tomorrow);

  if (dueDateStr === todayStr) {
    return "Today";
  } else if (dueDateStr === tomorrowStr) {
    return "Tomorrow";
  }
  
  const parts = dueDateStr.split("-");
  if (parts.length === 3) {
    const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
    return dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }
  
  return dueDateStr;
}

// Safe escape HTML strings
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// Spawn toast notifications
function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  
  let iconName = "check-circle-2";
  if (type === "info") iconName = "info";
  if (type === "warning") iconName = "alert-triangle";
  if (type === "error") iconName = "trash-2";

  toast.innerHTML = `
    <span class="toast-icon"><i data-lucide="${iconName}"></i></span>
    <span class="toast-message">${message}</span>
  `;

  toastContainer.appendChild(toast);
  lucide.createIcons();

  // Start exit animation after 2.6s
  setTimeout(() => {
    toast.classList.add("toast-exit");
    // Remove element after exit animation completes
    setTimeout(() => {
      toast.remove();
    }, 400);
  }, 2600);
}

// Visual reward: Confetti generation
function triggerConfetti() {
  const colors = ["#6366f1", "#a855f7", "#10b981", "#f59e0b", "#f97316", "#ef4444", "#38bdf8"];
  const particleCount = 75;

  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement("div");
    particle.className = "confetti-particle";
    
    // Random shapes & properties
    const size = Math.random() * 6 + 6; // 6px - 12px
    const color = colors[Math.floor(Math.random() * colors.length)];
    const left = Math.random() * 100; // 0% - 100% width
    const delay = Math.random() * 0.4; // staggered start
    const duration = Math.random() * 1.5 + 1.5; // 1.5s - 3s
    const scale = Math.random() * 0.6 + 0.4;
    
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.background = color;
    particle.style.left = `${left}vw`;
    particle.style.animationDelay = `${delay}s`;
    particle.style.animationDuration = `${duration}s`;
    particle.style.transform = `scale(${scale})`;
    
    // Choose simple shapes (square vs round)
    if (Math.random() > 0.5) {
      particle.style.borderRadius = "50%";
    }

    confettiContainer.appendChild(particle);

    // Clean up element after animation
    setTimeout(() => {
      particle.remove();
    }, (delay + duration) * 1000);
  }
}
