class AdarshHub {
    constructor() {
        this.posts = JSON.parse(localStorage.getItem('adarshhub_posts')) || [];
        this.likes = JSON.parse(localStorage.getItem('adarshhub_likes')) || {};
        this.init();
    }

    init() {
        this.renderCategories();
        this.renderPosts();
        this.updateStats();
        this.setupEventListeners();
        this.applyTheme();
        this.loadTheme();
    }

    setupEventListeners() {
        // Search
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.filterPosts(e.target.value);
        });

        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelector('.filter-btn.active').classList.remove('active');
                e.target.classList.add('active');
                this.filterPosts('', e.target.dataset.filter);
            });
        });

        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Category clicks
        document.getElementById('categoryGrid').addEventListener('click', (e) => {
            if (e.target.closest('.category-card')) {
                const category = e.target.closest('.category-card').dataset.category;
                document.querySelector(`[data-filter="${category}"]`).click();
                document.getElementById('searchInput').scrollIntoView({ behavior: 'smooth' });
            }
        });
    }

    renderCategories() {
        const categories = [
            { name: 'Tech', icon: 'fas fa-laptop-code', color: 'tech' },
            { name: 'Products', icon: 'fas fa-box', color: 'products' },
            { name: 'News', icon: 'fas fa-newspaper', color: 'news' },
            { name: 'Personal', icon: 'fas fa-heart', color: 'personal' }
        ];

        const categoryGrid = document.getElementById('categoryGrid');
        categoryGrid.innerHTML = categories.map(cat => `
            <div class="category-card" data-category="${cat.color}">
                <i class="${cat.icon} category-icon"></i>
                <h3>${cat.name}</h3>
            </div>
        `).join('');
    }

    renderPosts(filter = '', category = 'all') {
        const postsGrid = document.getElementById('postsGrid');
        
        let filteredPosts = this.posts.filter(post => {
            const matchesSearch = post.title.toLowerCase().includes(filter.toLowerCase()) ||
                                post.description.toLowerCase().includes(filter.toLowerCase());
            const matchesCategory = category === 'all' || post.category === category;
            return matchesSearch && matchesCategory;
        });

        postsGrid.innerHTML = filteredPosts.map((post, index) => {
            const postLikes = this.likes[post.id] || 0;
            const imageSrc = post.image ? post.image : 
                `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=200&fit=crop&random=${post.id}`;
            
            return `
                <article class="post-card">
                    <img src="${imageSrc}" alt="${post.title}" class="post-image" 
                         onerror="this.style.display='none'; this.nextElementSibling.style.display='block'">
                    <div style="display:none; background: linear-gradient(45deg, var(--primary), var(--secondary)); height: 200px; display: flex; align-items: center; justify-content: center; color: white; font-size: 1.2rem;">
                        📱 No Image
                    </div>
                    <div class="post-content">
                        <span class="post-category">${post.category.toUpperCase()}</span>
                        <h3 class="post-title">${post.title}</h3>
                        <p class="post-description">${post.description.substring(0, 150)}${post.description.length > 150 ? '...' : ''}</p>
                        <div class="post-actions">
                            <div class="post-meta">
                                <button class="like-btn ${postLikes > 0 ? 'liked' : ''}" data-id="${post.id}" title="Like">
                                    <i class="fas fa-heart"></i> <span>${postLikes}</span>
                                </button>
                                <span>${new Date(post.date).toLocaleDateString()}</span>
                            </div>
                            <button class="share-btn" onclick="hub.sharePost('${post.id}')">
                                <i class="fas fa-share"></i> Share
                            </button>
                        </div>
                    </div>
                </article>
            `;
        }).join('');

        // Add like event listeners
        document.querySelectorAll('.like-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.toggleLike(e.target.closest('.like-btn').dataset.id));
        });

        this.updateStats();
    }

    filterPosts(searchTerm = '', category = 'all') {
        this.renderPosts(searchTerm, category);
    }

    toggleLike(postId) {
        if (!this.likes[postId]) {
            this.likes[postId] = 0;
        }
        this.likes[postId]++;
        localStorage.setItem('adarshhub_likes', JSON.stringify(this.likes));
        this.renderPosts(document.getElementById('searchInput').value, 
                         document.querySelector('.filter-btn.active').dataset.filter);
    }

    sharePost(postId) {
        const post = this.posts.find(p => p.id === postId);
        if (post) {
            const url = `${window.location.origin}${window.location.pathname}#post-${postId}`;
            navigator.clipboard.writeText(url).then(() => {
                // Show toast
                this.showToast('Link copied to clipboard!');
            });
        }
    }

    showToast(message) {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed; top: 20px; right: 20px; background: var(--primary); 
            color: white; padding: 1rem 1.5rem; border-radius: 10px; 
            z-index: 10000; transform: translateX(400px); transition: all 0.3s ease;
            box-shadow: var(--shadow-lg);
        `;
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => toast.style.transform = 'translateX(0)', 100);
        setTimeout(() => {
            toast.style.transform = 'translateX(400px)';
            setTimeout(() => document.body.removeChild(toast), 300);
        }, 3000);
    }

    updateStats() {
        document.getElementById('totalPosts').textContent = this.posts.length;
        document.getElementById('totalLikes').textContent = 
            Object.values(this.likes).reduce((a, b) => a + b, 0);
        document.getElementById('postsCount').textContent = this.posts.length;
    }

    toggleTheme() {
        const isDark = document.body.getAttribute('data-theme') === 'dark';
        document.body.setAttribute('data-theme', isDark ? 'light' : 'dark');
        localStorage.setItem('theme', isDark ? 'light' : 'dark');
        
        // Update icon
        const toggle = document.getElementById('themeToggle');
        toggle.innerHTML = isDark ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>';
    }

    applyTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.body.setAttribute('data-theme', savedTheme);
        const toggle = document.getElementById('themeToggle');
        toggle.innerHTML = savedTheme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        if (savedTheme === 'dark') {
            this.toggleTheme();
        }
    }
}

// Initialize app
const hub = new AdarshHub();