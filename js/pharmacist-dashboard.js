// Pharmacist Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function() {
    console.log('Pharmacist dashboard initializing...');
    
    // Initialize notification and payment systems first
    initializeSystemIntegrations();
    
    // Initialize all functionality
    initializeNavigation();
    initializeMobileMenu();
    initializeUserProfile();
    initializeNotifications();
    initializeQuickActions();
    initializeMedicineManagement();
    initializeSearch();
    initializeFilters();
    loadUserData();
    loadMedicinesData();
    updateDashboardStats();
    
    console.log('Pharmacist dashboard initialized successfully');
});

// Initialize notification and payment system integrations
function initializeSystemIntegrations() {
    // Initialize notification system for pharmacist
    if (typeof notificationSystem !== 'undefined') {
        const userId = localStorage.getItem('currentUserId') || 'pharmacy_001';
        notificationSystem.init(userId, 'pharmacist');
        console.log('Notification system initialized for pharmacist');
    }
    
    // Initialize payment system
    if (typeof paymentSystem !== 'undefined') {
        paymentSystem.init();
        console.log('Payment system initialized');
    }
    
    // Initialize pharmacist order management system
    if (typeof pharmacistOrders !== 'undefined') {
        // Get current user info
        const currentUser = {
            id: localStorage.getItem('currentUserId') || 'pharmacy_001',
            name: localStorage.getItem('userName') || 'Pharmacist User',
            pharmacyId: localStorage.getItem('pharmacyId') || 'pharmacy_001'
        };
        
        pharmacistOrders.init(currentUser);
        console.log('Pharmacist order management system initialized');
    }
}

// Navigation functionality (same as doctor/patient dashboards)
function initializeNavigation() {
    // Desktop navigation
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.section');
    
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetSection = item.getAttribute('data-section');
            switchSection(targetSection);
            
            // Update active nav item
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
        });
    });
    
    // Mobile navigation
    const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
    mobileNavItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetSection = item.getAttribute('data-section');
            switchSection(targetSection);
            
            // Update active nav item
            mobileNavItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            // Close mobile sidebar
            closeMobileSidebar();
        });
    });
    
    // View all buttons
    const viewAllBtns = document.querySelectorAll('.view-all-btn');
    viewAllBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetSection = btn.getAttribute('data-section');
            if (targetSection) {
                switchSection(targetSection);
                
                // Update active nav states
                navItems.forEach(nav => nav.classList.remove('active'));
                mobileNavItems.forEach(nav => nav.classList.remove('active'));
                
                const targetNav = document.querySelector(`[data-section="${targetSection}"]`);
                if (targetNav) {
                    targetNav.classList.add('active');
                }
            }
        });
    });
}

// Switch between sections
function switchSection(sectionId) {
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        
        // Refresh inventory table if switching to inventory section
        if (sectionId === 'inventory') {
            renderMedicinesTable();
        }
    }
}

// Mobile menu functionality
function initializeMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileSidebar = document.getElementById('mobile-sidebar');
    
    if (mobileMenuBtn && mobileSidebar) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileSidebar.classList.toggle('show');
            document.body.style.overflow = mobileSidebar.classList.contains('show') ? 'hidden' : 'auto';
        });
        
        // Close sidebar when clicking outside
        document.addEventListener('click', (e) => {
            if (!mobileSidebar.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                closeMobileSidebar();
            }
        });
        
        // Close sidebar on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && mobileSidebar.classList.contains('show')) {
                closeMobileSidebar();
            }
        });
    }
}

function closeMobileSidebar() {
    const mobileSidebar = document.getElementById('mobile-sidebar');
    if (mobileSidebar) {
        mobileSidebar.classList.remove('show');
        document.body.style.overflow = 'auto';
    }
}

// User profile functionality
function initializeUserProfile() {
    const logoutBtns = document.querySelectorAll('.logout-btn');
    logoutBtns.forEach(btn => {
        btn.addEventListener('click', handleLogout);
    });
}

