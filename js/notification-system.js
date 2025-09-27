// Real-time Notification and Status Tracking System

class NotificationSystem {
    constructor() {
        this.userId = null;
        this.userType = null; // 'patient', 'pharmacist', 'delivery'
        this.notifications = [];
        this.isInitialized = false;
        this.updateInterval = null;
        this.soundEnabled = true;
        this.browserNotificationsEnabled = false;
    }

    async init(userId, userType) {
        this.userId = userId;
        this.userType = userType;
        
        await this.requestNotificationPermission();
        this.loadNotifications();
        this.setupUpdateInterval();
        this.bindEvents();
        this.renderNotificationUI();
        
        this.isInitialized = true;
        console.log('Notification System initialized for:', userType, userId);
    }

    async requestNotificationPermission() {
        if ('Notification' in window) {
            const permission = await Notification.requestPermission();
            this.browserNotificationsEnabled = permission === 'granted';
        }
    }

    loadNotifications() {
        if (typeof dataManager !== 'undefined') {
            this.notifications = dataManager.getNotificationsForUser(this.userType, this.getNotificationId());
        } else {
            this.notifications = JSON.parse(localStorage.getItem(`notifications_${this.userId}`) || '[]');
        }
        this.updateNotificationBadge();
    }

    getNotificationId() {
        // For pharmacists, use pharmacy ID; for others, use user ID
        if (this.userType === 'pharmacist' && typeof pharmacistOrders !== 'undefined') {
            return pharmacistOrders.currentPharmacy?.id || this.userId;
        }
        return this.userId;
    }

    setupUpdateInterval() {
        // Check for new notifications every 10 seconds
        this.updateInterval = setInterval(() => {
            this.checkForUpdates();
        }, 10000);
    }

    checkForUpdates() {
        const previousCount = this.notifications.length;
        this.loadNotifications();
        
        if (this.notifications.length > previousCount) {
            // New notification received
            const newNotifications = this.notifications.slice(0, this.notifications.length - previousCount);
            newNotifications.forEach(notification => {
                this.showNotification(notification);
            });
            this.renderNotificationUI();
        }
    }

