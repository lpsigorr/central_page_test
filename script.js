// API Base URL
const API_BASE = 'https://dummyjson.com';

// State
let allData = {
    users: [],
    products: [],
    posts: [],
    todos: []
};

let currentFilter = 'all';

// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchButton = document.getElementById('searchButton');
const resultsSection = document.getElementById('resultsSection');
const resultsContainer = document.getElementById('resultsContainer');
const resultsTitle = document.getElementById('resultsTitle');
const resultsCount = document.getElementById('resultsCount');
const loadingIndicator = document.getElementById('loadingIndicator');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initializePortal();
    setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
    // Search functionality
    searchButton.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') performSearch();
    });

    // Real-time search (optional)
    searchInput.addEventListener('input', debounce(() => {
        if (searchInput.value.length >= 2) {
            performSearch();
        } else if (searchInput.value.length === 0) {
            resultsSection.classList.remove('active');
        }
    }, 500));

    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.dataset.type;
            performSearch();
        });
    });

    // Quick link clicks
    document.querySelectorAll('.quick-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = e.currentTarget.dataset.section;
            loadSection(section);
        });
    });
}

// Initialize Portal - Load counts
async function initializePortal() {
    try {
        showLoading();

        // Fetch all data
        const [usersRes, productsRes, postsRes, todosRes] = await Promise.all([
            fetch(`${API_BASE}/users`),
            fetch(`${API_BASE}/products`),
            fetch(`${API_BASE}/posts`),
            fetch(`${API_BASE}/todos`)
        ]);

        allData.users = await usersRes.json();
        allData.products = await productsRes.json();
        allData.posts = await postsRes.json();
        allData.todos = await todosRes.json();

        // Update counts
        document.getElementById('usersCount').textContent = `${allData.users.total || allData.users.users?.length || 0} employees`;
        document.getElementById('productsCount').textContent = `${allData.products.total || allData.products.products?.length || 0} items`;
        document.getElementById('postsCount').textContent = `${allData.posts.total || allData.posts.posts?.length || 0} posts`;
        document.getElementById('todosCount').textContent = `${allData.todos.total || allData.todos.todos?.length || 0} tasks`;

        hideLoading();
    } catch (error) {
        console.error('Error initializing portal:', error);
        hideLoading();
        showError('Failed to load data. Please try again.');
    }
}

// Load Section
function loadSection(section) {
    const data = allData[section];
    const items = data[section] || data.users || [];
    
    resultsTitle.textContent = getSectionTitle(section);
    displayResults(items, section);
}

// Perform Search
async function performSearch() {
    const query = searchInput.value.trim();
    
    if (!query) {
        resultsSection.classList.remove('active');
        return;
    }

    showLoading();

    try {
        let results = [];

        if (currentFilter === 'all') {
            // Search across all types
            const [usersRes, productsRes] = await Promise.all([
                fetch(`${API_BASE}/users/search?q=${encodeURIComponent(query)}`),
                fetch(`${API_BASE}/products/search?q=${encodeURIComponent(query)}`)
            ]);

            const usersData = await usersRes.json();
            const productsData = await productsRes.json();

            results = [
                ...(usersData.users || []).map(u => ({ ...u, type: 'user' })),
                ...(productsData.products || []).map(p => ({ ...p, type: 'product' }))
            ];
        } else {
            // Search specific type
            const endpoint = currentFilter === 'users' ? 'users' : currentFilter === 'products' ? 'products' : null;
            
            if (endpoint) {
                const res = await fetch(`${API_BASE}/${endpoint}/search?q=${encodeURIComponent(query)}`);
                const data = await res.json();
                results = (data[endpoint] || []).map(item => ({ ...item, type: currentFilter.slice(0, -1) }));
            } else {
                // For posts/todos, filter locally
                const items = allData[currentFilter][currentFilter] || [];
                results = items.filter(item => 
                    JSON.stringify(item).toLowerCase().includes(query.toLowerCase())
                ).map(item => ({ ...item, type: currentFilter.slice(0, -1) }));
            }
        }

        resultsTitle.textContent = `Search Results for "${query}"`;
        resultsCount.textContent = `${results.length} ${results.length === 1 ? 'result' : 'results'} found`;
        
        displayResults(results);
        hideLoading();

    } catch (error) {
        console.error('Search error:', error);
        hideLoading();
        showError('Search failed. Please try again.');
    }
}

// Display Results
function displayResults(items, type = null) {
    resultsSection.classList.add('active');
    resultsContainer.innerHTML = '';

    if (!items || items.length === 0) {
        resultsContainer.innerHTML = `
            <div class="no-results">
                <div class="no-results-icon">🔍</div>
                <h3>No results found</h3>
                <p>Try different keywords or filters</p>
            </div>
        `;
        return;
    }

    items.forEach(item => {
        const card = createResultCard(item, type);
        resultsContainer.appendChild(card);
    });
}

