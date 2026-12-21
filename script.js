const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const subjectSelect = document.getElementById("subjectSelect");
const taskDate = document.getElementById("taskDate");
const prioritySelect = document.getElementById("prioritySelect");
const taskList = document.getElementById("taskList");
const filterSelect = document.getElementById("filterSelect");

let tasks = JSON.parse(localStorage.getItem("studyflow_tasks")) || [];
let editingId = null;

// DATE
const today = new Date();

document.getElementById("todayDate").textContent =
today.toLocaleDateString("en-US", {
weekday: "long",
year: "numeric",
month: "long",
day: "numeric"
});

taskDate.min = today.toLocaleDateString("en-CA");
taskDate.value = today.toLocaleDateString("en-CA");

// SAVE
function saveTasks() {
localStorage.setItem("studyflow_tasks", JSON.stringify(tasks));
}

// ADD AND EDIT TASK
taskForm.addEventListener("submit", function(e) {
e.preventDefault();

const title = taskInput.value.trim();

if (!title) return;

if (editingId !== null) {
    const task = tasks.find(t => t.id === editingId);

    if (task) {
        task.title = title;
        task.subject = subjectSelect.value;
        task.date = taskDate.value;
        task.priority = prioritySelect.value;
    }

    editingId = null;
    taskForm.querySelector("button").textContent = "+ Add Task";

} else {
    tasks.push({
        id: Date.now(),
        title: title,
        subject: subjectSelect.value,
        date: taskDate.value,
        priority: prioritySelect.value,
        completed: false
    });
}

saveTasks();
taskForm.reset();
taskDate.value = today.toLocaleDateString("en-CA");

renderTasks();

});

// RENDER TASKS
function renderTasks() {

taskList.innerHTML = "";

let filteredTasks = tasks;

if (filterSelect.value === "pending") {
    filteredTasks = tasks.filter(t => !t.completed);
}

if (filterSelect.value === "completed") {
    filteredTasks = tasks.filter(t => t.completed);
}

filteredTasks.sort((a, b) => {
    return a.date.localeCompare(b.date);
});

if (filteredTasks.length === 0) {
    taskList.innerHTML = `
        <div class="empty">
            <div style="font-size:35px">📚</div>
            <h3>No tasks found!</h3>
            <p>Add a study task and start achieving your goals.</p>
        </div>
    `;
}

filteredTasks.forEach(task => {

    const item = document.createElement("div");

    item.className = `task-item ${task.completed ? "completed" : ""}`;

    item.innerHTML = `
        <div class="task-info">
            <h4>${escapeHTML(task.title)}</h4>
            <p>📚 ${escapeHTML(task.subject)} &nbsp; | &nbsp; 📅 ${escapeHTML(task.date)}</p>
            <span class="priority ${task.priority}">
                ${escapeHTML(task.priority)} Priority
            </span>
        </div>

        <div class="task-actions">
            <button onclick="toggleTask(${task.id})" title="Complete task">
                ${task.completed ? "↩️" : "✓"}
            </button>

            <button onclick="editTask(${task.id})" title="Edit task">
                ✏️
            </button>

            <button class="delete-btn" onclick="deleteTask(${task.id})" title="Delete task">
                🗑️
            </button>
        </div>
    `;

    taskList.appendChild(item);
});

updateDashboard();

}

// PREVENT HTML INJECTION
function escapeHTML(value) {
return String(value).replace(/[&<>"']/g, char => ({
"&": "&",
"<": "<",
">": ">",
'"': """,
"'": "'"
})[char]);
}

// COMPLETE TASK
function toggleTask(id) {
const task = tasks.find(t => t.id === id);

if (!task) return;

task.completed = !task.completed;

saveTasks();
renderTasks();

}

// DELETE TASK
function deleteTask(id) {
if (!confirm("Are you sure you want to delete this task?")) return;

tasks = tasks.filter(t => t.id !== id);

if (editingId === id) {
    editingId = null;
    taskForm.reset();
    taskForm.querySelector("button").textContent = "+ Add Task";
}

saveTasks();
renderTasks();

}

// EDIT TASK
function editTask(id) {
const task = tasks.find(t => t.id === id);

if (!task) return;

editingId = id;

taskInput.value = task.title;
subjectSelect.value = task.subject;
taskDate.value = task.date;
prioritySelect.value = task.priority;

taskForm.querySelector("button").textContent = "Update Task";

taskForm.scrollIntoView({
    behavior: "smooth",
    block: "center"
});

taskInput.focus();

}

// DASHBOARD
function updateDashboard() {

const total = tasks.length;

const completed = tasks.filter(t => t.completed).length;

const pending = total - completed;

const percentage = total === 0
    ? 0
    : Math.round((completed / total) * 100);

document.getElementById("totalTasks").textContent = total;

document.getElementById("completedTasks").textContent = completed;

document.getElementById("pendingTasks").textContent = pending;

document.getElementById("progress").textContent = percentage + "%";

document.getElementById("progressLabel").textContent =
    percentage + "% completed";

document.getElementById("progressBar").style.width =
    percentage + "%";

}

// FILTER
filterSelect.addEventListener("change", renderTasks);

// DARK MODE
const themeToggle = document.getElementById("themeToggle");

if (localStorage.getItem("studyflow_theme") === "dark") {
document.body.classList.add("dark");
themeToggle.textContent = "☀️";
}

themeToggle.addEventListener("click", function() {

document.body.classList.toggle("dark");

const isDark = document.body.classList.contains("dark");

themeToggle.textContent = isDark ? "☀️" : "🌙";

localStorage.setItem(
    "studyflow_theme",
    isDark ? "dark" : "light"
);

});

// INITIAL LOAD
renderTasks();
