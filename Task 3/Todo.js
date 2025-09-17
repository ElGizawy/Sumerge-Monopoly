import { db } from "./firebase-init.js";
import {
  collection, addDoc, onSnapshot, doc, updateDoc, deleteDoc,
  serverTimestamp, query, orderBy
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";

const tasksCol   = collection(db, "tasks");
const tasksQuery = query(tasksCol, orderBy("createdAt", "desc"));

var dialog = document.getElementById("addTaskModal"); /* El Modal */
var openAddBtn = document.getElementById("open-add-task"); /* El Button el byft7 el modal */
var closeAddBtn = document.getElementById("close-add-task"); /* El Button el by2fel el modal */
var cancelAddBtn = document.getElementById("cancel-add-task"); /* El Button el by2fel el modal bardo */

var addForm = document.getElementById("task-form"); /* El Form */ 
var nameInput = document.getElementById("task-name"); /* El Input el byktb feeh esm el task */
var prioInput = document.getElementById("task-priority"); /* El Input el byktb feeh aw y5tar awlweia el task */
var catInput  = document.getElementById("task-category"); /* El Input el byktb feeh aw y5tar el category el task */
var dateInput = document.getElementById("task-due-date"); /* El Input el byktb feeh aw y5tar el due date el task */
var timeInput = document.getElementById("task-due-time"); /* El Input el byktb feeh aw y5tar el due time el task */

var uncompletedList = document.getElementById("uncompleted-list"); /* list el by3rd el uncompleted tasks */
var completedList   = document.getElementById("completed-list"); /* list el by3rd el completed tasks */

var searchForm  = document.getElementById("search-form");  /* El Form el by3ml search */
var searchInput = document.getElementById("search-input"); /* El Input el byktb feeh esm el task 3shan y3ml 3leh search */

var sortPriorityBtns = document.querySelectorAll("#sort-priority"); /* El Buttons el by3ml sorting by priority */
var sortDueDateBtns  = document.querySelectorAll("#sort-duedate");  /* El Buttons el by3ml sorting by due date */
var sortTimeBtns     = document.querySelectorAll("#sort-time");     /* El Buttons el by3ml sorting by time */

openAddBtn.onclick = function() {
  dialog.showModal();
  clearForm(); 
}

closeAddBtn.onclick = function() {
  dialog.close();
  clearForm(); 
}  

cancelAddBtn.onclick = function() {
  dialog.close();
  clearForm(); 
}

function createTaskItem(id, name, priority, date, time, category, completed) {
  var li = document.createElement("li");
  li.className = "task-item";
  li.dataset.id = id; 

  if (priority != null && priority !== "") li.setAttribute("data-priority", priority);
  if (date)     li.setAttribute("data-duedate", date);
  if (time)     li.setAttribute("data-duetime", time);
  if (category) li.setAttribute("data-category", category);

  li.innerHTML =
    '<input type="checkbox" class="task-checkbox" ' + (completed ? 'checked' : '') + '>' +
    '<span class="task-name">' + (name || 'Untitled') + '</span>' +
    '<span class="task-priority">Priority: ' + (priority ?? '-') + '</span>' +
    '<span class="task-due-date">Due: ' + (date || '-') + '</span>' +
    '<span class="task-due-time">Time: ' + (time || '') + '</span>' +
    '<span class="task-category">Category: ' + (category || '-') + '</span>' +
    '<br>' +
    '<button class="edit-task" type="button">Edit</button> ' +
    '<button class="delete-task" type="button">Delete</button> ' +
    (completed
      ? '<button class="uncomplete-task" type="button">Uncomplete</button>'
      : '<button class="complete-task" type="button">Complete</button>');

  return li;
}    

addForm.onsubmit = async function(event) {
  event.preventDefault(); 

  var name     = nameInput.value.trim();  
  var priority = prioInput.value ? parseInt(prioInput.value, 10) : null;
  var category = catInput.value || null;
  var date     = dateInput.value || null;
  var time     = timeInput.value || null;

  await addDoc(tasksCol, {
    name: name || "Untitled",
    priority,
    category,
    dueDate: date,
    dueTime: time,
    completed: false,
    createdAt: serverTimestamp()
  });

  dialog.close();
  clearForm(); 
};

function clearForm() {
  addForm.reset();
  nameInput.focus();
}

function attachTaskEventListeners(taskItem) {
  var id           = taskItem.dataset.id;
  var ref          = doc(db, "tasks", id);
  var editBtn       = taskItem.querySelector(".edit-task");
  var deleteBtn     = taskItem.querySelector(".delete-task");
  var completeBtn   = taskItem.querySelector(".complete-task");
  var uncompleteBtn = taskItem.querySelector(".uncomplete-task");
  var checkbox      = taskItem.querySelector(".task-checkbox");

  if (editBtn) editBtn.onclick = function () {
    var currentName = taskItem.querySelector(".task-name").textContent;
    nameInput.value = currentName !== "Untitled" ? currentName : "";
    prioInput.value = taskItem.getAttribute("data-priority") || "";
    catInput.value  = taskItem.getAttribute("data-category") || "";
    dateInput.value = taskItem.getAttribute("data-duedate")  || "";
    timeInput.value = taskItem.getAttribute("data-duetime")  || "";

    dialog.showModal();

    var prevHandler = addForm.onsubmit;
    addForm.onsubmit = async function (event) {
      event.preventDefault();
      await updateDoc(ref, {
        name: nameInput.value.trim() || "Untitled",
        priority: prioInput.value ? parseInt(prioInput.value, 10) : null,
        category: catInput.value || null,
        dueDate: dateInput.value || null,
        dueTime: timeInput.value || null
      });
      dialog.close();
      clearForm();
      addForm.onsubmit = prevHandler; // restore add handler
    };
  };

  if (deleteBtn) deleteBtn.onclick = async function () {
    await deleteDoc(ref);
  };

  if (completeBtn) completeBtn.onclick = async function () {
    await updateDoc(ref, { completed: true });
  };

  if (uncompleteBtn) uncompleteBtn.onclick = async function () {
    await updateDoc(ref, { completed: false });
  };

  if (checkbox) checkbox.onchange = async function () {
    await updateDoc(ref, { completed: checkbox.checked });
  };
}

onSnapshot(tasksQuery, (snapshot) => {
  uncompletedList.innerHTML = "";
  completedList.innerHTML   = "";

  snapshot.forEach((docSnap) => {
    var data = docSnap.data();
    var li = createTaskItem(
      docSnap.id,
      data.name,
      data.priority,
      data.dueDate,
      data.dueTime,
      data.category,
      data.completed
    );
    if (data.completed) completedList.appendChild(li);
    else uncompletedList.appendChild(li);

    attachTaskEventListeners(li);
  });
});

function moveToCompleted(li) {
  var cb = li.querySelector(".task-checkbox");
  if (cb) cb.checked = true;

  var btn = li.querySelector(".complete-task");
  if (btn) {
    btn.className = "uncomplete-task";
    btn.textContent = "Uncomplete";
    btn.onclick = function () { moveToUncompleted(li); };
  }

  completedList.appendChild(li);
}

function moveToUncompleted(li) {
  var cb = li.querySelector(".task-checkbox");
  if (cb) cb.checked = false;

  var btn = li.querySelector(".uncomplete-task");
  if (btn) {
    btn.className = "complete-task";
    btn.textContent = "Complete";
    btn.onclick = function () { moveToCompleted(li); };
  }

  uncompletedList.appendChild(li);
}

document.querySelectorAll(".task-item").forEach(function (li) {
  attachTaskEventListeners(li);
});

searchForm.onsubmit = function(event) {
  event.preventDefault();
  if(uncompletedList.children.length === 0 && completedList.children.length === 0) {
    alert("No tasks available to search.");
    return;
  }
  var queryText = searchInput.value.trim().toLowerCase();
  var scope = document.querySelector('input[name="search-scope"]:checked').value;
  var listsToSearch = [];
  if (scope === "uncompleted" || scope === "all") {
    listsToSearch.push(uncompletedList);
  }
  if (scope === "completed" || scope === "all") {
    listsToSearch.push(completedList);
  }
  listsToSearch.forEach(function(list) {
    Array.from(list.children).forEach(function(item) {
      var taskName = item.querySelector(".task-name").textContent.toLowerCase();
      item.style.display = taskName.includes(queryText) ? "" : "none";
    });
  });
}

sortPriorityBtns.forEach(function(btn) {
  btn.onclick = function() {
    var list = btn.parentElement.querySelector(".task-list");
    var items = Array.from(list.children);
    items.sort(function(a, b) {
      var prioA = parseInt(a.getAttribute("data-priority")) || Infinity;
      var prioB = parseInt(b.getAttribute("data-priority")) || Infinity;
      return prioA - prioB;
    });
    items.forEach(function(item) {
      list.appendChild(item);
    });
  };
});

sortDueDateBtns.forEach(function(btn) {
  btn.onclick = function() {
    var list = btn.parentElement.querySelector(".task-list");
    var items = Array.from(list.children);
    items.sort(function(a, b) {
      var dateA = a.getAttribute("data-duedate") || "9999-12-31";
      var dateB = b.getAttribute("data-duedate") || "9999-12-31";
      return dateA.localeCompare(dateB);
    });
    items.forEach(function(item) {
      list.appendChild(item);
    });
  };
});

sortTimeBtns.forEach(function(btn) {
  btn.onclick = function() {
    var list = btn.parentElement.querySelector(".task-list");
    var items = Array.from(list.children);
    items.sort(function(a, b) {
      var timeA = a.getAttribute("data-duetime") || "99:99";
      var timeB = b.getAttribute("data-duetime") || "99:99";
      return timeA.localeCompare(timeB);
    });
    items.forEach(function(item) {
      list.appendChild(item);
    });
  }
});