// Create Result Card
function createResultCard(item, forceType = null) {
    const itemType = forceType || item.type || 'unknown';
    const card = document.createElement('div');
    card.className = 'result-card';

    let cardHTML = '';

    switch (itemType) {
        case 'user':
        case 'users':
            cardHTML = `
                <div class="result-card-header">
                    <div>
                        <div class="result-card-title">${item.firstName} ${item.lastName}</div>
                        <div class="result-card-subtitle">${item.company?.title || 'Employee'}</div>
                    </div>
                    <div class="result-card-badge">👤 Employee</div>
                </div>
                <div class="result-card-content">
                    <div class="result-card-info">📧 ${item.email}</div>
                    <div class="result-card-info">📞 ${item.phone}</div>
                    <div class="result-card-info">🏢 ${item.company?.department || 'N/A'}</div>
                </div>
                <div class="result-card-actions">
                    <button class="action-btn primary" onclick="viewDetails('user', ${item.id})">View Profile</button>
                    <button class="action-btn" onclick="sendEmail('${item.email}')">Send Email</button>
                </div>
            `;
            break;

        case 'product':
        case 'products':
            cardHTML = `
                <div class="result-card-header">
                    <div>
                        <div class="result-card-title">${item.title}</div>
                        <div class="result-card-subtitle">${item.category || 'Equipment'}</div>
                    </div>
                    <div class="result-card-badge">🚚 Equipment</div>
                </div>
                <div class="result-card-content">
                    <div class="result-card-info">💰 $${item.price}</div>
                    <div class="result-card-info">📦 Stock: ${item.stock || 'N/A'}</div>
                    <div class="result-card-info">⭐ Rating: ${item.rating || 'N/A'}</div>
                </div>
                <div class="result-card-actions">
                    <button class="action-btn primary" onclick="viewDetails('product', ${item.id})">View Details</button>
                    <button class="action-btn" onclick="downloadInfo(${item.id})">Download Info</button>
                </div>
            `;
            break;

        case 'post':
        case 'posts':
            cardHTML = `
                <div class="result-card-header">
                    <div>
                        <div class="result-card-title">${item.title}</div>
                        <div class="result-card-subtitle">User ID: ${item.userId}</div>
                    </div>
                    <div class="result-card-badge">📢 Post</div>
                </div>
                <div class="result-card-content">
                    <p style="color: #4a5568; font-size: 14px; line-height: 1.5;">
                        ${item.body?.substring(0, 100)}${item.body?.length > 100 ? '...' : ''}
                    </p>
                </div>
                <div class="result-card-actions">
                    <button class="action-btn primary" onclick="viewDetails('post', ${item.id})">Read Full</button>
                    <button class="action-btn" onclick="sharePost(${item.id})">Share</button>
                </div>
            `;
            break;

        case 'todo':
        case 'todos':
            const statusIcon = item.completed ? '✅' : '⏳';
            const statusText = item.completed ? 'Completed' : 'Pending';
            cardHTML = `
                <div class="result-card-header">
                    <div>
                        <div class="result-card-title">${item.todo}</div>
                        <div class="result-card-subtitle">User ID: ${item.userId}</div>
                    </div>
                    <div class="result-card-badge">${statusIcon} ${statusText}</div>
                </div>
                <div class="result-card-actions">
                    <button class="action-btn primary" onclick="viewDetails('todo', ${item.id})">View Task</button>
                    ${!item.completed ? '<button class="action-btn" onclick="markComplete(' + item.id + ')">Mark Complete</button>' : ''}
                </div>
            `;
            break;

        default:
            cardHTML = `
                <div class="result-card-header">
                    <div class="result-card-title">Unknown Item</div>
                </div>
            `;
    }

    card.innerHTML = cardHTML;
    return card;
}

// Helper Functions
function getSectionTitle(section) {
    const titles = {
        users: 'Employee Directory',
        products: 'Fleet & Equipment',
        posts: 'Announcements',
        todos: 'Tasks'
    };
    return titles[section] || 'Results';
}

function showLoading() {
    loadingIndicator.classList.add('active');
}

function hideLoading() {
    loadingIndicator.classList.remove('active');
}

function showError(message) {
    resultsSection.classList.add('active');
    resultsContainer.innerHTML = `
        <div class="no-results">
            <div class="no-results-icon">⚠️</div>
            <h3>Error</h3>
            <p>${message}</p>
        </div>
    `;
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Action Functions (Placeholders - you'll implement these with real logic)
function viewDetails(type, id) {
    alert(`Viewing ${type} with ID: ${id}\n\nIn the real system, this would:\n- Open a detailed view\n- Load full information\n- Show related documents`);
}

function sendEmail(email) {
    alert(`Send email to: ${email}\n\nIn the real system, this would:\n- Open email client\n- Pre-fill recipient\n- Or use internal messaging`);
}

function downloadInfo(id) {
    alert(`Download info for item: ${id}\n\nIn the real system, this would:\n- Generate PDF/document\n- Download to local system\n- Log download activity`);
}

function sharePost(id) {
    alert(`Share post: ${id}\n\nIn the real system, this would:\n- Copy link to clipboard\n- Share via email/slack\n- Show sharing options`);
}

function markComplete(id) {
    alert(`Mark task ${id} as complete\n\nIn the real system, this would:\n- Update database\n- Send notification\n- Refresh view`);
}