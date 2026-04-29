const ADMIN_PASSWORD = 'adarsh123'; // Change this password!

class AdminHub {
    constructor() {
        this.posts = JSON.parse(localStorage.getItem('adarshhub_posts')) || [];
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.getElementById('postForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createPost();
        });

        // Theme sync
        const theme = localStorage.getItem('theme') || 'light';
        document.body.setAttribute('data-theme', theme);
    }

    async createPost() {
        const title = document.getElementById('postTitle').value;
        const description = document.getElementById('postDescription').value;
        const category = document.getElementById('postCategory').value;
        const imageFile = document.getElementById('postImage').files[0];

        const post = {
            id: Date.now().toString(),
            title,
            description,
            category,
            date: new Date().toISOString(),
            image: null
        };

        // Handle image upload
        if (imageFile) {
            if (imageFile.size > 5 * 1024 * 1024) {
                alert('Image size must be less than 5MB!');
                return;
            }

            const reader = new FileReader();
            reader.onload = (e) => {
                post.image = e.target.result;
                this.savePost(post);
            };
            reader.readAsDataURL(imageFile);
        } else {
            this.savePost(post);
        }
    }

    savePost(post) {
        this.posts.unshift(post);
        localStorage.setItem('adarshhub_posts', JSON.stringify(this.posts));
        this.renderAdminPosts();
        this.showNotification('Post created successfully! ✅');
        document.getElementById('postForm').reset();
    }

    renderAdminPosts() {
        const container = document.getElementById('adminPostsList');
        container.innerHTML = this.posts.map(post => `
            <div class="admin-post-item">
                <div>
                    <h4>${post.title}</h4>
                    <p>${post.description.substring(0, 100)}...</p>
                    <small>${post.category.toUpperCase()} • ${new Date(post.date).toLocaleDateString()}</small>
                </div>
                <div class="admin-post-actions">
                    <button class="btn-edit" onclick="adminHub.editPost('${post.id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn-delete" onclick="adminHub.deletePost('${post.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `).join('');
        
        document.getElementById('postsCount').textContent = this.posts.length;
    }

    editPost(postId) {
        const postIndex = this.posts.findIndex(p => p.id === postId);
        if (postIndex === -1) return;

        const post = this.posts[postIndex];
        document.getElementById('postTitle').value = post.title;
        document.getElementById('postDescription').value = post.description;
        document.getElementById('postCategory').value = post.category;

        // Remove old post and let user create new one
        this.posts.splice(postIndex, 1);
        localStorage.setItem('adarshhub_posts', JSON.stringify(this.posts));
        this.renderAdminPosts();
        this.showNotification('Edit mode: Update the form and publish again! ✏️');
    }

    deletePost(postId) {
        if (confirm('Are you sure you want to delete this post?')) {
            this.posts = this.posts.filter(p => p.id !== postId);
            localStorage.setItem('adarshhub_posts', JSON.stringify(this.posts));
            this.renderAdminPosts();
            this.showNotification('Post deleted! 🗑️');
        }
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed; top: 20px; left: 50%; transform: translateX(-50%);
            background: var(--secondary); color: white; padding: 1rem 2rem;
            border-radius: 10px; z-index: 10000; box-shadow: var(--shadow-lg);
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Admin functions
function loginAdmin() {
    const password = document.getElementById('adminPassword').value;
    const error = document.getElementById('loginError');
    
    if (password === ADMIN_PASSWORD) {
        document.getElementById('loginModal').style.display = 'none';
        document.getElementById('adminDashboard').style.display = 'block';
        adminHub = new AdminHub();
        adminHub.renderAdminPosts();
    } else {
        error.textContent = '❌ Incorrect password!';
    }
}

function logoutAdmin() {
    document.getElementById('adminDashboard').style.display = 'none';
    document.getElementById('loginModal').style.display = 'flex';
    document.getElementById('adminPassword').value = '';
    document.getElementById('loginError').textContent = '';
}

// Enter key support
document.getElementById('adminPassword').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        loginAdmin();
    }
});

// Initialize on load
let adminHub;