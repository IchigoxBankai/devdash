/*
================================================================
POMODORO PRODUCTIVITY TIMER MODULE
================================================================
*/

let timerInterval = null;
let totalSeconds = 25 * 60;
let remainingSeconds = totalSeconds;
let isRunning = false;
let isSoundEnabled = true;

window.initPomodoro = function() {
    const startBtn = document.getElementById('pomodoro-start-btn');
    const pauseBtn = document.getElementById('pomodoro-pause-btn');
    const resetBtn = document.getElementById('pomodoro-reset-btn');
    const modeBtns = document.querySelectorAll('.pomodoro-mode-btn');
    const soundBtn = document.getElementById('pomodoro-sound-toggle');

    if (!startBtn) return;

    // Load initial state
    updateDisplay();

    // Start timer
    startBtn.addEventListener('click', () => {
        if (!isRunning) {
            isRunning = true;
            timerInterval = setInterval(tick, 1000);
            showToast('Pomodoro focus started!', 'success');
        }
    });

    // Pause timer
    pauseBtn.addEventListener('click', () => {
        if (isRunning) {
            isRunning = false;
            clearInterval(timerInterval);
            showToast('Timer paused', 'info');
        }
    });

    // Reset timer
    resetBtn.addEventListener('click', () => {
        isRunning = false;
        clearInterval(timerInterval);
        remainingSeconds = totalSeconds;
        updateDisplay();
        showToast('Timer reset', 'info');
    });

    // Toggle Modes (Focus vs Breaks)
    modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            modeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const mins = parseInt(btn.dataset.minutes);
            totalSeconds = mins * 60;
            remainingSeconds = totalSeconds;
            
            // Update labels
            const modeText = document.getElementById('pomodoro-current-mode-text');
            if (mins === 25) modeText.textContent = 'Focus';
            else if (mins === 5) modeText.textContent = 'Short Break';
            else modeText.textContent = 'Long Break';

            isRunning = false;
            clearInterval(timerInterval);
            updateDisplay();
            showToast(`Switched mode to ${mins} mins`, 'info');
        });
    });

    // Toggle Sound notifications
    soundBtn.addEventListener('click', () => {
        isSoundEnabled = !isSoundEnabled;
        const icon = soundBtn.querySelector('i');
        if (isSoundEnabled) {
            icon.className = 'fa-solid fa-volume-high';
            showToast('Sound enabled', 'info');
        } else {
            icon.className = 'fa-solid fa-volume-xmark';
            showToast('Sound muted', 'info');
        }
    });
}

function tick() {
    if (remainingSeconds > 0) {
        remainingSeconds--;
        updateDisplay();
    } else {
        // Timer completed!
        isRunning = false;
        clearInterval(timerInterval);
        
        // Play audio alert
        if (isSoundEnabled) {
            const audio = document.getElementById('notification-sound');
            if (audio) {
                audio.play().catch(() => {});
            }
        }
        
        showToast('Timer session completed!', 'success');
        remainingSeconds = totalSeconds;
        updateDisplay();
    }
}

// Update text clock and SVG stroke circle
function updateDisplay() {
    const display = document.getElementById('pomodoro-time');
    const progressCircle = document.getElementById('pomodoro-progress');
    
    if (!display || !progressCircle) return;

    const mins = Math.floor(remainingSeconds / 60);
    const secs = remainingSeconds % 60;
    
    display.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    // SVG Circular Progress Calculations
    // Circumference = 2 * PI * r = 2 * 3.14159 * 90 = 565.48
    const maxOffset = 565.48;
    const progressPercent = (totalSeconds - remainingSeconds) / totalSeconds;
    const offset = maxOffset - (progressPercent * maxOffset);
    
    progressCircle.style.strokeDashoffset = offset;
}
