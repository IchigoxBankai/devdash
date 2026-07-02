/*
================================================================
TO-DO TASK MANAGER MODULE
================================================================
*/

let tasks = JSON.parse(localStorage.getItem('devdash-tasks')) || [
    { id: 1, text: 'Plan DevDash structure', completed: true },
    { id: 2, text: 'Implement dashboard glassmorphism styling', completed: true },
    { id: 3, text: 'Integrate Chart.js & GSAP animations', completed: false }
];

window.initTodo = function() {
    const todoInput = document.getElementById('todo-input');
    const todoAddBtn = document.getElementById('todo-add-btn');
    const todoSearch = document.getElementById('todo-search-input');
    const tabs = document.querySelectorAll('.todo-tab');

    if (!todoAddBtn) return;

    // Load initial tasks
    renderTasks();

    // Add Task Action
    const addTask = () => {
        const text = todoInput.value.trim();
        if (text) {
            const newTask = {
                id: Date.now(),
                text: text,
                completed: false
            };
            tasks.unshift(newTask);
            saveTasks();
            renderTasks();
            todoInput.value = '';
            showToast('Task added', 'success');
        }
    };

    todoAddBtn.addEventListener('click', addTask);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });

    // Filtering Tabs Actions
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            renderTasks();
        });
    });

    // Realtime search
    todoSearch.addEventListener('input', () => {
        renderTasks();
    });
}

function saveTasks() {
    localStorage.setItem('devdash-tasks', JSON.stringify(tasks));
}

// Render dynamic checklist items
function renderTasks() {
    const listContainer = document.getElementById('todo-items-list');
    const filter = document.querySelector('.todo-tab.active').dataset.filter;
    const query = document.getElementById('todo-search-input').value.toLowerCase().trim();

    if (!listContainer) return;
    listContainer.innerHTML = '';

    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.text.toLowerCase().includes(query);
        if (filter === 'completed') return task.completed && matchesSearch;
        if (filter === 'pending') return !task.completed && matchesSearch;
        return matchesSearch;
    });

    if (filteredTasks.length === 0) {
        listContainer.innerHTML = `<div style="text-align: center; color: var(--text-muted); font-size: 0.85rem; padding: 20px;">No tasks found</div>`;
        return;
    }

    filteredTasks.forEach(task => {
        const item = document.createElement('div');
        item.className = `todo-item ${task.completed ? 'completed' : ''}`;
        item.dataset.id = task.id;

        item.innerHTML = `
            <div class="todo-item-left">
                <div class="todo-checkbox ${task.completed ? 'checked' : ''}" aria-label="Toggle Complete">
                    <i class="fa-solid fa-check"></i>
                </div>
                <span class="todo-item-text" contenteditable="false">${task.text}</span>
            </div>
            <div class="todo-item-actions">
                <button class="todo-item-btn edit-btn" aria-label="Edit Task"><i class="fa-solid fa-pen"></i></button>
                <button class="todo-item-btn delete-btn" aria-label="Delete Task"><i class="fa-solid fa-trash"></i></button>
            </div>
        `;

        // Register action triggers
        const checkbox = item.querySelector('.todo-checkbox');
        const textSpan = item.querySelector('.todo-item-text');
        const editBtn = item.querySelector('.edit-btn');
        const deleteBtn = item.querySelector('.delete-btn');

        // Toggle Done State
        checkbox.addEventListener('click', () => {
            task.completed = !task.completed;
            saveTasks();
            
            // Completion Animation
            if (task.completed) {
                gsap.to(item, {
                    backgroundColor: 'rgba(99, 102, 241, 0.04)',
                    opacity: 0.7,
                    duration: 0.35,
                    onComplete: renderTasks
                });
                showToast('Task completed', 'success');
            } else {
                gsap.to(item, {
                    backgroundColor: 'transparent',
                    opacity: 1,
                    duration: 0.35,
                    onComplete: renderTasks
                });
            }
        });

        // Edit Mode Toggle
        editBtn.addEventListener('click', () => {
            const isEditing = textSpan.contentEditable === 'true';
            if (isEditing) {
                // Save edited content
                textSpan.contentEditable = 'false';
                textSpan.classList.remove('editing');
                editBtn.innerHTML = '<i class="fa-solid fa-pen"></i>';
                task.text = textSpan.textContent.trim();
                saveTasks();
                showToast('Task updated', 'success');
            } else {
                // Enter edit state
                textSpan.contentEditable = 'true';
                textSpan.classList.add('editing');
                textSpan.focus();
                editBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i>';
            }
        });

        textSpan.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                editBtn.click();
            }
        });

        // Delete action
        deleteBtn.addEventListener('click', () => {
            gsap.to(item, {
                x: 100,
                opacity: 0,
                duration: 0.35,
                onComplete: () => {
                    tasks = tasks.filter(t => t.id !== task.id);
                    saveTasks();
                    renderTasks();
                    showToast('Task deleted', 'error');
                }
            });
        });

        listContainer.appendChild(item);
    });

    // Entry slide animation for list items
    gsap.from('#todo-items-list .todo-item', {
        opacity: 0,
        y: 8,
        stagger: 0.04,
        duration: 0.3,
        ease: 'power2.out'
    });
}
