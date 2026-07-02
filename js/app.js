/*
================================================================
DEVDASH APPLICATION CORE ENTRY POINT
================================================================
*/

// Global state variables
window.state = {
    username: localStorage.getItem('devdash-username') || 'Developer',
    theme: localStorage.getItem('devdash-theme') || 'light',
    accentColor: localStorage.getItem('devdash-accent') || '#6366f1',
    isLoggedIn: localStorage.getItem('devdash-logged-in') === 'true'
};

// Toast Notifications System
window.showToast = function(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'fa-info-circle';
    if (type === 'success') icon = 'fa-circle-check';
    if (type === 'error') icon = 'fa-circle-exclamation';
    
    toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${message}</span>`;
    container.appendChild(toast);

    // Fade in
    setTimeout(() => {
        toast.classList.add('show');
    }, 50);

    // Remove toast after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

document.addEventListener('DOMContentLoaded', () => {
    // 1. Theme Configuration
    setupTheme();

    // 2. Setup Login Portal
    setupLoginPortal();
});

// Setup Login / Logout Portal Logic
function setupLoginPortal() {
    const loginOverlay = document.getElementById('login-overlay');
    const loginCard = loginOverlay.querySelector('.login-card');
    const submitBtn = document.getElementById('login-submit-btn');
    const usernameInput = document.getElementById('login-username-input');
    const passwordInput = document.getElementById('login-password-input');
    const logoutBtn = document.getElementById('logout-btn');

    const initializeDashboard = () => {
        // Apply display name
        document.getElementById('user-display-name').textContent = state.username;

        // 2. Accent Color Swatches
        setupAccentColors();

        // 3. Modals & Sidebars
        setupLayoutInteractions();

        // 4. Live Clock & Date Greetings
        setupClockAndGreeting();

        // 5. Initialize Sub-modules
        window.initGithub();
        window.initWeather();
        window.initTodo();
        window.initNotes();
        window.initPomodoro();
        window.initCalendar();
        window.initChart();
        window.initQuote();

        // 6. Keyboard Shortcuts & Searching
        setupShortcutsAndSearch();

        // 7. Counter Animations with GSAP
        animateCounters();

        // 8. Global Entry Animations
        animatePageLoad();
    };

    if (state.isLoggedIn) {
        loginOverlay.classList.add('hidden');
        initializeDashboard();
    } else {
        // Animate login card entrance
        gsap.from(loginCard, {
            y: 40,
            opacity: 0,
            duration: 0.8,
            ease: 'power3.out'
        });
    }

    // Submit handler
    const handleLogin = () => {
        const username = usernameInput.value.trim();
        const passcode = passwordInput.value;

        if (!username) {
            showToast('Username cannot be empty', 'error');
            return;
        }

        if (passcode === 'admin') {
            state.isLoggedIn = true;
            state.username = username;
            localStorage.setItem('devdash-logged-in', 'true');
            localStorage.setItem('devdash-username', username);

            showToast(`Welcome back, ${username}!`, 'success');
            
            // Hide login overlay
            gsap.to(loginOverlay, {
                opacity: 0,
                scale: 0.95,
                duration: 0.5,
                ease: 'power3.inOut',
                onComplete: () => {
                    loginOverlay.classList.add('hidden');
                    initializeDashboard();
                }
            });
        } else {
            showToast('Invalid passcode', 'error');
            // Shake card
            loginCard.classList.add('shake');
            setTimeout(() => loginCard.classList.remove('shake'), 400);
        }
    };

    submitBtn.addEventListener('click', handleLogin);
    passwordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleLogin();
    });

    // Logout Action
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('devdash-logged-in');
            showToast('Logged out successfully', 'info');
            setTimeout(() => window.location.reload(), 800);
        });
    }
}

// Setup Light/Dark Mode Toggle
function setupTheme() {
    const themeToggleBtn = document.getElementById('theme-toggle');
    const root = document.documentElement;

    const applyTheme = (theme) => {
        root.setAttribute('data-theme', theme);
        const icon = themeToggleBtn.querySelector('i');
        if (theme === 'dark') {
            icon.className = 'fa-solid fa-sun';
        } else {
            icon.className = 'fa-solid fa-moon';
        }
    };

    applyTheme(state.theme);

    themeToggleBtn.addEventListener('click', () => {
        state.theme = state.theme === 'light' ? 'dark' : 'light';
        localStorage.setItem('devdash-theme', state.theme);
        applyTheme(state.theme);
        showToast(`Theme switched to ${state.theme} mode`, 'info');
    });
}

// Accent Color Management
function setupAccentColors() {
    const root = document.documentElement;
    const swatches = document.querySelectorAll('.color-swatch');

    const applyAccent = (colorHex) => {
        root.style.setProperty('--accent-primary', colorHex);
        
        // Compute active hover state (slightly darker or lighter version)
        // For simplicity in vanilla, we can just overlay opacity or shift hex code, 
        // or set an secondary hex.
        root.style.setProperty('--accent-hover', colorHex + 'cc');
        root.style.setProperty('--accent-glow', colorHex + '26');
        
        swatches.forEach(swatch => {
            if (swatch.dataset.color === colorHex) {
                swatch.classList.add('active');
            } else {
                swatch.classList.remove('active');
            }
        });
    };

    applyAccent(state.accentColor);

    swatches.forEach(swatch => {
        swatch.addEventListener('click', () => {
            const selectedColor = swatch.dataset.color;
            state.accentColor = selectedColor;
            localStorage.setItem('devdash-accent', selectedColor);
            applyAccent(selectedColor);
            showToast('Accent color updated', 'success');
        });
    });
}

// Settings modal and Sidebar responsive layout handlers
function setupLayoutInteractions() {
    const settingsModal = document.getElementById('settings-modal');
    const settingsTriggerAvatar = document.getElementById('settings-trigger-avatar');
    const settingsTriggerSidebar = document.getElementById('settings-trigger-sidebar');
    const settingsCloseBtn = document.getElementById('settings-close-btn');
    const menuToggle = document.getElementById('menu-toggle');
    const sidebar = document.getElementById('sidebar');

    const openSettings = () => {
        document.getElementById('settings-name-input').value = state.username;
        settingsModal.classList.add('active');
    };
    
    const closeSettings = () => {
        settingsModal.classList.remove('active');
    };

    settingsTriggerAvatar.addEventListener('click', openSettings);
    settingsTriggerSidebar.addEventListener('click', openSettings);
    settingsCloseBtn.addEventListener('click', closeSettings);
    
    // Save setting changes
    document.getElementById('settings-name-input').addEventListener('change', (e) => {
        state.username = e.target.value.trim() || 'Developer';
        localStorage.setItem('devdash-username', state.username);
        document.getElementById('user-display-name').textContent = state.username;
        showToast('Username updated successfully', 'success');
    });

    // Reset Dashboard Action
    document.getElementById('settings-reset-dashboard').addEventListener('click', () => {
        if(confirm('Are you sure you want to reset all dashboard settings to default? This clears all notes, tasks, and accent configurations.')) {
            localStorage.clear();
            showToast('Dashboard reset! Reloading...', 'info');
            setTimeout(() => window.location.reload(), 1000);
        }
    });

    // Mobile Sidebar toggle
    menuToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        sidebar.classList.toggle('mobile-open');
    });

    document.addEventListener('click', (e) => {
        if (!sidebar.contains(e.target) && sidebar.classList.contains('mobile-open')) {
            sidebar.classList.remove('mobile-open');
        }
    });

    // Sidebar smooth scroll / navigate to sections
    const sidebarLinks = document.querySelectorAll('.sidebar-link[data-target]');
    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            sidebarLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            const targetId = link.getAttribute('data-target');
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                
                // Highlight target card briefly
                targetElement.classList.add('search-highlight-widget');
                setTimeout(() => targetElement.classList.remove('search-highlight-widget'), 1500);
                
                if (sidebar.classList.contains('mobile-open')) {
                    sidebar.classList.remove('mobile-open');
                }
            }
        });
    });
}

// Live Digital Clock & Time-based Greeting
function setupClockAndGreeting() {
    const liveTime = document.getElementById('live-clock-time');
    const liveDate = document.getElementById('live-clock-date');
    const phrase = document.getElementById('greeting-time-phrase');
    const longDate = document.getElementById('greeting-long-date');
    const dispName = document.getElementById('user-display-name');

    dispName.textContent = state.username;

    const updateClock = () => {
        const now = new Date();
        
        // Time Display format (HH:MM:SS)
        let hrs = String(now.getHours()).padStart(2, '0');
        let mins = String(now.getMinutes()).padStart(2, '0');
        let secs = String(now.getSeconds()).padStart(2, '0');
        liveTime.textContent = `${hrs}:${mins}:${secs}`;
        
        // Date Display Formatting
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        liveDate.textContent = now.toLocaleDateString('en-US', options);
        longDate.textContent = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

        // Greeting updates based on hour
        const hr = now.getHours();
        if (hr < 12) phrase.textContent = 'Morning';
        else if (hr < 18) phrase.textContent = 'Afternoon';
        else phrase.textContent = 'Evening';
    };

    updateClock();
    setInterval(updateClock, 1000);
}

// Global Search bar and shortcuts management
function setupShortcutsAndSearch() {
    const searchBar = document.getElementById('navbar-search');
    const fabSearch = document.getElementById('fab-search-trigger');

    // Ctrl + K listener
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            searchBar.focus();
        }
    });

    fabSearch.addEventListener('click', () => {
        searchBar.focus();
        searchBar.scrollIntoView({ behavior: 'smooth' });
    });

    // Realtime highlight filter query
    searchBar.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        const cards = document.querySelectorAll('.glass-card');

        cards.forEach(card => {
            const cardId = card.id || '';
            const cardText = card.textContent.toLowerCase();
            
            if (query !== '' && (cardId.includes(query) || cardText.includes(query))) {
                card.classList.add('search-highlight-widget');
            } else {
                card.classList.remove('search-highlight-widget');
            }
        });
    });
}

// Animated count values for Statistics widgets
function animateCounters() {
    const stats = [
        { id: 'counter-projects', val: 12 },
        { id: 'counter-commits', val: 342 },
        { id: 'counter-tasks', val: 89 },
        { id: 'counter-hours', val: 156 }
    ];

    stats.forEach(stat => {
        const element = document.getElementById(stat.id);
        if (element) {
            let startVal = 0;
            const obj = { val: startVal };
            gsap.to(obj, {
                val: stat.val,
                duration: 2.5,
                ease: 'power3.out',
                onUpdate: () => {
                    element.textContent = Math.round(obj.val);
                }
            });
        }
    });
}

// GSAP staggered loading flow animation
function animatePageLoad() {
    gsap.from('.sidebar', {
        x: -260,
        opacity: 0,
        duration: 1.2,
        ease: 'power3.out'
    });

    gsap.from('.navbar', {
        y: -70,
        opacity: 0,
        duration: 1,
        delay: 0.2,
        ease: 'power3.out'
    });

    gsap.from('.glass-card', {
        opacity: 0,
        y: 30,
        stagger: 0.08,
        duration: 1,
        delay: 0.4,
        ease: 'power3.out'
    });
}
