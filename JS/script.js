const addBtn = document.querySelector("#add-btn");
const newTaskInput = document.querySelector("#wrapper input[type='text']");
const dueDateInput = document.querySelector("#due-date");
const tasksContainer = document.querySelector("#tasks");
const error = document.getElementById("error");
const deleteAllBtn = document.getElementById("delete-all");
const statusFilter = document.getElementById("status-filter");
const noTaskDiv = document.querySelector(".no-task");

let tasks = [];
let currentFilter = "all";

// Function to format date
const formatDate = (dateString) => {
  if (!dateString) return "No date";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", { 
    month: "short", 
    day: "numeric", 
    year: "numeric" 
  });
};

// Function to determine task status
const getTaskStatus = (dueDate, isCompleted) => {
  if (isCompleted) return "done";
  
  if (!dueDate) return "todo";
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  
  if (due < today) return "late";
  return "todo";
};

// Function to sort tasks by date only
const sortTasksByDate = (tasks) => {
  return tasks.sort((a, b) => {
    const dateA = a.dueDate ? new Date(a.dueDate) : null;
    const dateB = b.dueDate ? new Date(b.dueDate) : null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Handle tasks without dates (put them at the end)
    if (!dateA && !dateB) return 0;
    if (!dateA) return 1;
    if (!dateB) return -1;
    
    // Sort by date: past dates first (most overdue), then today, then future
    return dateA - dateB;
  });
};

// Function to sort tasks by priority
const sortTasks = (tasks) => {
  return tasks.sort((a, b) => {
    const statusA = getTaskStatus(a.dueDate, a.completed);
    const statusB = getTaskStatus(b.dueDate, b.completed);
    
    // Priority order: late > todo > done
    const statusPriority = { "late": 3, "todo": 2, "done": 1 };
    const priorityDiff = statusPriority[statusB] - statusPriority[statusA];
    
    if (priorityDiff !== 0) {
      return priorityDiff;
    }
    
    // If same status, sort by date
    const dateA = a.dueDate ? new Date(a.dueDate) : null;
    const dateB = b.dueDate ? new Date(b.dueDate) : null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Handle tasks without dates (put them at the end of their status group)
    if (!dateA && !dateB) return 0;
    if (!dateA) return 1;
    if (!dateB) return -1;
    
    // For same status, sort by date priority
    if (statusA === "late") {
      // For late tasks: most overdue first (earliest date first)
      return dateA - dateB;
    } else if (statusA === "todo") {
      // For todo tasks: today first, then future dates (earliest first)
      const isATodayOrPast = dateA <= today;
      const isBTodayOrPast = dateB <= today;
      
      if (isATodayOrPast && !isBTodayOrPast) return -1;
      if (!isATodayOrPast && isBTodayOrPast) return 1;
      
      return dateA - dateB; // Earliest first
    } else {
      // For done tasks: sort by date (earliest first)
      return dateA - dateB;
    }
  });
};

// Function to render tasks
const renderTasks = () => {
  // Filter tasks based on current filter
  let filteredTasks = tasks;
  
  if (currentFilter !== "all") {
    filteredTasks = tasks.filter(task => {
      const status = getTaskStatus(task.dueDate, task.completed);
      return status === currentFilter;
    });
    // Sort filtered tasks by date only
    filteredTasks = sortTasksByDate(filteredTasks);
  } else {
    // When showing all tasks, sort by priority and date
    filteredTasks = sortTasks([...tasks]);
  }
  
  if (filteredTasks.length === 0) {
    if (tasks.length === 0) {
      tasksContainer.innerHTML = '<div class="no-task">No task found</div>';
    } else {
      const filterText = currentFilter === "all" ? "" : currentFilter.toUpperCase() + " ";
      tasksContainer.innerHTML = `<div class="no-task">No ${filterText}tasks found</div>`;
    }
    return;
  }
  
  tasksContainer.innerHTML = "";
  
  filteredTasks.forEach((task) => {
    const taskIndex = tasks.indexOf(task); // Get original index for actions
    const status = getTaskStatus(task.dueDate, task.completed);
    
    const taskElement = document.createElement("div");
    taskElement.className = "task";
    taskElement.innerHTML = `
      <div class="task-name">${task.name}</div>
      <div class="task-date">${formatDate(task.dueDate)}</div>
      <div class="status ${status}">${status.toUpperCase()}</div>
      <div class="task-actions">
        <button class="action-btn complete-btn" data-index="${taskIndex}">
          <i class="fas fa-check"></i>
        </button>
        <button class="action-btn delete-btn" data-index="${taskIndex}">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    `;
    
    // Add event listeners to the buttons
    const completeBtn = taskElement.querySelector('.complete-btn');
    const deleteBtn = taskElement.querySelector('.delete-btn');
    
    completeBtn.addEventListener('click', () => {
      toggleComplete(taskIndex);
    });
    
    deleteBtn.addEventListener('click', () => {
      deleteTask(taskIndex);
    });
    
    tasksContainer.appendChild(taskElement);
  });
};

