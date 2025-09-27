// Firebase-Enhanced Pharmacist Management System
// Handles real-time order notifications across devices using Firebase

class FirebasePharmacistManagement {
    constructor() {
        this.currentPharmacyId = localStorage.getItem('currentPharmacyId') || 'pharmacy_001';
        this.currentUser = this.getCurrentUser();
        this.isInitialized = false;
        this.firebaseReady = false;
        
        // Initialize when Firebase is ready
        this.initializeWhenReady();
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
    
    async initializeWhenReady() {
        // Wait for Firebase to be ready
        const waitForFirebase = () => {
            return new Promise((resolve) => {
                const check = () => {
                    if (window.firebasePharmacyNetwork) {
                        resolve();
                    } else {
                        setTimeout(check, 100);
                    }
                };
                check();
            });
        };
        
        try {
            await waitForFirebase();
            this.firebaseReady = true;
            await this.init();
        } catch (error) {
            console.error('❌ Failed to initialize Firebase pharmacist management:', error);
            this.showNotification('Failed to connect to Firebase. Some features may not work.', 'error');
        }
    }
    
    async init() {
        console.log('🚀 Initializing Firebase Pharmacist Management System...');
        
        this.setupEventListeners();
        this.setupFirebaseListeners();
        await this.loadDashboardData();
        this.updateUserInfo();
        this.isInitialized = true;
        
        console.log('✅ Firebase Pharmacist Management System initialized successfully');
        console.log('📡 Listening for real-time orders to pharmacy:', this.currentPharmacyId);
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
    }
    
    setupFirebaseListeners() {
        if (!this.firebaseReady) {
            console.error('❌ Firebase not ready for listeners');
            return;
        }
        
        // Listen for real-time order changes
        window.firebasePharmacyNetwork.onOrdersChange(this.currentPharmacyId, (orders) => {
            console.log(`📊 Received ${orders.length} orders for pharmacy ${this.currentPharmacyId}`);
            this.handleOrdersUpdate(orders);
        });
        
        // Listen for notifications
        window.firebasePharmacyNetwork.onNotificationsChange('pharmacist', this.currentPharmacyId, (notification) => {
            this.handleNotification(notification);
        });
        
        // Listen for Firebase custom events
        window.addEventListener('firebase_order_created', (e) => {
            const { order } = e.detail;
            if (order.pharmacyId === this.currentPharmacyId) {
                this.handleNewOrder(order);
            }
        });
        
        window.addEventListener('firebase_order_updated', (e) => {
            const { order } = e.detail;
            if (order.pharmacyId === this.currentPharmacyId) {
                this.handleOrderUpdate(order);
            }
        });
        
        console.log('🔗 Firebase listeners set up successfully');
    }
    
    handleOrdersUpdate(orders) {
        // Update pending orders count
        const pendingOrders = orders.filter(order => order.status === 'pending');
        const badge = document.querySelector('.notification-badge');
        if (badge) {
            badge.textContent = pendingOrders.length > 0 ? pendingOrders.length : '';
            badge.style.display = pendingOrders.length > 0 ? 'block' : 'none';
        }
        
        // Update dashboard stats
        this.updateOrderStats(orders);
        
        // Refresh orders display if currently viewing orders section
        const ordersSection = document.getElementById('orders');
        if (ordersSection && ordersSection.classList.contains('active')) {
            this.displayOrders(orders);
        }
    }
    
    handleNewOrder(order) {
        console.log('🚨 NEW ORDER RECEIVED:', order.id);
        
        // Show notification
        this.showNotification(
            `🛒 New Order #${order.id.slice(-8)} from ${order.patientName}! ₹${order.total}`,
            'success'
        );
        
        // Play notification sound
        this.playNotificationSound();
        
        // Update recent orders in dashboard
        this.addToRecentOrders(order);
        
        // Show browser notification if permission granted
        this.showBrowserNotification(order);
    }
    
    handleOrderUpdate(order) {
        console.log('📝 Order updated:', order.id, '→', order.status);
        
        // Show subtle notification for status updates
        this.showNotification(
            `📦 Order #${order.id.slice(-8)} status: ${order.status.toUpperCase()}`,
            'info'
        );
    }
    
    handleNotification(notification) {
        console.log('🔔 Received notification:', notification);
        
        if (notification.eventType === 'order_created') {
            const order = notification.orderData;
            this.showNotification(
                `🆕 New order from ${order.patientName} - ₹${order.total}`,
                'success'
            );
        }
    }
    
    showBrowserNotification(order) {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(`New Order - Sanjeevni Pharmacy`, {
                body: `Order from ${order.patientName} - ₹${order.total}`,
                icon: '/images/pharmacy-icon.png',
                tag: 'new-order',
                requireInteraction: true
            });
        } else if ('Notification' in window && Notification.permission === 'default') {
            // Request permission
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    this.showBrowserNotification(order);
                }
            });
        }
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
    
    async loadSectionData(sectionId) {
        switch (sectionId) {
            case 'dashboard':
                await this.loadDashboardData();
                break;
            case 'orders':
                await this.loadOrders();
                break;
            case 'inventory':
                await this.loadMedicineInventory();
                break;
        }
    }
    
    async loadDashboardData() {
        try {
            if (!this.firebaseReady) return;
            
            const orders = await window.firebasePharmacyNetwork.getOrdersByPharmacy(this.currentPharmacyId);
            const medicines = await window.firebasePharmacyNetwork.getMedicinesByPharmacy(this.currentPharmacyId);
            
            // Update stats
            const totalMedicines = medicines.length;
            const lowStock = medicines.filter(med => med.stock <= 10).length;
            const pendingOrders = orders.filter(order => order.status === 'pending').length;
            const totalValue = medicines.reduce((total, m) => total + (m.price * m.stock), 0);
            
            this.updateElement('total-medicines', totalMedicines);
            this.updateElement('low-stock-count', lowStock);
            this.updateElement('pending-orders-count', pendingOrders);
            this.updateElement('total-value', `₹${this.formatNumber(totalValue)}`);
            
            // Update recent orders
            const recentOrders = orders.slice(0, 5);
            this.displayRecentOrders(recentOrders);
            
            console.log('📊 Dashboard data loaded:', {
                totalMedicines,
                lowStock,
                pendingOrders,
                recentOrders: recentOrders.length
            });
            
        } catch (error) {
            console.error('❌ Error loading dashboard data:', error);
            this.showNotification('Failed to load dashboard data', 'error');
        }
    }
    
    async loadOrders() {
        try {
            if (!this.firebaseReady) return;
            
            const orders = await window.firebasePharmacyNetwork.getOrdersByPharmacy(this.currentPharmacyId);
            this.displayOrders(orders);
            
            console.log(`📋 Loaded ${orders.length} orders for pharmacy`);
            
        } catch (error) {
            console.error('❌ Error loading orders:', error);
            this.showNotification('Failed to load orders', 'error');
        }
    }
    
    displayOrders(orders) {
        const container = document.getElementById('orders-grid');
        if (!container) return;
        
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
    }
    
    displayRecentOrders(orders) {
        const container = document.getElementById('recent-orders-list');
        if (!container) return;
        
        if (orders.length === 0) {
            container.innerHTML = '<div class="no-recent-orders"><p>No recent orders</p></div>';
            return;
        }
        
        const html = orders.map(order => `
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
                        `<button class="btn-sm btn-success" onclick="firebasePharmacistManager.confirmOrder('${order.id}')">Confirm</button>` : 
                        `<button class="btn-sm btn-outline" onclick="firebasePharmacistManager.viewOrderDetails('${order.id}')">View</button>`
                    }
                </div>
            </div>
        `).join('');
        
        container.innerHTML = html;
    }
    
    addToRecentOrders(order) {
        const container = document.getElementById('recent-orders-list');
        if (!container) return;
        
        // Add new order to top of list
        const orderHtml = `
            <div class="recent-order-item new-order" data-order-id="${order.id}">
                <div class="order-basic-info">
                    <span class="order-id">#${order.id.slice(-8)}</span>
                    <span class="order-patient">${order.patientName}</span>
                    <span class="order-status status-${order.status}">${order.status.toUpperCase()}</span>
                </div>
                <div class="order-meta">
                    <span class="order-total">₹${order.total}</span>
                    <span class="order-time">Just now</span>
                </div>
                <div class="order-quick-actions">
                    <button class="btn-sm btn-success" onclick="firebasePharmacistManager.confirmOrder('${order.id}')">Confirm</button>
                </div>
            </div>
        `;
        
        container.insertAdjacentHTML('afterbegin', orderHtml);
        
        // Highlight new order
        setTimeout(() => {
            const newOrderElement = container.querySelector('.new-order');
            if (newOrderElement) {
                newOrderElement.classList.remove('new-order');
            }
        }, 3000);
    }
    
    async confirmOrder(orderId) {
        try {
            await window.firebasePharmacyNetwork.updateOrderStatus(
                orderId, 
                'confirmed', 
                'Order confirmed by pharmacy'
            );
            this.showNotification('Order confirmed! Patient and delivery person notified.', 'success');
        } catch (error) {
            console.error('❌ Error confirming order:', error);
            this.showNotification('Failed to confirm order: ' + error.message, 'error');
        }
    }
    
    async startPreparing(orderId) {
        try {
            await window.firebasePharmacyNetwork.updateOrderStatus(
                orderId, 
                'preparing', 
                'Pharmacy started preparing the order'
            );
            this.showNotification('Order preparation started!', 'success');
        } catch (error) {
            console.error('❌ Error starting preparation:', error);
            this.showNotification('Failed to start preparation: ' + error.message, 'error');
        }
    }
    
    async markReady(orderId) {
        try {
            await window.firebasePharmacyNetwork.updateOrderStatus(
                orderId, 
                'ready', 
                'Order is ready for pickup/delivery'
            );
            this.showNotification('Order marked as ready! Delivery person notified.', 'success');
        } catch (error) {
            console.error('❌ Error marking order ready:', error);
            this.showNotification('Failed to mark order ready: ' + error.message, 'error');
        }
    }
    
    async cancelOrder(orderId) {
        if (confirm('Are you sure you want to cancel this order?')) {
            try {
                await window.firebasePharmacyNetwork.updateOrderStatus(
                    orderId, 
                    'cancelled', 
                    'Order cancelled by pharmacy'
                );
                this.showNotification('Order cancelled successfully!', 'success');
            } catch (error) {
                console.error('❌ Error cancelling order:', error);
                this.showNotification('Failed to cancel order: ' + error.message, 'error');
            }
        }
    }
    
    viewOrderDetails(orderId) {
        this.showSection('orders');
        
        setTimeout(() => {
            const orderCard = document.querySelector(`[data-order-id="${orderId}"]`);
            if (orderCard) {
                orderCard.scrollIntoView({ behavior: 'smooth' });
                orderCard.classList.add('highlighted');
                setTimeout(() => orderCard.classList.remove('highlighted'), 2000);
            }
        }, 500);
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
                    <button class="btn-success btn-sm" onclick="firebasePharmacistManager.confirmOrder('${order.id}')">
                        <i class="fas fa-check"></i> Confirm
                    </button>
                    <button class="btn-danger btn-sm" onclick="firebasePharmacistManager.cancelOrder('${order.id}')">
                        <i class="fas fa-times"></i> Cancel
                    </button>
                `;
            case 'confirmed':
                return `
                    <button class="btn-primary btn-sm" onclick="firebasePharmacistManager.startPreparing('${order.id}')">
                        <i class="fas fa-play"></i> Start Preparing
                    </button>
                `;
            case 'preparing':
                return `
                    <button class="btn-primary btn-sm" onclick="firebasePharmacistManager.markReady('${order.id}')">
                        <i class="fas fa-box"></i> Mark Ready
                    </button>
                `;
            case 'ready':
                return `<div class="status-info">✅ Ready for pickup/delivery</div>`;
            case 'assigned':
                return `<div class="status-info">🚚 Driver assigned</div>`;
            case 'picked_up':
                return `<div class="status-info">📦 Order picked up</div>`;
            case 'out_for_delivery':
                return `<div class="status-info">🚛 Out for delivery</div>`;
            case 'delivered':
                return `<div class="status-info">✅ Delivered successfully</div>`;
            default:
                return `<div class="status-info">Order ${order.status.replace('_', ' ')}</div>`;
        }
    }
    
    updateOrderStats(orders) {
        const pendingCount = orders.filter(o => o.status === 'pending').length;
        this.updateElement('pending-orders-count', pendingCount);
        
        // Update notification badge
        const badge = document.querySelector('.notification-badge');
        if (badge) {
            badge.textContent = pendingCount > 0 ? pendingCount : '';
            badge.style.display = pendingCount > 0 ? 'block' : 'none';
        }
    }
    
    async loadMedicineInventory() {
        try {
            if (!this.firebaseReady) return;
            
            const medicines = await window.firebasePharmacyNetwork.getMedicinesByPharmacy(this.currentPharmacyId);
            console.log(`💊 Loaded ${medicines.length} medicines for pharmacy`);
            
            // Display medicines logic would go here
            
        } catch (error) {
            console.error('❌ Error loading medicines:', error);
            this.showNotification('Failed to load medicine inventory', 'error');
        }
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
        if (!dateString) return 'Unknown';
        
        const date = new Date(dateString.seconds ? dateString.seconds * 1000 : dateString);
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
    
    playNotificationSound() {
        try {
            const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmEYETOA0vmPWAqTgMSC');
            audio.volume = 0.3;
            audio.play().catch(() => {});
        } catch (error) {
            // Ignore audio errors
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
        
        setTimeout(() => notification.classList.add('show'), 100);
        setTimeout(() => notification.remove(), 4000);
    }
    
    logout() {
        if (confirm('Are you sure you want to logout?')) {
            // Cleanup Firebase listeners
            if (this.firebaseReady) {
                window.firebasePharmacyNetwork.cleanup();
            }
            
            localStorage.clear();
            window.location.href = 'index.html';
        }
    }
}

// Initialize Firebase Pharmacist Management
let firebasePharmacistManager;

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        firebasePharmacistManager = new FirebasePharmacistManagement();
        window.firebasePharmacistManager = firebasePharmacistManager;
        
        // For backward compatibility
        window.pharmacistManager = firebasePharmacistManager;
    }, 1000);
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (window.firebasePharmacistManager && window.firebasePharmacyNetwork) {
        window.firebasePharmacyNetwork.cleanup();
    }
});