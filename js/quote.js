/*
================================================================
PROGRAMMING QUOTE ENGINE WIDGET
================================================================
*/

const quotes = [
    { text: "First, solve the problem. Then, write the code.", author: "John Johnson" },
    { text: "Talk is cheap. Show me the code.", author: "Linus Torvalds" },
    { text: "Programs must be written for people to read, and only incidentally for machines to execute.", author: "Harold Abelson" },
    { text: "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.", author: "Martin Fowler" },
    { text: "Before software can be reusable it first has to be usable.", author: "Ralph Johnson" },
    { text: "Make it work, make it right, make it fast.", author: "Kent Beck" },
    { text: "Simplicity is the soul of efficiency.", author: "Austin Freeman" },
    { text: "The best error message is the one that never shows up.", author: "Thomas Fuchs" }
];

window.initQuote = function() {
    const refreshBtn = document.getElementById('quote-refresh-btn');
    if (!refreshBtn) return;

    // Load initial quote
    displayNewQuote();

    refreshBtn.addEventListener('click', () => {
        // Trigger rotate rotation on button
        gsap.to(refreshBtn.querySelector('i'), {
            rotate: '+=360',
            duration: 0.6,
            ease: 'back.out(1.7)'
        });
        displayNewQuote();
    });
}

function displayNewQuote() {
    const content = document.getElementById('quote-content-area');
    if (!content) return;

    const randomIndex = Math.floor(Math.random() * quotes.length);
    const quote = quotes[randomIndex];

    // Fade out transition
    gsap.to(content, {
        opacity: 0,
        y: -10,
        duration: 0.35,
        onComplete: () => {
            content.innerHTML = `
                <p class="quote-text">"${quote.text}"</p>
                <span class="quote-author">— ${quote.author}</span>
            `;
            // Fade in transition
            gsap.fromTo(content, 
                { opacity: 0, y: 10 },
                { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }
            );
        }
    });
}
