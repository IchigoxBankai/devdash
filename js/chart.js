/*
================================================================
CHART.JS PRODUCTIVITY ANALYTICS SYSTEM
================================================================
*/

let productivityChart = null;

window.initChart = function() {
    const canvas = document.getElementById('productivity-chart');
    if (!canvas) return;

    // Detect light or dark mode theme colors
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#94a3b8' : '#64748b';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';

    const ctx = canvas.getContext('2d');
    
    productivityChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [
                {
                    label: 'Commits',
                    data: [5, 8, 12, 6, 9, 3, 4],
                    backgroundColor: 'rgba(99, 102, 241, 0.75)',
                    borderColor: '#6366f1',
                    borderWidth: 1,
                    borderRadius: 6,
                    tension: 0.4
                },
                {
                    label: 'Coding Hours',
                    data: [6.5, 7.2, 9.0, 5.8, 8.0, 4.0, 3.5],
                    backgroundColor: 'rgba(59, 130, 246, 0.75)',
                    borderColor: '#3b82f6',
                    borderWidth: 1,
                    borderRadius: 6,
                    tension: 0.4
                },
                {
                    label: 'Pomodoros',
                    data: [8, 10, 14, 8, 11, 4, 3],
                    backgroundColor: 'rgba(139, 92, 246, 0.75)',
                    borderColor: '#8b5cf6',
                    borderWidth: 1,
                    borderRadius: 6,
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        color: textColor,
                        font: {
                            family: 'Inter',
                            size: 11,
                            weight: '500'
                        }
                    }
                },
                tooltip: {
                    padding: 12,
                    backgroundColor: isDark ? 'rgba(15, 23, 42, 0.9)' : 'rgba(255, 255, 255, 0.9)',
                    titleColor: isDark ? '#ffffff' : '#0f172a',
                    bodyColor: isDark ? '#94a3b8' : '#475569',
                    borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
                    borderWidth: 1,
                    usePointStyle: true
                }
            },
            scales: {
                x: {
                    grid: {
                        color: gridColor
                    },
                    ticks: {
                        color: textColor,
                        font: {
                            family: 'Inter'
                        }
                    }
                },
                y: {
                    grid: {
                        color: gridColor
                    },
                    ticks: {
                        color: textColor,
                        font: {
                            family: 'Inter'
                        }
                    }
                }
            },
            animation: {
                duration: 1500,
                easing: 'easeInOutQuart'
            }
        }
    });

    // Re-draw chart on theme switch updates
    const observer = new MutationObserver(() => {
        const darkTheme = document.documentElement.getAttribute('data-theme') === 'dark';
        const newTextColor = darkTheme ? '#94a3b8' : '#64748b';
        const newGridColor = darkTheme ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';

        productivityChart.options.plugins.legend.labels.color = newTextColor;
        productivityChart.options.scales.x.grid.color = newGridColor;
        productivityChart.options.scales.x.ticks.color = newTextColor;
        productivityChart.options.scales.y.grid.color = newGridColor;
        productivityChart.options.scales.y.ticks.color = newTextColor;
        productivityChart.update();
    });

    observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
    });
}