// Function to add new task
const addTask = () => {
  const taskName = newTaskInput.value.trim();
  const dueDate = dueDateInput.value;
  
  error.style.display = "none";
  
  if (!taskName) {
    error.textContent = "Task name cannot be empty!";
    error.style.display = "block";
    setTimeout(() => {
      error.style.display = "none";
    }, 3000);
    return;
  }
  
  const newTask = {
    name: taskName,
    dueDate: dueDate,
    completed: false,
    createdAt: new Date()
  };
  
  tasks.push(newTask);
  renderTasks();
  
  // Clear inputs
  newTaskInput.value = "";
  dueDateInput.value = "";
};

// Function to toggle task completion
const toggleComplete = (index) => {
  console.log("Toggle complete called with index:", index); // Debug log
  tasks[index].completed = !tasks[index].completed;
  renderTasks();
};

// Function to delete single task
const deleteTask = (index) => {
  console.log("Delete task called with index:", index); // Debug log
  tasks.splice(index, 1);
  renderTasks();
};

// Function to delete all tasks
const deleteAllTasks = () => {
  console.log("Delete All button clicked!"); // Debug log
  
  // Get currently filtered tasks
  let filteredTasks = tasks;
  
  if (currentFilter !== "all") {
    filteredTasks = tasks.filter(task => {
      const status = getTaskStatus(task.dueDate, task.completed);
      return status === currentFilter;
    });
  }
  
  console.log("Filtered tasks:", filteredTasks.length); // Debug log
  
  if (filteredTasks.length === 0) {
    console.log("No tasks to delete"); // Debug log instead of alert
    return;
  }
  
  // Delete without confirmation
  if (currentFilter === "all") {
    // Delete all tasks
    tasks = [];
    console.log("Deleted all tasks");
  } else {
    // Delete only filtered tasks
    const beforeCount = tasks.length;
    tasks = tasks.filter(task => {
      const status = getTaskStatus(task.dueDate, task.completed);
      return status !== currentFilter;
    });
    console.log(`Deleted ${beforeCount - tasks.length} ${currentFilter.toUpperCase()} tasks`);
  }
  
  renderTasks();
  
  // Reset filter to show all if no tasks remain
  if (tasks.length === 0) {
    currentFilter = "all";
    statusFilter.selectedIndex = 0;
    statusFilter.options[0].text = "FILTER";
  }
  
  // Update delete all button text
  updateDeleteAllButtonText();
};

// Function to update delete all button text
const updateDeleteAllButtonText = () => {
  const deleteAllBtn = document.getElementById("delete-all");
  
  if (currentFilter === "all") {
    deleteAllBtn.textContent = "DELETE ALL";
  } else {
    const filterLabels = {
      "todo": "DELETE TO DO",
      "done": "DELETE DONE", 
      "late": "DELETE LATE"
    };
    deleteAllBtn.textContent = filterLabels[currentFilter] || "DELETE ALL";
  }
};

// Function to handle filter change
const handleFilterChange = () => {
  const selectedIndex = statusFilter.selectedIndex;
  
  // Skip if first option (display only) is somehow selected
  if (selectedIndex === 0) {
    return;
  }
  
  currentFilter = statusFilter.value;
  renderTasks();
  
  // Update delete all button text
  updateDeleteAllButtonText();
  
  // Reset to first option after selection to show current filter
  setTimeout(() => {
    statusFilter.selectedIndex = 0;
    if (currentFilter === "all") {
      statusFilter.options[0].text = "FILTER";
    } else {
      const filterLabels = {
        "todo": "TO DO",
        "done": "DONE", 
        "late": "LATE"
      };
      statusFilter.options[0].text = filterLabels[currentFilter] || "FILTER";
    }
  }, 100);
};

// Event listeners
addBtn.addEventListener("click", addTask);

// Allow Enter key to add task
newTaskInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    addTask();
  }
});

// Simple and direct event listener for delete all
document.getElementById("delete-all").addEventListener("click", function() {
  console.log("Delete All clicked directly!"); // Debug
  deleteAllTasks();
});

// Add filter change event listener
statusFilter.addEventListener("change", handleFilterChange);

// Initialize
window.addEventListener('load', () => {
  renderTasks();
  // Set initial filter display
  statusFilter.selectedIndex = 0;
  
  // Set initial delete all button text
  updateDeleteAllButtonText();
  
  // Add debug info
  console.log("Page loaded, elements found:");
  console.log("addBtn:", addBtn);
  console.log("deleteAllBtn:", document.getElementById("delete-all"));
  console.log("statusFilter:", statusFilter);
});