function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear any stored user data
        localStorage.removeItem('user');
        localStorage.removeItem('userRole');
        localStorage.removeItem('medicinesData');
        
        // Show loading state
        showNotification('Logging out...', 'info');
        
        // Simulate logout delay
        setTimeout(() => {
            // Redirect to home page
            window.location.href = 'index.html';
        }, 1000);
    }
}

// Load user data
function loadUserData() {
    // Simulate loading user data for pharmacist
    const userName = localStorage.getItem('userName') || 'Pharmacist User';
    const userNameElements = document.querySelectorAll('.user-name, #user-name, #mobile-user-name');
    
    userNameElements.forEach(element => {
        if (!element.hasAttribute('data-translate')) {
            element.textContent = userName;
        }
    });
    
    // Update user avatar
    const userAvatars = document.querySelectorAll('.user-avatar');
    userAvatars.forEach(avatar => {
        avatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=2196F3&color=fff`;
    });
}

// Notifications functionality
function initializeNotifications() {
    const notificationBtns = document.querySelectorAll('.notification-btn');
    notificationBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            showNotification('Notifications feature coming soon!', 'info');
        });
    });
}

// Medicine Storage System
let medicinesData = [];

// Load medicines data from Firestore database
async function loadMedicinesData() {
    try {
        const response = await fetch('/api/medicines');
        const result = await response.json();
        
        if (result.success) {
            medicinesData = result.data;
            console.log(`Loaded ${result.count} medicines from database`);
        } else {
            console.error('Failed to load medicines:', result.message);
            // Initialize with sample data as fallback
            medicinesData = [];
            showNotification('Failed to load medicines from database', 'error');
        }
    } catch (error) {
        console.error('Error loading medicines:', error);
        // Fallback to localStorage or empty array
        const storedData = localStorage.getItem('medicinesData');
        if (storedData) {
            medicinesData = JSON.parse(storedData);
            showNotification('Loaded medicines from local storage (offline mode)', 'warning');
        } else {
            medicinesData = [];
            showNotification('Unable to load medicines. Please check your connection.', 'error');
        }
    }
    
    renderMedicinesTable();
    updateDashboardCards();
}

// Save medicines data to localStorage
function saveMedicinesData() {
    localStorage.setItem('medicinesData', JSON.stringify(medicinesData));
}

// Quick actions functionality (pharmacist-specific)
function initializeQuickActions() {
    const actionBtns = document.querySelectorAll('.action-btn');
    
    actionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.getAttribute('data-action');
            handleQuickAction(action);
        });
    });
}

function handleQuickAction(action) {
    switch (action) {
        case 'add-medicine':
            openMedicineModal();
            break;
        case 'update-stock':
            showNotification('Select a medicine from inventory to update stock', 'info');
            switchSection('inventory');
            break;
        case 'generate-report':
            generateInventoryReport();
            break;
        case 'check-expiry':
            checkExpiringMedicines();
            break;
        default:
            showNotification('Feature coming soon!', 'info');
    }
}

// Medicine Management
function initializeMedicineManagement() {
    // Add medicine button
    const addMedicineBtns = document.querySelectorAll('[data-action="add-medicine"]');
    addMedicineBtns.forEach(btn => {
        btn.addEventListener('click', openMedicineModal);
    });
    
    // Medicine modal
    const medicineModal = document.getElementById('medicine-modal');
    const closeMedicineModal = document.getElementById('close-medicine-modal');
    const medicineForm = document.getElementById('medicine-form');
    const cancelBtns = document.querySelectorAll('.cancel-btn');
    
    if (closeMedicineModal) {
        closeMedicineModal.addEventListener('click', closeMedicineModalFunc);
    }
    
    cancelBtns.forEach(btn => {
        btn.addEventListener('click', closeMedicineModalFunc);
    });
    
    if (medicineModal) {
        medicineModal.addEventListener('click', (e) => {
            if (e.target === medicineModal) {
                closeMedicineModalFunc();
            }
        });
    }
    
    if (medicineForm) {
        medicineForm.addEventListener('submit', handleMedicineSubmit);
    }
}

let editingMedicineId = null;

function openMedicineModal(medicineId = null) {
    const modal = document.getElementById('medicine-modal');
    const modalTitle = document.getElementById('modal-title');
    const form = document.getElementById('medicine-form');
    
    editingMedicineId = medicineId;
    
    if (medicineId) {
        // Edit mode
        const medicine = medicinesData.find(m => m.id === medicineId);
        if (medicine) {
            modalTitle.textContent = 'Edit Medicine';
            document.getElementById('save-medicine-btn').textContent = 'Update Medicine';
            
            // Populate form with existing data
            document.getElementById('medicine-name').value = medicine.name;
            document.getElementById('medicine-category').value = medicine.category;
            document.getElementById('medicine-quantity').value = medicine.quantity;
            document.getElementById('medicine-price').value = medicine.price;
            document.getElementById('medicine-expiry').value = medicine.expiryDate;
            document.getElementById('medicine-supplier').value = medicine.supplier || '';
            document.getElementById('medicine-description').value = medicine.description || '';
        }
    } else {
        // Add mode
        modalTitle.textContent = 'Add New Medicine';
        document.getElementById('save-medicine-btn').textContent = 'Save Medicine';
        form.reset();
        
        // Set minimum date to today
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('medicine-expiry').min = today;
    }
    
    modal.classList.add('show');
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeMedicineModalFunc() {
    const modal = document.getElementById('medicine-modal');
    modal.classList.remove('show');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
    editingMedicineId = null;
}

async function handleMedicineSubmit(e) {
    e.preventDefault();
    
    const medicineData = {
        name: document.getElementById('medicine-name').value,
        category: document.getElementById('medicine-category').value,
        quantity: parseInt(document.getElementById('medicine-quantity').value),
        price: parseFloat(document.getElementById('medicine-price').value),
        expiryDate: document.getElementById('medicine-expiry').value,
        supplier: document.getElementById('medicine-supplier').value,
        description: document.getElementById('medicine-description').value
    };
    
    // Validate required fields
    if (!medicineData.name || !medicineData.category || !medicineData.quantity || 
        !medicineData.price || !medicineData.expiryDate) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    try {
        let response;
        
        if (editingMedicineId) {
            // Update existing medicine
            response = await fetch(`/api/medicines/${editingMedicineId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(medicineData)
            });
        } else {
            // Add new medicine
            response = await fetch('/api/medicines', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(medicineData)
            });
        }
        
        const result = await response.json();
        
        if (result.success) {
            showNotification(result.message, 'success');
            await loadMedicinesData(); // Reload data from database
            updateDashboardStats();
            updateDashboardCards();
            closeMedicineModalFunc();
        } else {
            showNotification(result.message || 'Operation failed', 'error');
        }
        
    } catch (error) {
        console.error('Error saving medicine:', error);
        showNotification('Failed to save medicine. Please try again.', 'error');
        
        // Fallback to localStorage for offline mode
        if (editingMedicineId) {
            const index = medicinesData.findIndex(m => m.id === editingMedicineId);
            if (index !== -1) {
                medicinesData[index] = { ...medicinesData[index], ...medicineData };
            }
        } else {
            const newMedicine = { ...medicineData, id: Date.now() };
            medicinesData.push(newMedicine);
        }
        saveMedicinesData();
        renderMedicinesTable();
        updateDashboardStats();
        updateDashboardCards();
        closeMedicineModalFunc();
        showNotification('Medicine saved locally (offline mode)', 'info');
    }
}