    bindEvents() {
        // Notification panel toggle
        const notificationBtn = document.querySelector('.notification-btn');
        if (notificationBtn) {
            notificationBtn.addEventListener('click', () => {
                this.toggleNotificationPanel();
            });
        }

        // Mark all as read button
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-action="mark-all-read"]')) {
                this.markAllAsRead();
            } else if (e.target.matches('[data-action="clear-notifications"]')) {
                this.clearNotifications();
            } else if (e.target.matches('.notification-item:not(.read)')) {
                const notificationId = e.target.getAttribute('data-notification-id');
                this.markAsRead(notificationId);
            }
        });

        // Close notification panel when clicking outside
        document.addEventListener('click', (e) => {
            const panel = document.getElementById('notification-panel');
            const btn = document.querySelector('.notification-btn');
            
            if (panel && !panel.contains(e.target) && !btn?.contains(e.target)) {
                panel.classList.remove('show');
            }
        });
    }

    showNotification(notification) {
        // Show in-app toast notification
        this.showToastNotification(notification);
        
        // Show browser notification if enabled
        if (this.browserNotificationsEnabled) {
            this.showBrowserNotification(notification);
        }
        
        // Play sound if enabled
        if (this.soundEnabled) {
            this.playNotificationSound();
        }
    }

    showToastNotification(notification) {
        // Remove existing toast notifications
        const existingToasts = document.querySelectorAll('.notification-toast');
        existingToasts.forEach(toast => toast.remove());

        const toast = document.createElement('div');
        toast.className = `notification-toast toast-${this.getNotificationTypeClass(notification.type)}`;
        toast.innerHTML = `
            <div class="toast-header">
                <div class="toast-icon">
                    <i class="fas fa-${this.getNotificationIcon(notification.type)}"></i>
                </div>
                <div class="toast-content">
                    <h5>${notification.title}</h5>
                    <p>${notification.message}</p>
                </div>
                <button class="toast-close" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        // Add click handler to view related order
        if (notification.orderId) {
            toast.style.cursor = 'pointer';
            toast.addEventListener('click', () => {
                this.viewRelatedOrder(notification.orderId);
                toast.remove();
            });
        }

        document.body.appendChild(toast);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 5000);
    }

    showBrowserNotification(notification) {
        const browserNotif = new Notification(notification.title, {
            body: notification.message,
            icon: '/favicon.ico',
            badge: '/favicon.ico',
            tag: notification.id,
            requireInteraction: notification.priority === 'high'
        });

        browserNotif.onclick = () => {
            window.focus();
            if (notification.orderId) {
                this.viewRelatedOrder(notification.orderId);
            }
            browserNotif.close();
        };

        // Auto close after 6 seconds for normal notifications
        if (notification.priority !== 'high') {
            setTimeout(() => browserNotif.close(), 6000);
        }
    }

    playNotificationSound() {
        try {
            const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+PyvmEcAjOB0fS/bywFJonM6tNsKgUZcLzt2I4+CQxOp+Pyt2MeChqIz/LXeDEM');
            audio.volume = 0.3;
            audio.play().catch(() => console.log('Could not play notification sound'));
        } catch (e) {
            console.log('Audio not supported');
        }
    }

    toggleNotificationPanel() {
        const panel = document.getElementById('notification-panel');
        if (!panel) {
            this.createNotificationPanel();
            return;
        }

        panel.classList.toggle('show');
        if (panel.classList.contains('show')) {
            this.renderNotificationList();
        }
    }

    createNotificationPanel() {
        const panel = document.createElement('div');
        panel.id = 'notification-panel';
        panel.className = 'notification-panel show';
        
        panel.innerHTML = `
            <div class="notification-header">
                <h3><i class="fas fa-bell"></i> Notifications</h3>
                <div class="notification-actions">
                    <button class="btn-small btn-outline" data-action="mark-all-read">
                        <i class="fas fa-check-double"></i> Mark All Read
                    </button>
                    <button class="btn-small btn-secondary" data-action="clear-notifications">
                        <i class="fas fa-trash"></i> Clear
                    </button>
                </div>
            </div>
            <div class="notification-list" id="notification-list">
                <!-- Notifications will be rendered here -->
            </div>
        `;

        document.body.appendChild(panel);
        this.renderNotificationList();
    }

    renderNotificationUI() {
        this.updateNotificationBadge();
        this.renderNotificationList();
    }

    updateNotificationBadge() {
        const unreadCount = this.notifications.filter(n => !n.isRead).length;
        const badges = document.querySelectorAll('.notification-badge');
        
        badges.forEach(badge => {
            badge.textContent = unreadCount;
            badge.style.display = unreadCount > 0 ? 'block' : 'none';
        });
    }

    renderNotificationList() {
        const container = document.getElementById('notification-list');
        if (!container) return;

        const sortedNotifications = [...this.notifications].sort((a, b) => 
            new Date(b.timestamp) - new Date(a.timestamp)
        );

        if (sortedNotifications.length === 0) {
            container.innerHTML = `
                <div class="empty-notifications">
                    <i class="fas fa-bell-slash"></i>
                    <h4>No notifications</h4>
                    <p>You're all caught up!</p>
                </div>
            `;
            return;
        }

        const html = sortedNotifications.map(notification => `
            <div class="notification-item ${!notification.isRead ? 'unread' : 'read'}" 
                 data-notification-id="${notification.id}">
                <div class="notification-icon">
                    <i class="fas fa-${this.getNotificationIcon(notification.type)}"></i>
                </div>
                <div class="notification-content">
                    <h5 class="notification-title">${notification.title}</h5>
                    <p class="notification-message">${notification.message}</p>
                    <div class="notification-meta">
                        <span class="notification-time">${this.getTimeAgo(notification.timestamp)}</span>
                        ${notification.priority === 'high' ? '<span class="priority-badge">High</span>' : ''}
                        ${notification.orderId ? '<span class="order-badge">Order Related</span>' : ''}
                    </div>
                </div>
                ${!notification.isRead ? '<div class="unread-indicator"></div>' : ''}
            </div>
        `).join('');

        container.innerHTML = html;
    }

    viewRelatedOrder(orderId) {
        // Try to open order details in the appropriate dashboard
        if (this.userType === 'patient' && typeof medicineStore !== 'undefined') {
            medicineStore.trackOrder(orderId);
        } else if (this.userType === 'pharmacist' && typeof pharmacistOrders !== 'undefined') {
            pharmacistOrders.viewOrderDetails(orderId);
        } else if (this.userType === 'delivery' && typeof deliveryOrders !== 'undefined') {
            deliveryOrders.viewOrderDetails(orderId);
        } else {
            // Fallback: show a simple order info toast
            this.showSimpleToast(`Order ID: ${orderId}`, 'info');
        }
    }

    markAsRead(notificationId) {
        if (typeof dataManager !== 'undefined') {
            dataManager.markNotificationAsRead(notificationId);
        } else {
            // Local storage fallback
            const notification = this.notifications.find(n => n.id === notificationId);
            if (notification) {
                notification.isRead = true;
                localStorage.setItem(`notifications_${this.userId}`, JSON.stringify(this.notifications));
            }
        }
        this.loadNotifications();
        this.renderNotificationUI();
    }

    markAllAsRead() {
        this.notifications.forEach(notification => {
            if (!notification.isRead) {
                this.markAsRead(notification.id);
            }
        });
    }

    clearNotifications() {
        if (confirm('Are you sure you want to clear all notifications?')) {
            if (typeof dataManager !== 'undefined') {
                // In a real app, this would call an API to clear notifications
                this.notifications = [];
            } else {
                localStorage.removeItem(`notifications_${this.userId}`);
                this.notifications = [];
            }
            this.renderNotificationUI();
            this.showSimpleToast('All notifications cleared', 'success');
        }
    }

    // Utility functions
    getNotificationIcon(type) {
        const iconMap = {
            'order_received': 'shopping-cart',
            'order_confirmed': 'check-circle',
            'order_packed': 'box',
            'order_picked_up': 'truck',
            'out_for_delivery': 'shipping-fast',
            'order_delivered': 'check-double',
            'order_rejected': 'times-circle',
            'delivery_assigned': 'user-check',
            'payment_received': 'credit-card',
            'system': 'cog',
            'general': 'info-circle'
        };
        return iconMap[type] || 'bell';
    }

    getNotificationTypeClass(type) {
        if (type.includes('rejected') || type.includes('cancelled')) return 'error';
        if (type.includes('delivered') || type.includes('confirmed') || type.includes('completed')) return 'success';
        if (type.includes('pending') || type.includes('assigned')) return 'warning';
        return 'info';
    }

    getTimeAgo(timestamp) {
        const now = new Date();
        const time = new Date(timestamp);
        const diff = now - time;
        
        const minutes = Math.floor(diff / (1000 * 60));
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        
        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days < 7) return `${days}d ago`;
        return time.toLocaleDateString();
    }

    showSimpleToast(message, type = 'info') {
        const existingToasts = document.querySelectorAll('.simple-toast');
        existingToasts.forEach(toast => toast.remove());

        const toast = document.createElement('div');
        toast.className = `simple-toast toast-${type}`;
        toast.innerHTML = `
            <div class="toast-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;

        document.body.appendChild(toast);

        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 3000);
    }

    // Public API for creating notifications
    createNotification(notificationData) {
        if (typeof dataManager !== 'undefined') {
            return dataManager.createNotification({
                ...notificationData,
                recipientType: this.userType,
                recipientId: this.getNotificationId()
            });
        }
        
        // Local storage fallback
        const notification = {
            id: 'notif_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            ...notificationData,
            timestamp: new Date(),
            isRead: false
        };
        
        this.notifications.unshift(notification);
        localStorage.setItem(`notifications_${this.userId}`, JSON.stringify(this.notifications));
        this.showNotification(notification);
        this.renderNotificationUI();
        
        return notification;
    }

    // Settings
    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        localStorage.setItem('notification_sound', this.soundEnabled.toString());
        return this.soundEnabled;
    }

    destroy() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
        }
        this.isInitialized = false;
    }
}

// Global instance
const notificationSystem = new NotificationSystem();

// Export for global use
window.notificationSystem = notificationSystem;