const API = "http://localhost:3000/tasks";

const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const counter = document.getElementById("counter");
const themeToggle = document.getElementById("themeToggle");
const filters = document.querySelectorAll(".filter");

let currentFilter = "all";

// Enable Add button
taskInput.addEventListener("input", () => {
  addBtn.disabled = taskInput.value.trim() === "";
});

// Dark/Light mode
themeToggle.onclick = () => {
  document.body.classList.toggle("dark");
  themeToggle.textContent = document.body.classList.contains("dark")
    ? "☀️ Light"
    : "🌙 Dark";
};

function loadTasks() {
  fetch(API)
    .then(res => res.json())
    .then(tasks => {
      taskList.innerHTML = "";

      const remaining = tasks.filter(t => !t.completed).length;
      const completed = tasks.filter(t => t.completed).length;

      // ✅ Counter logic (ONLY CHANGE)
      if (currentFilter === "completed") {
        counter.textContent = `${completed} task${completed !== 1 ? "s" : ""} completed`;
      } else {
        counter.textContent = `${remaining} task${remaining !== 1 ? "s" : ""} remaining`;
      }

      // Filter
      const filtered = tasks.filter(t => {
        if (currentFilter === "active") return !t.completed;
        if (currentFilter === "completed") return t.completed;
        return true;
      });

      // ✅ Empty text logic (ONLY CHANGE)
      if (filtered.length === 0) {
        if (currentFilter === "completed") {
          taskList.innerHTML = `<li>No completed tasks yet 🎯</li>`;
        } else {
          taskList.innerHTML = `<li>No tasks yet 🎉</li>`;
        }
        return;
      }

      filtered.forEach(task => renderTask(task));
    });
}

function renderTask(task) {
  const li = document.createElement("li");
  if (task.completed) li.classList.add("completed");

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = task.completed;
  checkbox.onclick = () => updateTask(task, !task.completed, task.text);

  const span = document.createElement("span");
  span.textContent = task.text;

  const editBtn = document.createElement("button");
  editBtn.textContent = "Edit";
  editBtn.className = "btn-edit";
  editBtn.onclick = () => enableEdit(li, task);

  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "Delete";
  deleteBtn.className = "btn-delete";
  deleteBtn.onclick = () =>
    fetch(`${API}/${task.id}`, { method: "DELETE" }).then(loadTasks);

  li.append(checkbox, span, editBtn, deleteBtn);
  taskList.appendChild(li);
}

function enableEdit(li, task) {
  li.innerHTML = "";

  const editInput = document.createElement("input");
  editInput.type = "text";
  editInput.value = task.text;

  const saveBtn = document.createElement("button");
  saveBtn.textContent = "Save";
  saveBtn.className = "btn-edit";

  const cancelBtn = document.createElement("button");
  cancelBtn.textContent = "Cancel";
  cancelBtn.className = "btn-delete";

  saveBtn.onclick = () => {
    const newText = editInput.value.trim();
    if (!newText) return;
    updateTask(task, task.completed, newText);
  };

  cancelBtn.onclick = () => loadTasks();

  li.append(editInput, saveBtn, cancelBtn);
}

function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;

  fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: Date.now().toString(),
      text,
      completed: false
    })
  }).then(() => {
    taskInput.value = "";
    addBtn.disabled = true;
    loadTasks();
  });
}

function updateTask(task, completed, text) {
  fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...task, completed, text })
  }).then(loadTasks);
}

// Filters
filters.forEach(btn => {
  btn.onclick = () => {
    filters.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    loadTasks();
  };
});

loadTasks();
