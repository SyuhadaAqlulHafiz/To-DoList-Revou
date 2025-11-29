const todos = [];
const RENDER_EVENT = 'render-todo';
const STORAGE_KEY = 'TODO_APPS';

/* ================= LOAD ================= */
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('form-input');
  const deleteAllBtn = document.getElementById('deleteAll');
  const searchInput = document.getElementById('search');
  const filterSelect = document.getElementById('searchTask');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    addTodo();
  });

  deleteAllBtn.addEventListener('click', () => {
    if (todos.length === 0) return;
    if (confirm('Hapus semua task?')) {
      todos.length = 0;
      saveData();
      document.dispatchEvent(new Event(RENDER_EVENT));
    }
  });

  searchInput.addEventListener('input', () => {
    document.dispatchEvent(new Event(RENDER_EVENT));
  });

  filterSelect.addEventListener('change', () => {
    document.dispatchEvent(new Event(RENDER_EVENT));
  });

  if (isStorageExist()) {
    loadDataFromStorage();
  }
});

/* ================= STORAGE ================= */
function isStorageExist() {
  return typeof Storage !== 'undefined';
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function loadDataFromStorage() {
  const storedData = JSON.parse(localStorage.getItem(STORAGE_KEY));
  if (storedData) todos.push(...storedData);
  document.dispatchEvent(new Event(RENDER_EVENT));
}

/* ================= TODO CRUD ================= */
function addTodo() {
  const task = document.getElementById('todo').value.trim();
  const date = document.getElementById('date').value;

  if (!task || !date) return;

  todos.push({
    id: Date.now(),
    task,
    date,
    isCompleted: false
  });

  saveData();
  document.dispatchEvent(new Event(RENDER_EVENT));
  document.getElementById('form-input').reset();
}

function completeTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (!todo) return;
  todo.isCompleted = true;
  saveData();
  document.dispatchEvent(new Event(RENDER_EVENT));
}

function undoTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (!todo) return;
  todo.isCompleted = false;
  saveData();
  document.dispatchEvent(new Event(RENDER_EVENT));
}

function deleteTodo(id) {
  const index = todos.findIndex(t => t.id === id);
  if (index !== -1) todos.splice(index, 1);
  saveData();
  document.dispatchEvent(new Event(RENDER_EVENT));
}

/* ================= UI ================= */
function makeTodo(todo) {
  const tr = document.createElement('tr');

  tr.innerHTML = `
    <td>${todo.task}</td>
    <td>${todo.date}</td>
    <td>${todo.isCompleted ? 'Completed' : 'Uncompleted'}</td>
  `;

  const actionTd = document.createElement('td');

  if (todo.isCompleted) {
    actionTd.append(
      createButton('fa-rotate-left', () => undoTodo(todo.id)),
      createButton('fa-trash', () => deleteTodo(todo.id))
    );
  } else {
    actionTd.append(
      createButton('fa-check', () => completeTodo(todo.id))
    );
  }

  tr.appendChild(actionTd);
  return tr;
}

function createButton(icon, handler) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.innerHTML = `<i class="fa-solid ${icon}"></i>`;
  btn.addEventListener('click', handler);
  return btn;
}

/* ================= RENDER ================= */
document.addEventListener(RENDER_EVENT, () => {
  const tbody = document.getElementById('todoTable');
  const keyword = document.getElementById('search').value.toLowerCase();
  const filter = document.getElementById('searchTask').value;

  tbody.innerHTML = '';

  let filteredTodos = [...todos];

  if (keyword) {
    filteredTodos = filteredTodos.filter(todo =>
      todo.task.toLowerCase().includes(keyword)
    );
  }

  if (filter === 'completed') {
    filteredTodos = filteredTodos.filter(todo => todo.isCompleted);
  }

  if (filter === 'uncompleted') {
    filteredTodos = filteredTodos.filter(todo => !todo.isCompleted);
  }

  if (filteredTodos.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" style="text-align:center">
          No task found
        </td>
      </tr>
    `;
    return;
  }

  filteredTodos.forEach(todo => {
    tbody.appendChild(makeTodo(todo));
  });
});
