const initialTasks = [
  { id: 1, title: "Plan the project", description: "Define the goal, scope, and first milestones.", priority: "high", completed: false },
  { id: 2, title: "Create the project structure", description: "Organize files and prepare the repository.", priority: "high", completed: false },
  { id: 3, title: "Build the HTML page", description: "Create a semantic and accessible page structure.", priority: "medium", completed: true },
  { id: 4, title: "Style the interface", description: "Make the layout responsive for desktop and mobile.", priority: "medium", completed: false },
  { id: 5, title: "Test browser interactions", description: "Check adding, completing, filtering, and deleting tasks.", priority: "low", completed: true },
  { id: 6, title: "Write project documentation", description: "Explain how to run and publish the static site.", priority: "low", completed: true }
];

let tasks = [...initialTasks];
let activeFilter = "all";
const list = document.querySelector("#task-list");
const empty = document.querySelector("#empty-state");
const dialog = document.querySelector("#task-dialog");
const form = document.querySelector("#task-form");
const search = document.querySelector("#search-input");

document.querySelector("#today-date").textContent = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(new Date());

function renderTasks() {
  const query = search.value.trim().toLowerCase();
  const visible = tasks.filter(task => {
    const matchesFilter = activeFilter === "all" || (activeFilter === "completed" ? task.completed : !task.completed);
    const matchesSearch = (task.title + " " + task.description).toLowerCase().includes(query);
    return matchesFilter && matchesSearch;
  });

  list.innerHTML = visible.map(task => `
    <article class="task-row ${task.completed ? "is-complete" : ""}">
      <button class="task-check ${task.completed ? "checked" : ""}" data-action="toggle" data-id="${task.id}" aria-label="${task.completed ? "Mark incomplete" : "Mark complete"}">${task.completed ? "✓" : ""}</button>
      <div class="task-copy"><div class="task-title">${escapeHTML(task.title)}</div><div class="task-description">${escapeHTML(task.description || "No description added.")}</div></div>
      <div class="task-meta"><span class="priority ${task.priority}">${task.priority[0].toUpperCase() + task.priority.slice(1)}</span><span class="task-status">${task.completed ? "Completed" : "In progress"}</span><button class="delete-task" data-action="delete" data-id="${task.id}" aria-label="Delete task">×</button></div>
    </article>`).join("");

  empty.hidden = visible.length > 0;
  document.querySelector("#total-count").textContent = tasks.length;
  document.querySelector("#heading-count").textContent = tasks.length;
  document.querySelector("#nav-count").textContent = tasks.length;
  document.querySelector("#completed-count").textContent = tasks.filter(task => task.completed).length;
  document.querySelector("#progress-count").textContent = tasks.filter(task => !task.completed).length;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll(".filter").forEach(item => item.classList.toggle("active", item === button));
    renderTasks();
  });
});

list.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = Number(button.dataset.id);
  if (button.dataset.action === "toggle") tasks = tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
  if (button.dataset.action === "delete") tasks = tasks.filter(task => task.id !== id);
  renderTasks();
});

search.addEventListener("input", renderTasks);
document.querySelector("#open-add").addEventListener("click", () => dialog.showModal());
document.querySelector("#close-dialog").addEventListener("click", () => dialog.close());
document.querySelector("#cancel-dialog").addEventListener("click", () => dialog.close());

form.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(form);
  tasks.unshift({
    id: Date.now(),
    title: data.get("title").trim(),
    description: data.get("description").trim(),
    priority: data.get("priority"),
    completed: false
  });
  form.reset();
  dialog.close();
  activeFilter = "all";
  document.querySelectorAll(".filter").forEach(item => item.classList.toggle("active", item.dataset.filter === "all"));
  renderTasks();
});

renderTasks();