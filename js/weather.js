/*
================================================================
WEATHER WORKSPACE MODULE
================================================================
*/

// OpenWeather Map API key - empty by default to prevent leaking credentials
// Users can configure this, or we can use our local fallback simulation
let weatherApiKey = localStorage.getItem('devdash-weather-key') || '';

window.initWeather = function() {
    const fetchBtn = document.getElementById('weather-fetch-btn');
    const cityInput = document.getElementById('weather-city-input');

    if (!fetchBtn) return;

    // Load initial city weather on startup
    fetchWeatherData(cityInput.value.trim());

    fetchBtn.addEventListener('click', () => {
        const city = cityInput.value.trim();
        if (city) {
            fetchWeatherData(city);
        } else {
            showToast('Please enter a city name', 'error');
        }
    });
}

// Fetch weather details
async function fetchWeatherData(city) {
    const contentArea = document.getElementById('weather-widget-content');
    if (!contentArea) return;

    // Loading Skeletons
    contentArea.innerHTML = `
        <div style="display: flex; gap: 16px; align-items: center; margin-bottom: 20px;">
            <div class="skeleton skeleton-circle" style="width: 64px; height: 64px;"></div>
            <div style="flex-grow: 1;">
                <div class="skeleton skeleton-text" style="width: 30%;"></div>
                <div class="skeleton skeleton-text" style="width: 50%;"></div>
            </div>
        </div>
        <div class="weather-details">
            <div class="skeleton skeleton-text" style="height: 50px;"></div>
            <div class="skeleton skeleton-text" style="height: 50px;"></div>
            <div class="skeleton skeleton-text" style="height: 50px;"></div>
        </div>
    `;

    // Reset weather animation background
    clearWeatherFx();

    try {
        if (!weatherApiKey) {
            // Throw error to trigger local simulation fallback
            throw new Error('API key not set. Using local weather simulator.');
        }

        const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${weatherApiKey}`);
        
        if (!response.ok) {
            throw new Error('City not found or API key invalid');
        }

        const data = await response.json();
        renderWeather(data);
        showToast(`Weather data for ${city} loaded`, 'success');

    } catch (error) {
        if (error.message.includes('API key') || error.message.includes('simulator')) {
            // Load mock weather data simulator based on city name query
            loadMockWeather(city);
        } else {
            showToast(error.message, 'error');
            contentArea.innerHTML = `
                <div style="text-align: center; padding: 20px; color: var(--text-muted);">
                    <i class="fa-solid fa-cloud-bolt" style="font-size: 2rem; color: #ef4444; margin-bottom: 12px;"></i>
                    <p>${error.message}</p>
                </div>
            `;
        }
    }
}

// Render OpenWeather payload
function renderWeather(data) {
    const contentArea = document.getElementById('weather-widget-content');
    if (!contentArea) return;

    const temp = Math.round(data.main.temp);
    const feelsLike = Math.round(data.main.feels_like);
    const humidity = data.main.humidity;
    const wind = data.wind.speed;
    const pressure = data.main.pressure;
    const visibility = (data.visibility / 1000).toFixed(1);
    
    const sunrise = new Date(data.sys.sunrise * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const sunset = new Date(data.sys.sunset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const condition = data.weather[0].description;
    const conditionMain = data.weather[0].main.toLowerCase();
    const iconCode = data.weather[0].icon;

    contentArea.innerHTML = `
        <div class="weather-main">
            <div class="weather-temp-wrap">
                <img class="weather-icon-img" src="https://openweathermap.org/img/wn/${iconCode}@2x.png" alt="${condition}">
                <span class="weather-temp">${temp}°C</span>
            </div>
            <div class="weather-desc">
                <span class="weather-condition">${condition}</span>
                <span class="weather-location">${data.name}, ${data.sys.country}</span>
            </div>
        </div>

        <div class="weather-details">
            <div class="weather-detail-item">
                <div class="weather-detail-label">Feels Like</div>
                <div class="weather-detail-val">${feelsLike}°C</div>
            </div>
            <div class="weather-detail-item">
                <div class="weather-detail-label">Humidity</div>
                <div class="weather-detail-val">${humidity}%</div>
            </div>
            <div class="weather-detail-item">
                <div class="weather-detail-label">Wind</div>
                <div class="weather-detail-val">${wind} m/s</div>
            </div>
            <div class="weather-detail-item">
                <div class="weather-detail-label">Pressure</div>
                <div class="weather-detail-val">${pressure} hPa</div>
            </div>
            <div class="weather-detail-item">
                <div class="weather-detail-label">Visibility</div>
                <div class="weather-detail-val">${visibility} km</div>
            </div>
            <div class="weather-detail-item">
                <div class="weather-detail-label">Sun schedule</div>
                <div class="weather-detail-val" style="font-size: 0.75rem;">🌅 ${sunrise} | 🌇 ${sunset}</div>
            </div>
        </div>
    `;

    applyWeatherFx(conditionMain);
}

// Generate realistic simulated data
function loadMockWeather(city) {
    // Generate deterministic values based on city name length/characters
    const seed = city.length;
    const tempBase = 12 + (seed % 15);
    const mockData = {
        name: city.charAt(0).toUpperCase() + city.slice(1),
        sys: { country: 'Local' },
        main: {
            temp: tempBase,
            feels_like: tempBase - 2 + (seed % 4),
            humidity: 50 + (seed % 40),
            pressure: 1008 + (seed % 15)
        },
        wind: { speed: (2 + (seed % 8)).toFixed(1) },
        visibility: 10000,
        sys: {
            sunrise: Math.round(Date.now()/1000 - 18000),
            sunset: Math.round(Date.now()/1000 + 18000),
            country: 'Demo'
        },
        weather: [{
            description: seed % 3 === 0 ? 'clear sky' : seed % 3 === 1 ? 'scattered clouds' : 'light rain',
            main: seed % 3 === 0 ? 'clear' : seed % 3 === 1 ? 'clouds' : 'rain',
            icon: seed % 3 === 0 ? '01d' : seed % 3 === 1 ? '03d' : '09d'
        }]
    };

    renderWeather(mockData);
}

// Background effects manager
function clearWeatherFx() {
    const container = document.getElementById('weather-anim-container');
    if (container) container.innerHTML = '';
}

function applyWeatherFx(condition) {
    const container = document.getElementById('weather-anim-container');
    if (!container) return;

    if (condition.includes('rain') || condition.includes('drizzle')) {
        // Create Rain Drop elements
        for (let i = 0; i < 20; i++) {
            const drop = document.createElement('div');
            drop.style.position = 'absolute';
            drop.style.width = '2px';
            drop.style.height = '15px';
            drop.style.background = 'rgba(99, 102, 241, 0.4)';
            drop.style.left = `${Math.random() * 100}%`;
            drop.style.top = `${Math.random() * -50}px`;
            container.appendChild(drop);

            gsap.to(drop, {
                y: 350,
                duration: 1 + Math.random(),
                repeat: -1,
                ease: 'none',
                delay: Math.random()
            });
        }
    } else if (condition.includes('cloud')) {
        // Create Cloud shapes
        for (let i = 0; i < 3; i++) {
            const cloud = document.createElement('div');
            cloud.style.position = 'absolute';
            cloud.style.width = '80px';
            cloud.style.height = '30px';
            cloud.style.background = 'rgba(148, 163, 184, 0.2)';
            cloud.style.borderRadius = '20px';
            cloud.style.left = `${Math.random() * -100}px`;
            cloud.style.top = `${20 + Math.random() * 60}px`;
            container.appendChild(cloud);

            gsap.to(cloud, {
                x: 600,
                duration: 15 + Math.random() * 15,
                repeat: -1,
                ease: 'none',
                delay: Math.random() * 5
            });
        }
    } else {
        // Clear/sunny rotating sun rays glow
        const sunGlow = document.createElement('div');
        sunGlow.style.position = 'absolute';
        sunGlow.style.width = '120px';
        sunGlow.style.height = '120px';
        sunGlow.style.borderRadius = '50%';
        sunGlow.style.background = 'radial-gradient(circle, rgba(245, 158, 11, 0.15) 0%, transparent 70%)';
        sunGlow.style.right = '20px';
        sunGlow.style.top = '20px';
        container.appendChild(sunGlow);

        gsap.to(sunGlow, {
            scale: 1.2,
            duration: 3,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut'
        });
    }
}
