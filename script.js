/**
 * To-Do List Application
 * A beginner-friendly vanilla JavaScript implementation
 */

// ========================================
// State Management
// ========================================

// Store all tasks in an array of objects
// Each task has: id (unique), text, completed
let tasks = [];

// Current filter: 'all', 'active', or 'completed'
let currentFilter = 'all';

// Key for localStorage
const STORAGE_KEY = 'todo_tasks';
const THEME_KEY = 'todo_theme';

// Current theme (default: dark)
let currentTheme = 'dark';

// ========================================
// DOM Elements
// ========================================

// Get references to HTML elements
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const totalCount = document.getElementById('totalCount');
const completedCount = document.getElementById('completedCount');
const remainingCount = document.getElementById('remainingCount');
const clearAllBtn = document.getElementById('clearAllBtn');
const filterButtons = document.querySelectorAll('.filter-btn');
const themeToggle = document.getElementById('themeToggle');

// ========================================
// Initialization
// ========================================

/**
 * Initialize the application
 * Load tasks from localStorage and render them
 */
function init() {
    // Load tasks from localStorage
    loadTasks();
    
    // Load theme from localStorage
    loadTheme();
    
    // Set up event listeners
    setupEventListeners();
    
    // Render initial task list
    renderTasks();
    
    // Update counter display
    updateCounter();
}

// ========================================
// Event Listeners Setup
// ========================================

/**
 * Set up all event listeners for the application
 */
function setupEventListeners() {
    // Add task when clicking the Add button
    addBtn.addEventListener('click', addTask);
    
    // Add task when pressing Enter key in input field
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addTask();
        }
    });
    
    // Clear all tasks when clicking the Clear All button
    clearAllBtn.addEventListener('click', clearAllTasks);
    
    // Set up filter button click handlers
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Update active filter button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // Apply filter
            currentFilter = button.dataset.filter;
            renderTasks();
        });
    });
    
    // Theme toggle button click handler
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
}

// ========================================
// Task Operations
// ========================================

/**
 * Add a new task to the list
 * Gets text from input, validates it, creates task object, saves to storage
 */
function addTask() {
    // Get the input value and trim whitespace
    const text = taskInput.value.trim();
    
    // Don't add empty tasks
    if (text === '') {
        // Add a visual shake effect to indicate invalid input
        taskInput.classList.add('shake');
        setTimeout(() => taskInput.classList.remove('shake'), 500);
        return;
    }
    
    // Create a new task object with unique ID and default values
    const newTask = {
        id: Date.now(),  // Use timestamp as unique ID
        text: text,
        completed: false
    };
    
    // Add task to the array
    tasks.push(newTask);
    
    // Save to localStorage
    saveTasks();
    
    // Clear the input field
    taskInput.value = '';
    
    // Focus back on input for quick adding
    taskInput.focus();
    
    // Re-render the task list
    renderTasks();
    
    // Update the counter
    updateCounter();
}

/**
 * Delete a task from the list
 * @param {number} id - The unique ID of the task to delete
 */
function deleteTask(id) {
    // Filter out the task with the given ID
    tasks = tasks.filter(task => task.id !== id);
    
    // Save updated array to localStorage
    saveTasks();
    
    // Re-render the task list
    renderTasks();
    
    // Update the counter
    updateCounter();
}

/**
 * Toggle the completed status of a task
 * @param {number} id - The unique ID of the task to toggle
 */
function toggleComplete(id) {
    // Find the task and toggle its completed status
    tasks = tasks.map(task => {
        if (task.id === id) {
            return { ...task, completed: !task.completed };
        }
        return task;
    });
    
    // Save to localStorage
    saveTasks();
    
    // Re-render the task list
    renderTasks();
    
    // Update the counter
    updateCounter();
}

/**
 * Edit an existing task's text
 * @param {number} id - The unique ID of the task to edit
 */
function editTask(id) {
    // Find the task to edit
    const task = tasks.find(t => t.id === id);
    
    if (!task) return;
    
    // Prompt user for new text (simple approach for beginners)
    const newText = prompt('Edit your task:', task.text);
    
    // If user entered new text (not cancelled and not empty)
    if (newText !== null && newText.trim() !== '') {
        // Update the task text
        tasks = tasks.map(t => {
            if (t.id === id) {
                return { ...t, text: newText.trim() };
            }
            return t;
        });
        
        // Save to localStorage
        saveTasks();
        
        // Re-render the task list
        renderTasks();
    }
}

/**
 * Clear all tasks from the list
 * Removes all tasks and clears localStorage
 */
