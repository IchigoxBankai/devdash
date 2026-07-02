/*
================================================================
MONTHLY CALENDAR GRID WIDGET
================================================================
*/

let currentDate = new Date();

window.initCalendar = function() {
    const prevBtn = document.getElementById('calendar-prev-btn');
    const nextBtn = document.getElementById('calendar-next-btn');

    if (!prevBtn) return;

    // Load initial calendar grid
    renderCalendar();

    prevBtn.addEventListener('click', () => {
        // Subtract 1 month
        currentDate.setMonth(currentDate.getMonth() - 1);
        animateCalendarChange('left');
    });

    nextBtn.addEventListener('click', () => {
        // Add 1 month
        currentDate.setMonth(currentDate.getMonth() + 1);
        animateCalendarChange('right');
    });
}

function renderCalendar() {
    const monthYearLabel = document.getElementById('calendar-month-year');
    const daysContainer = document.getElementById('calendar-days-container');

    if (!monthYearLabel || !daysContainer) return;
    daysContainer.innerHTML = '';

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    // Set Month Year Title
    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];
    monthYearLabel.textContent = `${monthNames[month]} ${year}`;

    // Get first day of the month & total days
    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    // Render empty slots for preceding month offset
    for (let i = 0; i < firstDayIndex; i++) {
        const emptyCell = document.createElement('div');
        emptyCell.className = 'calendar-day empty';
        daysContainer.appendChild(emptyCell);
    }

    // Render days
    const today = new Date();
    for (let day = 1; day <= totalDays; day++) {
        const dayCell = document.createElement('div');
        dayCell.className = 'calendar-day';
        dayCell.textContent = day;

        // Check if cell matches "today"
        if (day === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
            dayCell.classList.add('today');
        }

        daysContainer.appendChild(dayCell);
    }
}

// Slide transition transition for month switches
function animateCalendarChange(direction) {
    const container = document.getElementById('calendar-days-container');
    const shiftX = direction === 'left' ? -20 : 20;

    gsap.to(container, {
        opacity: 0,
        x: shiftX,
        duration: 0.2,
        onComplete: () => {
            renderCalendar();
            gsap.fromTo(container, 
                { x: -shiftX, opacity: 0 },
                { x: 0, opacity: 1, duration: 0.3, ease: 'power2.out' }
            );
        }
    });
}
