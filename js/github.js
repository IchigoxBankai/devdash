/*
================================================================
GITHUB PROFILE ANALYTICS MODULE
================================================================
*/

window.initGithub = function() {
    const fetchBtn = document.getElementById('github-fetch-btn');
    const refreshBtn = document.getElementById('github-refresh-btn');
    const usernameInput = document.getElementById('github-username-input');

    if (!fetchBtn) return;

    // Load initial profile on start
    fetchGithubProfile(usernameInput.value.trim());

    fetchBtn.addEventListener('click', () => {
        const username = usernameInput.value.trim();
        if (username) {
            fetchGithubProfile(username);
        } else {
            showToast('Please enter a valid GitHub username', 'error');
        }
    });

    refreshBtn.addEventListener('click', () => {
        const username = usernameInput.value.trim();
        if (username) {
            fetchGithubProfile(username);
        }
    });
}

// Fetch Profile and repos from GitHub API
async function fetchGithubProfile(username) {
    const contentArea = document.getElementById('github-widget-content');
    if (!contentArea) return;

    // Set Loading Skeletons
    contentArea.innerHTML = `
        <div class="github-profile">
            <div class="skeleton skeleton-circle"></div>
            <div style="flex-grow: 1;">
                <div class="skeleton skeleton-text" style="width: 40%;"></div>
                <div class="skeleton skeleton-text" style="width: 70%;"></div>
            </div>
        </div>
        <div class="github-stats-grid">
            <div class="github-stat-item"><div class="skeleton skeleton-text" style="width: 50%;"></div></div>
            <div class="github-stat-item"><div class="skeleton skeleton-text" style="width: 50%;"></div></div>
            <div class="github-stat-item"><div class="skeleton skeleton-text" style="width: 50%;"></div></div>
            <div class="github-stat-item"><div class="skeleton skeleton-text" style="width: 50%;"></div></div>
        </div>
        <div class="skeleton skeleton-text" style="height: 60px;"></div>
    `;

    try {
        const profileResponse = await fetch(`https://api.github.com/users/${username}`);
        
        if (!profileResponse.ok) {
            if (profileResponse.status === 404) {
                throw new Error('User not found');
            } else if (profileResponse.status === 403) {
                throw new Error('GitHub API rate limit exceeded. Displaying demo profile.');
            }
            throw new Error('Could not retrieve data');
        }

        const profile = await profileResponse.json();
        
        // Fetch Repositories
        const reposResponse = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=10`);
        const repos = reposResponse.ok ? await reposResponse.json() : [];

        renderGithubProfile(profile, repos);
        showToast(`Loaded profile for ${username}`, 'success');

    } catch (error) {
        showToast(error.message, 'error');
        if (error.message.includes('rate limit') || error.message.includes('demo')) {
            // Load beautiful mock fallback profile so the UI isn't broken
            loadMockProfile(username);
        } else {
            contentArea.innerHTML = `
                <div style="text-align: center; padding: 20px; color: var(--text-muted);">
                    <i class="fa-solid fa-triangle-exclamation" style="font-size: 2rem; color: #ef4444; margin-bottom: 12px;"></i>
                    <p>${error.message}</p>
                </div>
            `;
        }
    }
}

// Render dynamic profile structure
function renderGithubProfile(user, repos) {
    const contentArea = document.getElementById('github-widget-content');
    if (!contentArea) return;

    // Parse languages & stats
    const totalRepos = user.public_repos;
    const followers = user.followers;
    const following = user.following;
    
    // Sort top repositories based on stargazers_count
    const topRepo = repos.length > 0 ? [...repos].sort((a, b) => b.stargazers_count - a.stargazers_count)[0] : null;
    const latestRepo = repos.length > 0 ? repos[0] : null;

    // Detect language distribution
    const languages = {};
    let totalStars = 0;
    repos.forEach(repo => {
        totalStars += repo.stargazers_count;
        if (repo.language) {
            languages[repo.language] = (languages[repo.language] || 0) + 1;
        }
    });

    const topLanguages = Object.keys(languages)
        .sort((a, b) => languages[b] - languages[a])
        .slice(0, 3)
        .join(', ') || 'HTML/CSS/JS';

    const createdDate = new Date(user.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    contentArea.innerHTML = `
        <div class="github-profile">
            <img class="github-avatar" src="${user.avatar_url}" alt="${user.name || user.login}">
            <div class="github-profile-info">
                <span class="github-name">${user.name || user.login}</span>
                <p class="github-bio">${user.bio || 'This developer has no bio yet.'}</p>
            </div>
        </div>
        
        <div class="github-stats-grid">
            <div class="github-stat-item">
                <span class="github-stat-num">${totalRepos}</span>
                <span class="github-stat-label">Repos</span>
            </div>
            <div class="github-stat-item">
                <span class="github-stat-num">${followers}</span>
                <span class="github-stat-label">Followers</span>
            </div>
            <div class="github-stat-item">
                <span class="github-stat-num">${following}</span>
                <span class="github-stat-label">Following</span>
            </div>
            <div class="github-stat-item">
                <span class="github-stat-num">${totalStars}</span>
                <span class="github-stat-label">Stars</span>
            </div>
        </div>

        <div class="github-extra-info">
            <span><i class="fa-solid fa-code"></i> Languages: ${topLanguages}</span>
            <span><i class="fa-solid fa-calendar"></i> Member since: ${createdDate}</span>
        </div>

        <div class="github-repos">
            ${topRepo ? `
                <span class="github-repo-title">Top Repository</span>
                <a class="github-repo-card" href="${topRepo.html_url}" target="_blank" rel="noopener noreferrer">
                    <div class="repo-header">
                        <span class="repo-name">${topRepo.name}</span>
                        <span class="badge"><i class="fa-regular fa-star"></i> ${topRepo.stargazers_count}</span>
                    </div>
                    <p class="repo-desc">${topRepo.description || 'No repository description available.'}</p>
                    <div class="repo-meta">
                        <span><span class="repo-lang-dot" style="background-color: ${getLangColor(topRepo.language)}"></span>${topRepo.language || 'Code'}</span>
                    </div>
                </a>
            ` : ''}

            ${latestRepo && (!topRepo || latestRepo.id !== topRepo.id) ? `
                <span class="github-repo-title">Latest Repository</span>
                <a class="github-repo-card" href="${latestRepo.html_url}" target="_blank" rel="noopener noreferrer">
                    <div class="repo-header">
                        <span class="repo-name">${latestRepo.name}</span>
                        <span class="badge"><i class="fa-solid fa-clock"></i> Updated</span>
                    </div>
                    <p class="repo-desc">${latestRepo.description || 'No repository description available.'}</p>
                    <div class="repo-meta">
                        <span><span class="repo-lang-dot" style="background-color: ${getLangColor(latestRepo.language)}"></span>${latestRepo.language || 'Code'}</span>
                    </div>
                </a>
            ` : ''}
        </div>

        <a class="btn-primary" href="${user.html_url}" target="_blank" rel="noopener noreferrer" style="justify-content: center; width: 100%; text-decoration: none;">
            <i class="fa-brands fa-github"></i> Open Profile
        </a>
    `;

    // Apply quick hover slide-up
    gsap.from('#github-widget-content > *', {
        opacity: 0,
        y: 10,
        stagger: 0.05,
        duration: 0.5,
        ease: 'power2.out'
    });
}

// Fallback load mock profile data
function loadMockProfile(username) {
    const mockUser = {
        login: username,
        name: `${username.charAt(0).toUpperCase() + username.slice(1)} (Demo)`,
        avatar_url: `https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&h=150&q=80`,
        bio: 'Premium SaaS Developer, UI/UX Designer, Open Source Contributor. Mocked due to GitHub rate limits.',
        public_repos: 42,
        followers: 1250,
        following: 180,
        created_at: '2018-05-15T00:00:00Z',
        html_url: `https://github.com/${username}`
    };

    const mockRepos = [
        {
            id: 1,
            name: 'premium-saas-dashboard',
            stargazers_count: 850,
            description: 'Highly interactive modern Glassmorphic dashboard template designed using vanilla web technologies.',
            language: 'JavaScript',
            html_url: '#'
        },
        {
            id: 2,
            name: 'custom-compiler-wasm',
            stargazers_count: 24,
            description: 'Small compiler built with Rust compiling directly to WebAssembly target.',
            language: 'Rust',
            html_url: '#'
        }
    ];

    renderGithubProfile(mockUser, mockRepos);
}

// GitHub Language colors lookup
function getLangColor(lang) {
    const colors = {
        'JavaScript': '#f1e05a',
        'TypeScript': '#3178c6',
        'HTML': '#e34c26',
        'CSS': '#563d7c',
        'Python': '#3572A5',
        'Rust': '#dea584',
        'Go': '#00ADD8',
        'Ruby': '#701516',
        'Java': '#b07219'
    };
    return colors[lang] || '#8b949e';
}