function clearAllTasks() {
    // Only proceed if there are tasks to clear
    if (tasks.length === 0) return;
    
    // Confirm with user before clearing all
    const confirmed = confirm('Are you sure you want to clear all tasks?');
    
    if (confirmed) {
        // Clear the tasks array
        tasks = [];
        
        // Clear localStorage
        localStorage.removeItem(STORAGE_KEY);
        
        // Re-render the task list (will show empty state)
        renderTasks();
        
        // Update the counter
        updateCounter();
    }
}

// ========================================
// Storage Functions
// ========================================

/**
 * Save tasks array to localStorage
 * Converts the array to JSON string before saving
 */
function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        console.error('Error saving tasks to localStorage:', error);
    }
}

/**
 * Load tasks from localStorage
 * Parses JSON string back to array
 */
function loadTasks() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            tasks = JSON.parse(stored);
        }
    } catch (error) {
        console.error('Error loading tasks from localStorage:', error);
        tasks = [];
    }
}

// ========================================
// Rendering Functions
// ========================================

/**
 * Render tasks to the DOM based on current filter
 * Filters, creates HTML elements, and displays them
 */
function renderTasks() {
    // Clear the current task list
    taskList.innerHTML = '';
    
    // Filter tasks based on current filter
    let filteredTasks = tasks;
    
    if (currentFilter === 'active') {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    }
    
    // Show empty message if no tasks
    if (filteredTasks.length === 0) {
        const emptyMessage = document.createElement('li');
        emptyMessage.className = 'empty-message';
        
        // Different messages based on filter
        if (currentFilter === 'all') {
            emptyMessage.textContent = 'No tasks yet. Add one above!';
        } else if (currentFilter === 'active') {
            emptyMessage.textContent = 'No active tasks. Great job!';
        } else {
            emptyMessage.textContent = 'No completed tasks yet.';
        }
        
        taskList.appendChild(emptyMessage);
        return;
    }
    
    // Create and append task elements
    filteredTasks.forEach(task => {
        const taskElement = createTaskElement(task);
        taskList.appendChild(taskElement);
    });
}

/**
 * Create a single task HTML element
 * @param {object} task - The task object with id, text, completed
 * @returns {HTMLLIElement} - The created task list item element
 */
function createTaskElement(task) {
    // Create the list item
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;
    li.dataset.id = task.id;
    
    // Create checkbox
    const checkbox = document.createElement('div');
    checkbox.className = `task-checkbox ${task.completed ? 'checked' : ''}`;
    checkbox.setAttribute('role', 'checkbox');
    checkbox.setAttribute('aria-checked', task.completed);
    checkbox.setAttribute('tabindex', '0');
    checkbox.setAttribute('aria-label', task.completed ? 'Mark task as incomplete' : 'Mark task as complete');
    
    // Add click handler for checkbox
    checkbox.addEventListener('click', () => toggleComplete(task.id));
    
    // Add keyboard support for checkbox
    checkbox.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleComplete(task.id);
        }
    });
    
    // Create task text span
    const textSpan = document.createElement('span');
    textSpan.className = 'task-text';
    textSpan.textContent = task.text;
    
    // Create edit button
    const editButton = document.createElement('button');
    editButton.className = 'edit-btn';
    editButton.textContent = 'Edit';
    editButton.setAttribute('aria-label', 'Edit task');
    editButton.addEventListener('click', () => editTask(task.id));
    
    // Create delete button
    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-btn';
    deleteButton.textContent = 'Delete';
    deleteButton.setAttribute('aria-label', 'Delete task');
    deleteButton.addEventListener('click', () => deleteTask(task.id));
    
    // Assemble the task element
    li.appendChild(checkbox);
    li.appendChild(textSpan);
    li.appendChild(editButton);
    li.appendChild(deleteButton);
    
    return li;
}

// ========================================
// Counter Functions
// ========================================

/**
 * Update the task counter display
 * Shows total, completed, and remaining task counts
 */
function updateCounter() {
    // Calculate counts
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const remaining = total - completed;
    
    // Update the DOM elements
    totalCount.textContent = total;
    completedCount.textContent = completed;
    remainingCount.textContent = remaining;
}

// ========================================
// Theme Functions
// ========================================

/**
 * Toggle between dark and light theme
 */
function toggleTheme() {
    // Toggle theme
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    // Apply theme to document
    document.documentElement.setAttribute('data-theme', currentTheme);
    
    // Save theme to localStorage
    localStorage.setItem(THEME_KEY, currentTheme);
}

/**
 * Load theme from localStorage
 */
function loadTheme() {
    try {
        const savedTheme = localStorage.getItem(THEME_KEY);
        if (savedTheme) {
            currentTheme = savedTheme;
            document.documentElement.setAttribute('data-theme', currentTheme);
        }
    } catch (error) {
        console.error('Error loading theme:', error);
    }
}

// ========================================
// Initialize the Application
// ========================================

// Start the application when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', init);
