// Pharmacist Medicine Management System
// Handles medicine inventory, orders, and pharmacy operations

class PharmacistManagement {
    constructor() {
        this.currentPharmacyId = localStorage.getItem('currentPharmacyId') || 'pharmacy_001';
        this.currentUser = this.getCurrentUser();
        this.isInitialized = false;
        
        // Initialize when network is ready
        if (typeof pharmacyNetwork !== 'undefined') {
            this.init();
        } else {
            // Wait for pharmacy network to load
            document.addEventListener('DOMContentLoaded', () => {
                setTimeout(() => this.init(), 1000);
            });
        }
    }
    
    getCurrentUser() {
        return {
            id: localStorage.getItem('currentUserId') || 'pharmacist_001',
            name: localStorage.getItem('userName') || 'Dr. Rajesh Kumar',
            email: localStorage.getItem('userEmail') || 'pharmacist@apollo.com',
            role: 'pharmacist',
            pharmacyId: this.currentPharmacyId
        };
    }
    
    init() {
        console.log('Initializing Pharmacist Management System...');
        
        if (!pharmacyNetwork) {
            console.error('Pharmacy network not available, retrying in 1 second...');
            setTimeout(() => this.init(), 1000);
            return;
        }
        
        this.setupEventListeners();
        this.loadDashboardData();
        this.updateUserInfo();
        this.isInitialized = true;
        
        console.log('Pharmacist Management System initialized successfully');
        console.log('Listening for orders to pharmacy:', this.currentPharmacyId);
    }
    
    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-item, .mobile-nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const section = e.currentTarget.getAttribute('data-section');
                if (section) {
                    this.switchSection(section);
                }
            });
        });
        
        // Add medicine button
        document.querySelectorAll('[data-action="add-medicine"]').forEach(btn => {
            btn.addEventListener('click', () => this.showAddMedicineModal());
        });
        
        // Logout buttons
        document.querySelectorAll('.logout-btn').forEach(btn => {
            btn.addEventListener('click', () => this.logout());
        });
        
        // Listen for pharmacy network updates
        window.addEventListener('pharmacy_network_update', (e) => {
            this.handleNetworkUpdate(e.detail);
        });
        
        // Start monitoring for new orders
        this.startOrderMonitoring();
    }
    
    updateUserInfo() {
        const userNameElements = document.querySelectorAll('#user-name, #mobile-user-name');
        userNameElements.forEach(el => {
            el.textContent = this.currentUser.name;
        });
    }
    
    switchSection(sectionId) {
        this.showSection(sectionId);
    }
    
    showSection(sectionId) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });
        
        // Remove active class from nav items
        document.querySelectorAll('.nav-item, .mobile-nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        // Show target section
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.add('active');
        }
        
        // Add active class to nav items
        document.querySelectorAll(`[data-section="${sectionId}"]`).forEach(item => {
            item.classList.add('active');
        });
        
        // Load section-specific data
        this.loadSectionData(sectionId);
    }
    
    loadSectionData(sectionId) {
        switch (sectionId) {
            case 'dashboard':
                this.loadDashboardData();
                break;
            case 'inventory':
                this.loadMedicineInventory();
                break;
            case 'orders':
                this.loadOrders();
                break;
        }
    }
    
    // ================== DASHBOARD ==================
    loadDashboardData() {
        const stats = pharmacyNetwork.getPharmacyStats(this.currentPharmacyId);
        if (!stats) return;
        
        // Update stats cards
        this.updateElement('total-medicines', stats.totalMedicines);
        this.updateElement('low-stock-count', stats.lowStockMedicines);
        this.updateElement('expired-count', this.getExpiredMedicinesCount());
        this.updateElement('total-value', `₹${this.formatNumber(this.getTotalStockValue())}`);
    }
    
    showAddMedicineModal() {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.id = 'medicine-modal';
        modal.innerHTML = `
            <div class="modal-content large">
                <div class="modal-header">
                    <h3><i class="fas fa-plus"></i> Add New Medicine</h3>
                    <button class="modal-close" onclick="pharmacistManager.closeModal()">×</button>
                </div>
                <div class="modal-body">
                    <form id="add-medicine-form" class="medicine-form">
                        <div class="form-grid">
                            <div class="form-group">
                                <label for="medicine-name">Medicine Name *</label>
                                <input type="text" id="medicine-name" name="name" required>
                            </div>
                            <div class="form-group">
                                <label for="medicine-brand">Brand *</label>
                                <input type="text" id="medicine-brand" name="brand" required>
                            </div>
                            <div class="form-group">
                                <label for="medicine-strength">Strength *</label>
                                <input type="text" id="medicine-strength" name="strength" placeholder="e.g., 500mg" required>
                            </div>
                            <div class="form-group">
                                <label for="medicine-category">Category *</label>
                                <select id="medicine-category" name="category" required>
                                    <option value="Pain Relief">Pain Relief</option>
                                    <option value="Vitamins & Supplements">Vitamins & Supplements</option>
                                    <option value="Cardiac Care">Cardiac Care</option>
                                    <option value="Diabetes Care">Diabetes Care</option>
                                    <option value="Antibiotics">Antibiotics</option>
                                    <option value="Wellness & General Health">Wellness & General Health</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="medicine-price">Price (₹) *</label>
                                <input type="number" id="medicine-price" name="price" min="0" step="0.01" required>
                            </div>
                            <div class="form-group">
                                <label for="medicine-stock">Stock Quantity *</label>
                                <input type="number" id="medicine-stock" name="stock" min="0" required>
                            </div>
                            <div class="form-group">
                                <label for="medicine-batch">Batch Number *</label>
                                <input type="text" id="medicine-batch" name="batchNumber" required>
                            </div>
                            <div class="form-group">
                                <label for="medicine-exp">Expiry Date *</label>
                                <input type="date" id="medicine-exp" name="expiryDate" required>
                            </div>
                            <div class="form-group">
                                <label class="checkbox-label">
                                    <input type="checkbox" id="medicine-prescription" name="prescription">
                                    <span class="checkmark"></span>
                                    Requires Prescription
                                </label>
                            </div>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn-secondary" onclick="pharmacistManager.closeModal()">Cancel</button>
                    <button type="submit" form="add-medicine-form" class="btn-primary">
                        <i class="fas fa-save"></i> Add Medicine
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Setup form submission
        document.getElementById('add-medicine-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAddMedicine(e.target);
        });
    }
    
    handleAddMedicine(form) {
        const formData = new FormData(form);
        const medicineData = {
            name: formData.get('name'),
            brand: formData.get('brand'),
            strength: formData.get('strength'),
            type: 'Tablet',
            category: formData.get('category'),
            price: parseFloat(formData.get('price')),
            stock: parseInt(formData.get('stock')),
            batchNumber: formData.get('batchNumber'),
            manufactureDate: new Date().toISOString().split('T')[0],
            expiryDate: formData.get('expiryDate'),
            manufacturer: 'Generic Manufacturer',
            description: `${formData.get('name')} - ${formData.get('brand')}`,
            prescription: formData.get('prescription') === 'on',
            image: 'images/medicines/default-medicine.jpg',
            rating: 4.0,
            reviews: 0
        };
        
        try {
            const medicine = pharmacyNetwork.addMedicine(this.currentPharmacyId, medicineData);
            this.showNotification('Medicine added successfully!', 'success');
            this.closeModal();
            this.loadDashboardData();
        } catch (error) {
            console.error('Error adding medicine:', error);
            this.showNotification('Failed to add medicine: ' + error.message, 'error');
        }
    }
    
    loadOrders() {
        const orders = pharmacyNetwork.getOrdersByStatus(null, this.currentPharmacyId);
        const container = document.getElementById('orders-grid');
        
        if (!container) {
            console.warn('Orders container not found');
            return;
        }
        
        if (orders.length === 0) {
            container.innerHTML = `
                <div class="no-orders">
                    <i class="fas fa-shopping-bag"></i>
                    <h3>No orders yet</h3>
                    <p>Orders from patients will appear here</p>
                </div>
            `;
            return;
        }
        
        const html = orders.map(order => `
            <div class="order-card" data-order-id="${order.id}">
                <div class="order-header">
                    <div class="order-id">#${order.id.slice(-8)}</div>
                    <div class="order-status status-${order.status}">
                        <i class="fas fa-${this.getStatusIcon(order.status)}"></i>
                        ${order.status.replace('_', ' ').toUpperCase()}
                    </div>
                </div>
                <div class="order-details">
                    <div class="order-info">
                        <p><strong>Patient:</strong> ${order.patientName || 'N/A'}</p>
                        <p><strong>Phone:</strong> ${order.patientPhone || 'N/A'}</p>
                        <p><strong>Items:</strong> ${order.items.length}</p>
                        <p><strong>Total:</strong> ₹${order.total}</p>
                        <p><strong>Date:</strong> ${this.formatDateTime(order.createdAt)}</p>
                    </div>
                    <div class="order-items">
                        <h5>Items:</h5>
                        ${order.items.slice(0, 3).map(item => `
                            <div class="order-item">
                                <span>${item.name}</span>
                                <span>×${item.quantity}</span>
                            </div>
                        `).join('')}
                        ${order.items.length > 3 ? `<div class="more-items">+${order.items.length - 3} more items</div>` : ''}
                    </div>
                </div>
                <div class="order-actions">
                    ${this.getOrderActions(order)}
                </div>
            </div>
        `).join('');
        
        container.innerHTML = html;
        console.log(`Loaded ${orders.length} orders for pharmacy:`, this.currentPharmacyId);
    }
    
    getStatusIcon(status) {
        const icons = {
            'pending': 'clock',
            'confirmed': 'check',
            'preparing': 'spinner',
            'ready': 'box',
            'assigned': 'user',
            'picked_up': 'truck',
            'out_for_delivery': 'shipping-fast',
            'delivered': 'check-circle',
            'cancelled': 'times-circle'
        };
        return icons[status] || 'question';
    }
    
    getOrderActions(order) {
        switch (order.status) {
            case 'pending':
                return `
                    <button class="btn-success btn-sm" onclick="pharmacistManager.confirmOrder('${order.id}')">
                        <i class="fas fa-check"></i> Confirm
                    </button>
                    <button class="btn-danger btn-sm" onclick="pharmacistManager.cancelOrder('${order.id}')">
                        <i class="fas fa-times"></i> Cancel
                    </button>
                `;
            case 'confirmed':
                return `
                    <button class="btn-primary btn-sm" onclick="pharmacistManager.startPreparing('${order.id}')">
                        <i class="fas fa-play"></i> Start Preparing
                    </button>
                `;
            case 'preparing':
                return `
                    <button class="btn-primary btn-sm" onclick="pharmacistManager.markReady('${order.id}')">
                        <i class="fas fa-box"></i> Mark Ready
                    </button>
                `;
            case 'ready':
                return `<div class="status-info">✅ Ready for pickup/delivery</div>`;
            case 'assigned':
                return `<div class="status-info">🚚 Driver assigned - order picked up soon</div>`;
            case 'picked_up':
                return `<div class="status-info">📦 Order picked up by driver</div>`;
            case 'out_for_delivery':
                return `<div class="status-info">🚛 Out for delivery</div>`;
            case 'delivered':
                return `<div class="status-info">✅ Delivered successfully</div>`;
            default:
                return `<div class="status-info">Order ${order.status.replace('_', ' ')}</div>`;
        }
    }
    
    confirmOrder(orderId) {
        try {
            pharmacyNetwork.updateOrderStatus(orderId, 'confirmed', 'Order confirmed by pharmacy');
            this.showNotification('Order confirmed! Delivery person will be notified.', 'success');
            this.loadOrders();
            this.loadDashboardData();
        } catch (error) {
            this.showNotification('Failed to confirm order: ' + error.message, 'error');
        }
    }
    
    startPreparing(orderId) {
        try {
            pharmacyNetwork.updateOrderStatus(orderId, 'preparing', 'Pharmacy started preparing the order');
            this.showNotification('Order preparation started!', 'success');
            this.loadOrders();
        } catch (error) {
            this.showNotification('Failed to start preparation: ' + error.message, 'error');
        }
    }
    
    markReady(orderId) {
        try {
            pharmacyNetwork.updateOrderStatus(orderId, 'ready', 'Order is ready for pickup/delivery');
            this.showNotification('Order marked as ready! Delivery person notified.', 'success');
            this.loadOrders();
        } catch (error) {
            this.showNotification('Failed to mark order ready: ' + error.message, 'error');
        }
    }
    
    cancelOrder(orderId) {
        if (confirm('Are you sure you want to cancel this order?')) {
            try {
                pharmacyNetwork.updateOrderStatus(orderId, 'cancelled', 'Order cancelled by pharmacy');
                this.showNotification('Order cancelled successfully!', 'success');
                this.loadOrders();
                this.loadDashboardData();
            } catch (error) {
                this.showNotification('Failed to cancel order: ' + error.message, 'error');
            }
        }
    }
    
    loadMedicineInventory() {
        const medicines = pharmacyNetwork.getMedicinesByPharmacy(this.currentPharmacyId);
        console.log('Loading medicines for pharmacy:', this.currentPharmacyId, medicines);
    }
    
    loadDashboardData() {
        const pharmacyInfo = pharmacyNetwork.getPharmacyById(this.currentPharmacyId);
        const medicines = this.medicines;
        const totalMedicines = medicines.length;
        const lowStock = medicines.filter(med => med.stock <= 10).length;
        
        // Get recent orders (last 24 hours)
        const allOrders = pharmacyNetwork.getOrdersByStatus(null, this.currentPharmacyId);
        const recentOrders = allOrders.filter(order => {
            const orderDate = new Date(order.createdAt);
            const now = new Date();
            const timeDiff = now.getTime() - orderDate.getTime();
            return timeDiff <= 24 * 60 * 60 * 1000; // 24 hours in milliseconds
        }).slice(0, 5); // Show only last 5
        
        const pendingOrders = allOrders.filter(order => order.status === 'pending').length;
        
        document.getElementById('total-medicines').textContent = totalMedicines;
        document.getElementById('low-stock-count').textContent = lowStock;
        document.getElementById('pending-orders-count').textContent = pendingOrders;
        
        // Load recent orders in the dashboard
        const recentOrdersContainer = document.getElementById('recent-orders-list');
        if (recentOrdersContainer) {
            if (recentOrders.length === 0) {
                recentOrdersContainer.innerHTML = `
                    <div class="no-recent-orders">
                        <p>No recent orders</p>
                    </div>
                `;
            } else {
                const html = recentOrders.map(order => `
                    <div class="recent-order-item" data-order-id="${order.id}">
                        <div class="order-basic-info">
                            <span class="order-id">#${order.id.slice(-8)}</span>
                            <span class="order-patient">${order.patientName || 'N/A'}</span>
                            <span class="order-status status-${order.status}">${order.status.toUpperCase()}</span>
                        </div>
                        <div class="order-meta">
                            <span class="order-total">₹${order.total}</span>
                            <span class="order-time">${this.formatDateTime(order.createdAt)}</span>
                        </div>
                        <div class="order-quick-actions">
                            ${order.status === 'pending' ? 
                                `<button class="btn-sm btn-success" onclick="pharmacistManager.confirmOrder('${order.id}')">Confirm</button>` : 
                                `<button class="btn-sm btn-outline" onclick="pharmacistManager.viewOrderDetails('${order.id}')">View</button>`
                            }
                        </div>
                    </div>
                `).join('');
                recentOrdersContainer.innerHTML = html;
            }
        }
        
        console.log('Dashboard data loaded:', { totalMedicines, lowStock, pendingOrders, recentOrdersCount: recentOrders.length });
    }
    
    viewOrderDetails(orderId) {
        const order = pharmacyNetwork.getOrderById(orderId);
        if (!order) {
            this.showNotification('Order not found', 'error');
            return;
        }
        
        // Switch to orders tab and highlight the order
        this.showSection('orders');
        this.loadOrders();
        
        // Scroll to and highlight the order
        setTimeout(() => {
            const orderCard = document.querySelector(`[data-order-id="${orderId}"]`);
            if (orderCard) {
                orderCard.scrollIntoView({ behavior: 'smooth' });
                orderCard.classList.add('highlighted');
                setTimeout(() => orderCard.classList.remove('highlighted'), 2000);
            }
        }, 500);
    }
    
    // ================== UTILITY METHODS ==================
    updateElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    }
    
    formatNumber(num) {
        return new Intl.NumberFormat('en-IN').format(num);
    }
    
    formatDateTime(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffInMinutes = Math.floor((now - date) / (1000 * 60));
        
        if (diffInMinutes < 1) {
            return 'Just now';
        } else if (diffInMinutes < 60) {
            return `${diffInMinutes} min${diffInMinutes > 1 ? 's' : ''} ago`;
        } else if (diffInMinutes < 1440) {
            const hours = Math.floor(diffInMinutes / 60);
            return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        } else {
            return date.toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        }
    }
    
    getExpiredMedicinesCount() {
        const medicines = pharmacyNetwork.getMedicinesByPharmacy(this.currentPharmacyId);
        return medicines.filter(m => new Date(m.expiryDate) < new Date()).length;
    }
    
    getTotalStockValue() {
        const medicines = pharmacyNetwork.getMedicinesByPharmacy(this.currentPharmacyId);
        return medicines.reduce((total, m) => total + (m.price * m.stock), 0);
    }
    
    closeModal() {
        const modal = document.getElementById('medicine-modal');
        if (modal) {
            modal.remove();
        }
    }
    
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            notification.remove();
        }, 4000);
    }
    
    logout() {
        if (confirm('Are you sure you want to logout?')) {
            localStorage.clear();
            window.location.href = 'index.html';
        }
    }
    
    handleNetworkUpdate(detail) {
        // Handle real-time updates from pharmacy network
        const { event, data } = detail;
        
        console.log(`[Pharmacist ${this.currentPharmacyId}] Received network update:`, event, data);
        
        if (event === 'medicine_added' || event === 'medicine_updated') {
            if (data.pharmacyId === this.currentPharmacyId) {
                console.log('Medicine update for this pharmacy, reloading data');
                this.loadDashboardData();
            }
        }
        
        // Handle new order notifications
        if (event === 'order_created') {
            console.log('Order created event received:', data.pharmacyId, 'vs', this.currentPharmacyId);
            if (data.pharmacyId === this.currentPharmacyId) {
                console.log('🚨 NEW ORDER for this pharmacy!');
                this.showNotification(`New Order #${data.id.slice(-8)} from ${data.patientName}! ₹${data.total}`, 'success');
                this.loadDashboardData();
                this.loadOrders();
                
                // Play notification sound if available
                this.playNotificationSound();
            } else {
                console.log('Order is for different pharmacy, ignoring');
            }
        }
        
        // Handle order status updates
        if (event === 'order_status_updated') {
            console.log('Order status updated:', data.pharmacyId, 'vs', this.currentPharmacyId);
            if (data.pharmacyId === this.currentPharmacyId) {
                console.log('Order status update for this pharmacy, reloading data');
                this.loadDashboardData();
                this.loadOrders();
            }
        }
    }
    
    playNotificationSound() {
        try {
            // Create a simple notification sound
            const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmEYETOA0vmPWAqTgMSCNdQsHNCKs+uFdRD5u9PquGEOTwCR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmEYETOA0vmPWAqTgMSC');
            audio.volume = 0.3;
            audio.play().catch(() => {}); // Ignore errors if audio cannot be played
        } catch (error) {
            // Ignore audio errors
        }
    }
    
    startOrderMonitoring() {
        // Set up periodic checking for new orders
        setInterval(() => {
            if (this.isInitialized) {
                const pendingOrders = pharmacyNetwork.getOrdersByStatus('pending', this.currentPharmacyId);
                const pendingCount = pendingOrders.length;
                
                // Update pending orders badge in navigation
                const badge = document.querySelector('.notification-badge');
                if (badge) {
                    badge.textContent = pendingCount > 0 ? pendingCount : '';
                    badge.style.display = pendingCount > 0 ? 'block' : 'none';
                }
            }
        }, 5000); // Check every 5 seconds
        
        console.log('Order monitoring started for pharmacy:', this.currentPharmacyId);
    }
}

// Initialize pharmacist management
let pharmacistManager;

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        pharmacistManager = new PharmacistManagement();
        window.pharmacistManager = pharmacistManager;
    }, 1500);
});