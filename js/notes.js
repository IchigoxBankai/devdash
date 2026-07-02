/*
================================================================
AUTOSAVING NOTES MANAGER MODULE
================================================================
*/

let notes = JSON.parse(localStorage.getItem('devdash-notes')) || [
    { id: 1, title: 'DevDash Specifications', body: 'Build a premium developer dashboard with beautiful Glassmorphism design and custom sub-sections.', date: Date.now() },
    { id: 2, title: 'API Keys Info', body: 'Weather API: Needs OpenWeather account.\nGitHub API: Works rate-limited out-of-the-box.', date: Date.now() - 1000000 }
];

let activeNoteId = notes.length > 0 ? notes[0].id : null;
let autosaveTimeout = null;

window.initNotes = function() {
    const addBtn = document.getElementById('note-add-btn');
    const deleteBtn = document.getElementById('note-delete-btn');
    const exportBtn = document.getElementById('note-export-btn');
    const importBtn = document.getElementById('note-import-btn');
    const importSelector = document.getElementById('note-import-file-selector');
    
    const searchInput = document.getElementById('note-search-input');
    const titleInput = document.getElementById('note-title-input');
    const bodyInput = document.getElementById('note-body-input');

    if (!addBtn) return;

    // Load initial values
    renderNoteTabs();
    loadActiveNote();

    // Add note trigger
    addBtn.addEventListener('click', () => {
        const newNote = {
            id: Date.now(),
            title: 'Untitled Note',
            body: '',
            date: Date.now()
        };
        notes.unshift(newNote);
        activeNoteId = newNote.id;
        saveNotes();
        renderNoteTabs();
        loadActiveNote();
        showToast('Created new note', 'success');
        titleInput.focus();
    });

    // Delete note trigger
    deleteBtn.addEventListener('click', () => {
        if (!activeNoteId) return;
        
        notes = notes.filter(n => n.id !== activeNoteId);
        activeNoteId = notes.length > 0 ? notes[0].id : null;
        saveNotes();
        renderNoteTabs();
        loadActiveNote();
        showToast('Note deleted', 'error');
    });

    // Editor AutoSave & Character counting
    const triggerAutosave = () => {
        const statusText = document.getElementById('note-status-indicator');
        statusText.textContent = 'Saving...';
        
        if (autosaveTimeout) clearTimeout(autosaveTimeout);
        
        autosaveTimeout = setTimeout(() => {
            const activeNote = notes.find(n => n.id === activeNoteId);
            if (activeNote) {
                activeNote.title = titleInput.value.trim() || 'Untitled Note';
                activeNote.body = bodyInput.value;
                activeNote.date = Date.now();
                
                saveNotes();
                renderNoteTabs();
                statusText.textContent = 'All saved';
            }
        }, 600);
        
        updateCharCount();
    };

    titleInput.addEventListener('input', triggerAutosave);
    bodyInput.addEventListener('input', triggerAutosave);

    // Search Notes filter
    searchInput.addEventListener('input', () => {
        renderNoteTabs();
    });

    // Export Note library as JSON
    exportBtn.addEventListener('click', () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(notes, null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", "devdash_notes.json");
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
        showToast('Exported notes file', 'success');
    });

    // Import Note library
    importBtn.addEventListener('click', () => {
        importSelector.click();
    });

    importSelector.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const parsed = JSON.parse(event.target.result);
                if (Array.isArray(parsed)) {
                    notes = parsed;
                    saveNotes();
                    activeNoteId = notes.length > 0 ? notes[0].id : null;
                    renderNoteTabs();
                    loadActiveNote();
                    showToast('Imported notes library', 'success');
                } else {
                    throw new Error();
                }
            } catch (err) {
                showToast('Invalid notes backup file format', 'error');
            }
        };
        reader.readAsText(file);
    });
}

function saveNotes() {
    localStorage.setItem('devdash-notes', JSON.stringify(notes));
}

// Display notes sidebar items
function renderNoteTabs() {
    const tabContainer = document.getElementById('notes-tab-container');
    const query = document.getElementById('note-search-input').value.toLowerCase().trim();

    if (!tabContainer) return;
    tabContainer.innerHTML = '';

    const filteredNotes = notes.filter(note => {
        return note.title.toLowerCase().includes(query) || note.body.toLowerCase().includes(query);
    });

    filteredNotes.forEach(note => {
        const tab = document.createElement('div');
        tab.className = `note-tab-item ${note.id === activeNoteId ? 'active' : ''}`;
        
        const dateStr = new Date(note.date).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

        tab.innerHTML = `
            <div class="note-tab-title">${escapeHTML(note.title)}</div>
            <div class="note-tab-date">${dateStr}</div>
        `;

        tab.addEventListener('click', () => {
            activeNoteId = note.id;
            // Highlight active tab
            document.querySelectorAll('.note-tab-item').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            loadActiveNote();
        });

        tabContainer.appendChild(tab);
    });
}

// Load active note payload into form fields
function loadActiveNote() {
    const titleInput = document.getElementById('note-title-input');
    const bodyInput = document.getElementById('note-body-input');
    
    if (!titleInput || !bodyInput) return;

    const activeNote = notes.find(n => n.id === activeNoteId);

    if (activeNote) {
        titleInput.value = activeNote.title;
        bodyInput.value = activeNote.body;
        titleInput.disabled = false;
        bodyInput.disabled = false;
    } else {
        titleInput.value = '';
        bodyInput.value = '';
        titleInput.disabled = true;
        bodyInput.disabled = true;
    }

    updateCharCount();
}

function updateCharCount() {
    const countDisplay = document.getElementById('note-character-count');
    const bodyInput = document.getElementById('note-body-input');
    if (countDisplay && bodyInput) {
        const length = bodyInput.value.length;
        countDisplay.textContent = `${length} character${length !== 1 ? 's' : ''}`;
    }
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}
