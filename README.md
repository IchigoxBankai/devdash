# DevDash - Premium Developer Dashboard

DevDash is a modern, ultra-clean productivity dashboard designed for developers. Inspired by premium SaaS landing pages and products like Vercel, Linear, and Stripe, DevDash merges elegant Glassmorphism aesthetics with essential daily widgets.

## Features

- **Live Greeting & Clock**: Dynamic day greeting, waves, active dates, and a live clock updated down to the second.
- **GitHub profile metrics**: Search by username, display stats, repo cards, dynamic language tags, and account information.
- **Dynamic Weather System**: Weather forecasting by city, featuring animated weather background effects (like falling rain or moving clouds).
- **Checklist Manager (Todo)**: Create, edit, complete, delete, search, and filter tasks with a LocalStorage state.
- **Pomodoro Timer**: Circular progress, session timers, breaks, audio alerts, and sound configurations.
- **Rich Text Notes Space**: Multiple note libraries, character count tracking, autosave, and export/import utilities.
- **Analytics & Charts**: Chart.js weekly productivity reports visualizing commits, tasks, and coding sessions.
- **Theme & Settings Modals**: Custom name input, accent color swatches, and dashboard resets.
- **Keyboard Shortcuts**: Open the global dashboard search using `Ctrl + K`.
- **Responsive design**: Collapses sidebar and grid on tablet and mobile views.

## Folder Structure

```text
DevDash/
├── index.html
├── css/
│   ├── style.css
│   └── responsive.css
├── js/
│   ├── app.js
│   ├── github.js
│   ├── weather.js
│   ├── todo.js
│   ├── notes.js
│   ├── pomodoro.js
│   ├── calendar.js
│   ├── chart.js
│   └── quote.js
└── README.md
```

## Tech Stack

- **Core**: HTML5, CSS3 (Vanilla), JavaScript (ES Modules)
- **Animations**: GSAP
- **Graphs**: Chart.js
- **Icons**: Font Awesome v6

## Installation & How to Run

1. Clone or download the DevDash workspace folder to your machine.
2. Direct-launch `index.html` in any web browser, or serve it using a local dev server (e.g. VS Code Live Server).
3. Optionally add your custom OpenWeather API key inside `js/weather.js` to enable real weather fetching, or enjoy the mock simulation fallback mode.

## Future Improvements

- Add a dark mode toggle to the top navbar.
- Integrate direct integration hooks for Google Calendar.
- Support markdown formatting syntax rendering inside the Rich Notes editor.

## License

This project is licensed under the MIT License.