// Render medicines table
function renderMedicinesTable() {
    const tbody = document.getElementById('medicines-tbody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (medicinesData.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 2rem;">
                    <i class="fas fa-pills" style="font-size: 2rem; opacity: 0.5; margin-bottom: 1rem; display: block;"></i>
                    No medicines in inventory. Add some medicines to get started.
                </td>
            </tr>
        `;
        return;
    }
    
    medicinesData.forEach(medicine => {
        const expiryDate = new Date(medicine.expiryDate);
        const today = new Date();
        const daysUntilExpiry = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
        
        let stockStatus = 'In Stock';
        let stockClass = 'success';
        if (medicine.quantity === 0) {
            stockStatus = 'Out of Stock';
            stockClass = 'error';
        } else if (medicine.quantity < 20) {
            stockStatus = 'Low Stock';
            stockClass = 'warning';
        }
        
        let expiryStatus = 'Good';
        let expiryClass = 'success';
        if (daysUntilExpiry < 0) {
            expiryStatus = 'Expired';
            expiryClass = 'error';
        } else if (daysUntilExpiry < 30) {
            expiryStatus = 'Expiring Soon';
            expiryClass = 'warning';
        }
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <div style="font-weight: 500;">${medicine.name}</div>
                <div style="font-size: 0.8rem; color: var(--text-light);">${medicine.description || 'No description'}</div>
            </td>
            <td>
                <span class="category-badge ${medicine.category}">${formatCategory(medicine.category)}</span>
            </td>
            <td>
                <span class="quantity-badge ${stockClass}">${medicine.quantity}</span>
            </td>
            <td>₹${medicine.price.toFixed(2)}</td>
            <td>
                <div>${formatDate(medicine.expiryDate)}</div>
                <div style="font-size: 0.8rem; color: var(--text-light);">${daysUntilExpiry >= 0 ? daysUntilExpiry + ' days' : 'Expired'}</div>
            </td>
            <td>
                <span class="status-badge ${expiryClass}">${expiryStatus}</span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn-outline btn-sm" onclick="openMedicineModal(${medicine.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-outline btn-sm" onclick="deleteMedicine(${medicine.id})" title="Delete" style="color: var(--error-color); border-color: var(--error-color);">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Delete medicine
async function deleteMedicine(medicineId) {
    const medicine = medicinesData.find(m => m.id === medicineId);
    if (!medicine) return;
    
    if (confirm(`Are you sure you want to delete "${medicine.name}"? This action cannot be undone.`)) {
        try {
            const response = await fetch(`/api/medicines/${medicineId}`, {
                method: 'DELETE'
            });
            
            const result = await response.json();
            
            if (result.success) {
                showNotification(result.message, 'success');
                await loadMedicinesData(); // Reload data from database
                updateDashboardStats();
                updateDashboardCards();
            } else {
                showNotification(result.message || 'Delete failed', 'error');
            }
            
        } catch (error) {
            console.error('Error deleting medicine:', error);
            showNotification('Failed to delete medicine. Please try again.', 'error');
            
            // Fallback to localStorage for offline mode
            medicinesData = medicinesData.filter(m => m.id !== medicineId);
            saveMedicinesData();
            renderMedicinesTable();
            updateDashboardStats();
            updateDashboardCards();
            showNotification('Medicine deleted locally (offline mode)', 'info');
        }
    }
}

// Utility functions
function formatCategory(category) {
    const categoryMap = {
        'antibiotics': 'Antibiotics',
        'painkillers': 'Painkillers',
        'vitamins': 'Vitamins',
        'supplements': 'Supplements',
        'prescription': 'Prescription'
    };
    return categoryMap[category] || category;
}

function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// Update dashboard statistics
function updateDashboardStats() {
    const totalMedicines = medicinesData.length;
    const lowStockCount = medicinesData.filter(m => m.quantity > 0 && m.quantity < 20).length;
    const expiredCount = medicinesData.filter(m => new Date(m.expiryDate) < new Date()).length;
    const totalValue = medicinesData.reduce((sum, m) => sum + (m.quantity * m.price), 0);
    
    // Update stat cards
    document.getElementById('total-medicines').textContent = totalMedicines;
    document.getElementById('low-stock-count').textContent = lowStockCount;
    document.getElementById('expired-count').textContent = expiredCount;
    document.getElementById('total-value').textContent = `₹${totalValue.toLocaleString('en-IN', {minimumFractionDigits: 2})}`;
}

// Update dashboard cards
function updateDashboardCards() {
    updateLowStockList();
    updateExpiringList();
}

function updateLowStockList() {
    const lowStockList = document.getElementById('low-stock-list');
    if (!lowStockList) return;
    
    const lowStockMedicines = medicinesData.filter(m => m.quantity > 0 && m.quantity < 20);
    
    if (lowStockMedicines.length === 0) {
        lowStockList.innerHTML = `
            <div class="stock-item">
                <div class="medicine-icon">
                    <i class="fas fa-check-circle" style="color: var(--success-color);"></i>
                </div>
                <div class="medicine-details">
                    <h4>All Good!</h4>
                    <p>No medicines are running low on stock</p>
                    <span class="stock-level" style="background: var(--success-light); color: var(--success-color);">Healthy Stock</span>
                </div>
            </div>
        `;
        return;
    }
    
    lowStockList.innerHTML = lowStockMedicines.slice(0, 3).map(medicine => `
        <div class="stock-item">
            <div class="medicine-icon">
                <i class="fas fa-pills"></i>
            </div>
            <div class="medicine-details">
                <h4>${medicine.name}</h4>
                <p>Only ${medicine.quantity} units left</p>
                <span class="stock-level low">Low Stock</span>
            </div>
        </div>
    `).join('');
}

function updateExpiringList() {
    const expiringList = document.getElementById('expiring-soon-list');
    if (!expiringList) return;
    
    const today = new Date();
    const expiringMedicines = medicinesData.filter(medicine => {
        const expiryDate = new Date(medicine.expiryDate);
        const daysUntilExpiry = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
        return daysUntilExpiry >= 0 && daysUntilExpiry < 60; // Expiring within 60 days
    });
    
    if (expiringMedicines.length === 0) {
        expiringList.innerHTML = `
            <div class="expiry-item">
                <div class="medicine-icon">
                    <i class="fas fa-calendar-check" style="color: var(--success-color);"></i>
                </div>
                <div class="medicine-details">
                    <h4>All Good!</h4>
                    <p>No medicines expiring soon</p>
                    <span class="expiry-status" style="background: var(--success-light); color: var(--success-color);">Good Dates</span>
                </div>
            </div>
        `;
        return;
    }
    
    expiringList.innerHTML = expiringMedicines.slice(0, 3).map(medicine => {
        const expiryDate = new Date(medicine.expiryDate);
        const daysUntilExpiry = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
        
        return `
            <div class="expiry-item">
                <div class="medicine-icon">
                    <i class="fas fa-capsules"></i>
                </div>
                <div class="medicine-details">
                    <h4>${medicine.name}</h4>
                    <p>Expires on ${formatDate(medicine.expiryDate)}</p>
                    <span class="expiry-status warning">
                        ${daysUntilExpiry === 0 ? 'Expires Today' : 
                          daysUntilExpiry === 1 ? 'Expires Tomorrow' : 
                          `${daysUntilExpiry} days left`}
                    </span>
                </div>
            </div>
        `;
    }).join('');
}

// Search functionality
function initializeSearch() {
    const searchInput = document.getElementById('medicine-search');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            filterMedicines();
        });
    }
}

// Filter functionality
function initializeFilters() {
    const categoryFilter = document.getElementById('category-filter');
    const stockFilter = document.getElementById('stock-filter');
    const expiryFilter = document.getElementById('expiry-filter');
    
    [categoryFilter, stockFilter, expiryFilter].forEach(filter => {
        if (filter) {
            filter.addEventListener('change', filterMedicines);
        }
    });
}

function filterMedicines() {
    const searchTerm = document.getElementById('medicine-search')?.value.toLowerCase() || '';
    const categoryFilter = document.getElementById('category-filter')?.value || '';
    const stockFilter = document.getElementById('stock-filter')?.value || '';
    const expiryFilter = document.getElementById('expiry-filter')?.value || '';
    
    let filteredMedicines = medicinesData.filter(medicine => {
        // Text search
        const matchesSearch = !searchTerm || 
            medicine.name.toLowerCase().includes(searchTerm) ||
            medicine.description?.toLowerCase().includes(searchTerm) ||
            medicine.supplier?.toLowerCase().includes(searchTerm);
        
        // Category filter
        const matchesCategory = !categoryFilter || medicine.category === categoryFilter;
        
        // Stock filter
        let matchesStock = true;
        if (stockFilter === 'in-stock') {
            matchesStock = medicine.quantity >= 20;
        } else if (stockFilter === 'low-stock') {
            matchesStock = medicine.quantity > 0 && medicine.quantity < 20;
        } else if (stockFilter === 'out-of-stock') {
            matchesStock = medicine.quantity === 0;
        }
        
        // Expiry filter
        let matchesExpiry = true;
        if (expiryFilter) {
            const today = new Date();
            const expiryDate = new Date(medicine.expiryDate);
            const daysUntilExpiry = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
            
            if (expiryFilter === 'expiring-soon') {
                matchesExpiry = daysUntilExpiry >= 0 && daysUntilExpiry < 30;
            } else if (expiryFilter === 'expired') {
                matchesExpiry = daysUntilExpiry < 0;
            }
        }
        
        return matchesSearch && matchesCategory && matchesStock && matchesExpiry;
    });
    
    renderFilteredMedicinesTable(filteredMedicines);
}

function renderFilteredMedicinesTable(filteredMedicines) {
    const tbody = document.getElementById('medicines-tbody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (filteredMedicines.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 2rem;">
                    <i class="fas fa-search" style="font-size: 2rem; opacity: 0.5; margin-bottom: 1rem; display: block;"></i>
                    No medicines match your search criteria.
                </td>
            </tr>
        `;
        return;
    }
    
    // Reuse the same rendering logic as renderMedicinesTable but with filtered data
    filteredMedicines.forEach(medicine => {
        const expiryDate = new Date(medicine.expiryDate);
        const today = new Date();
        const daysUntilExpiry = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
        
        let stockStatus = 'In Stock';
        let stockClass = 'success';
        if (medicine.quantity === 0) {
            stockStatus = 'Out of Stock';
            stockClass = 'error';
        } else if (medicine.quantity < 20) {
            stockStatus = 'Low Stock';
            stockClass = 'warning';
        }
        
        let expiryStatus = 'Good';
        let expiryClass = 'success';
        if (daysUntilExpiry < 0) {
            expiryStatus = 'Expired';
            expiryClass = 'error';
        } else if (daysUntilExpiry < 30) {
            expiryStatus = 'Expiring Soon';
            expiryClass = 'warning';
        }
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <div style="font-weight: 500;">${medicine.name}</div>
                <div style="font-size: 0.8rem; color: var(--text-light);">${medicine.description || 'No description'}</div>
            </td>
            <td>
                <span class="category-badge ${medicine.category}">${formatCategory(medicine.category)}</span>
            </td>
            <td>
                <span class="quantity-badge ${stockClass}">${medicine.quantity}</span>
            </td>
            <td>₹${medicine.price.toFixed(2)}</td>
            <td>
                <div>${formatDate(medicine.expiryDate)}</div>
                <div style="font-size: 0.8rem; color: var(--text-light);">${daysUntilExpiry >= 0 ? daysUntilExpiry + ' days' : 'Expired'}</div>
            </td>
            <td>
                <span class="status-badge ${expiryClass}">${expiryStatus}</span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn-outline btn-sm" onclick="openMedicineModal(${medicine.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-outline btn-sm" onclick="deleteMedicine(${medicine.id})" title="Delete" style="color: var(--error-color); border-color: var(--error-color);">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Additional utility functions
function generateInventoryReport() {
    const reportData = {
        totalMedicines: medicinesData.length,
        totalValue: medicinesData.reduce((sum, m) => sum + (m.quantity * m.price), 0),
        lowStockCount: medicinesData.filter(m => m.quantity > 0 && m.quantity < 20).length,
        expiredCount: medicinesData.filter(m => new Date(m.expiryDate) < new Date()).length,
        categoryBreakdown: {}
    };
    
    // Category breakdown
    medicinesData.forEach(medicine => {
        if (!reportData.categoryBreakdown[medicine.category]) {
            reportData.categoryBreakdown[medicine.category] = {
                count: 0,
                value: 0
            };
        }
        reportData.categoryBreakdown[medicine.category].count++;
        reportData.categoryBreakdown[medicine.category].value += medicine.quantity * medicine.price;
    });
    
    console.log('Inventory Report:', reportData);
    showNotification('Inventory report generated! Check console for details.', 'success');
}

function checkExpiringMedicines() {
    const today = new Date();
    const expiringMedicines = medicinesData.filter(medicine => {
        const expiryDate = new Date(medicine.expiryDate);
        const daysUntilExpiry = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
        return daysUntilExpiry >= 0 && daysUntilExpiry < 30;
    });
    
    if (expiringMedicines.length === 0) {
        showNotification('Great! No medicines are expiring within 30 days.', 'success');
    } else {
        showNotification(`Alert: ${expiringMedicines.length} medicines are expiring within 30 days!`, 'warning');
        switchSection('inventory');
        
        // Apply expiry filter
        const expiryFilter = document.getElementById('expiry-filter');
        if (expiryFilter) {
            expiryFilter.value = 'expiring-soon';
            filterMedicines();
        }
    }
}

// Notification system
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close">&times;</button>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${getNotificationColor(type)};
        color: white;
        padding: 16px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 10001;
        display: flex;
        align-items: center;
        justify-content: space-between;
        min-width: 300px;
        max-width: 500px;
        animation: slideInRight 0.3s ease-out;
    `;
    
    // Add notification content styles
    const content = notification.querySelector('.notification-content');
    content.style.cssText = `
        display: flex;
        align-items: center;
        gap: 12px;
        flex: 1;
    `;
    
    // Add close button styles
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.style.cssText = `
        background: none;
        border: none;
        color: white;
        font-size: 18px;
        cursor: pointer;
        padding: 0 0 0 12px;
    `;
    
    // Add close functionality
    closeBtn.addEventListener('click', () => {
        notification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => notification.remove(), 300);
    });
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto remove after delay
    const delay = type === 'error' ? 5000 : 3000;
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(() => notification.remove(), 300);
        }
    }, delay);
}

function getNotificationIcon(type) {
    const icons = {
        'success': 'check-circle',
        'error': 'exclamation-circle',
        'warning': 'exclamation-triangle',
        'info': 'info-circle'
    };
    return icons[type] || 'info-circle';
}

function getNotificationColor(type) {
    const colors = {
        'success': '#4CAF50',
        'error': '#F44336',
        'warning': '#FF9800',
        'info': '#2196F3'
    };
    return colors[type] || '#2196F3';
}

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .btn-sm {
        padding: 4px 8px;
        font-size: 12px;
    }
    
    .action-buttons {
        display: flex;
        gap: 4px;
    }
    
    .category-badge {
        font-size: 11px;
        padding: 2px 8px;
        border-radius: 12px;
        background: var(--bg-secondary);
        color: var(--text-secondary);
        text-transform: uppercase;
        font-weight: 500;
    }
    
    .quantity-badge {
        font-weight: 600;
        padding: 2px 8px;
        border-radius: 4px;
    }
    
    .quantity-badge.success {
        background: var(--success-light);
        color: var(--success-color);
    }
    
    .quantity-badge.warning {
        background: var(--warning-light);
        color: var(--warning-color);
    }
    
    .quantity-badge.error {
        background: var(--error-light);
        color: var(--error-color);
    }
    
    .status-badge {
        font-size: 11px;
        padding: 2px 8px;
        border-radius: 12px;
        text-transform: uppercase;
        font-weight: 500;
    }
    
    .status-badge.success {
        background: var(--success-light);
        color: var(--success-color);
    }
    
    .status-badge.warning {
        background: var(--warning-light);
        color: var(--warning-color);
    }
    
    .status-badge.error {
        background: var(--error-light);
        color: var(--error-color);
    }
`;
document.head.appendChild(style);