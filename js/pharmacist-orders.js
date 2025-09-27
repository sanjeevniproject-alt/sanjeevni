// Pharmacist Order Management System

class PharmacistOrderManager {
    constructor() {
        this.currentUser = null;
        this.currentPharmacy = null;
        this.orders = [];
        this.notifications = [];
        this.isInitialized = false;
    }

    async init(user) {
        this.currentUser = user;
        await this.identifyPharmacy();
        this.loadOrders();
        this.loadNotifications();
        this.bindEvents();
        this.startOrderPolling();
        this.renderDashboard();
        this.isInitialized = true;
        console.log('Pharmacist Order Manager initialized for pharmacy:', this.currentPharmacy?.name);
    }

    async identifyPharmacy() {
        // In a real app, this would be stored in user profile or Firestore
        // For now, assign pharmacist to first available pharmacy
        const availablePharmacies = dataManager.pharmacies.filter(p => !p.pharmacistId);
        
        if (availablePharmacies.length > 0) {
            this.currentPharmacy = availablePharmacies[0];
            this.currentPharmacy.pharmacistId = this.currentUser.uid;
            console.log('Pharmacist assigned to:', this.currentPharmacy.name);
        } else {
            // Find pharmacy already assigned to this pharmacist
            this.currentPharmacy = dataManager.pharmacies.find(p => p.pharmacistId === this.currentUser.uid);
            if (!this.currentPharmacy) {
                // Assign to first pharmacy as fallback
                this.currentPharmacy = dataManager.pharmacies[0];
                this.currentPharmacy.pharmacistId = this.currentUser.uid;
            }
        }
    }

    loadOrders() {
        this.orders = dataManager.getOrdersByPharmacy(this.currentPharmacy.id);
        this.updateOrderStats();
    }

    loadNotifications() {
        this.notifications = dataManager.getNotificationsForUser('pharmacist', this.currentPharmacy.id);
        this.updateNotificationBadge();
    }

    bindEvents() {
        // Order action buttons will be bound dynamically when orders are rendered
        
        // Tab switching for order management
        document.querySelectorAll('.order-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabType = e.target.getAttribute('data-tab');
                this.switchOrderTab(tabType);
            });
        });

        // Search and filter functionality
        const orderSearchInput = document.getElementById('order-search-input');
        if (orderSearchInput) {
            orderSearchInput.addEventListener('input', (e) => {
                this.debounceOrderSearch(e.target.value, 300);
            });
        }
    }

    renderDashboard() {
        this.updatePharmacyInfo();
        this.renderOrderStats();
        this.renderPendingOrders();
        this.renderOrderManagement();
        this.renderNotifications();
    }

    updatePharmacyInfo() {
        // Update pharmacy name and details in UI
        const pharmacyNameElements = document.querySelectorAll('.pharmacy-name');
        pharmacyNameElements.forEach(el => {
            el.textContent = this.currentPharmacy.name;
        });

        const pharmacyAddressElements = document.querySelectorAll('.pharmacy-address');
        pharmacyAddressElements.forEach(el => {
            el.textContent = this.currentPharmacy.address;
        });
    }

    renderOrderStats() {
        const stats = dataManager.getPharmacyOrderStats(this.currentPharmacy.id);
        
        // Update stat cards
        const totalOrdersEl = document.getElementById('total-orders');
        const pendingOrdersEl = document.getElementById('pending-orders');
        const todayOrdersEl = document.getElementById('today-orders');
        const totalRevenueEl = document.getElementById('total-revenue');

        if (totalOrdersEl) totalOrdersEl.textContent = stats.totalOrders;
        if (pendingOrdersEl) pendingOrdersEl.textContent = stats.pendingOrders;
        if (todayOrdersEl) todayOrdersEl.textContent = stats.todayOrders;
        if (totalRevenueEl) totalRevenueEl.textContent = `₹${stats.totalRevenue}`;
    }

    renderPendingOrders() {
        const pendingOrders = this.orders.filter(order => order.status === ORDER_STATUS.PENDING);
        const container = document.getElementById('pending-orders-list');
        
        if (!container) return;

        if (pendingOrders.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <h4>No pending orders</h4>
                    <p>All orders have been processed!</p>
                </div>
            `;
            return;
        }

        const html = pendingOrders.map(order => `
            <div class="order-card pending" data-order-id="${order.id}">
                <div class="order-header">
                    <div class="order-id">#${order.id.split('_')[1]}</div>
                    <div class="order-time">${this.getTimeAgo(order.timestamps.created)}</div>
                    <div class="order-priority ${this.getOrderPriority(order)}">
                        ${this.getOrderPriority(order).toUpperCase()}
                    </div>
                </div>
                
                <div class="order-customer">
                    <div class="customer-info">
                        <h4>${order.patientName}</h4>
                        <p><i class="fas fa-phone"></i> ${order.patientPhone}</p>
                        <p><i class="fas fa-map-marker-alt"></i> ${order.deliveryAddress.substring(0, 50)}...</p>
                    </div>
                </div>
                
                <div class="order-items">
                    <h5>Items (${order.items.length})</h5>
                    ${order.items.slice(0, 2).map(item => `
                        <div class="order-item">
                            <span class="item-name">${item.medicineName}</span>
                            <span class="item-quantity">× ${item.quantity}</span>
                            <span class="item-price">₹${item.total}</span>
                        </div>
                    `).join('')}
                    ${order.items.length > 2 ? 
                        `<div class="more-items">+${order.items.length - 2} more items</div>` : ''
                    }
                </div>
                
                <div class="order-payment">
                    <div class="payment-method">
                        <i class="fas fa-${order.paymentMethod === 'cod' ? 'money-bill-wave' : 'credit-card'}"></i>
                        ${order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}
                    </div>
                    <div class="order-total">
                        <strong>Total: ₹${order.grandTotal}</strong>
                    </div>
                </div>
                
                <div class="order-actions">
                    <button class="btn-success" onclick="pharmacistOrders.confirmOrder('${order.id}')">
                        <i class="fas fa-check"></i> Confirm
                    </button>
                    <button class="btn-outline" onclick="pharmacistOrders.viewOrderDetails('${order.id}')">
                        <i class="fas fa-eye"></i> Details
                    </button>
                    <button class="btn-danger" onclick="pharmacistOrders.rejectOrder('${order.id}')">
                        <i class="fas fa-times"></i> Reject
                    </button>
                </div>
                
                ${order.notes ? 
                    `<div class="order-notes">
                        <i class="fas fa-sticky-note"></i>
                        <span>${order.notes}</span>
                    </div>` : ''
                }
            </div>
        `).join('');

        container.innerHTML = html;
    }

    renderOrderManagement() {
        // This will be called when the orders section is active
        const confirmedOrders = this.orders.filter(order => 
            [ORDER_STATUS.CONFIRMED, ORDER_STATUS.PACKED].includes(order.status)
        );

        const container = document.getElementById('order-management-list');
        if (!container) return;

        if (confirmedOrders.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-box"></i>
                    <h4>No orders to process</h4>
                    <p>Confirmed orders will appear here for packing</p>
                </div>
            `;
            return;
        }

        const html = confirmedOrders.map(order => `
            <div class="order-card processing" data-order-id="${order.id}">
                <div class="order-header">
                    <div class="order-id">#${order.id.split('_')[1]}</div>
                    <div class="order-status status-${order.status}">
                        ${this.getStatusText(order.status)}
                    </div>
                </div>
                
                <div class="order-info">
                    <div class="customer-name">
                        <i class="fas fa-user"></i> ${order.patientName}
                    </div>
                    <div class="order-time">
                        <i class="fas fa-clock"></i> ${this.getTimeAgo(order.timestamps.created)}
                    </div>
                    <div class="order-total">
                        <i class="fas fa-rupee-sign"></i> ₹${order.grandTotal}
                    </div>
                </div>
                
                <div class="packing-checklist">
                    <h5>Packing Checklist</h5>
                    ${order.items.map((item, index) => `
                        <div class="checklist-item">
                            <input type="checkbox" 
                                   id="item_${order.id}_${index}" 
                                   ${order.status === ORDER_STATUS.PACKED ? 'checked disabled' : ''}
                                   onchange="pharmacistOrders.updatePackingProgress('${order.id}')">
                            <label for="item_${order.id}_${index}">
                                ${item.medicineName} × ${item.quantity}
                                <span class="item-price">₹${item.total}</span>
                            </label>
                        </div>
                    `).join('')}
                </div>
                
                <div class="order-actions">
                    ${order.status === ORDER_STATUS.CONFIRMED ?
                        `<button class="btn-primary" onclick="pharmacistOrders.markAsPacked('${order.id}')">
                            <i class="fas fa-box"></i> Mark as Packed
                        </button>` :
                        `<button class="btn-success" disabled>
                            <i class="fas fa-check"></i> Packed & Ready
                        </button>`
                    }
                    <button class="btn-outline" onclick="pharmacistOrders.viewOrderDetails('${order.id}')">
                        <i class="fas fa-eye"></i> Details
                    </button>
                    <button class="btn-secondary" onclick="pharmacistOrders.callCustomer('${order.patientPhone}')">
                        <i class="fas fa-phone"></i> Call
                    </button>
                </div>
            </div>
        `).join('');

        container.innerHTML = html;
    }

    renderNotifications() {
        const container = document.getElementById('pharmacist-notifications');
        if (!container) return;

        const recentNotifications = this.notifications.slice(0, 5);

        if (recentNotifications.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-bell-slash"></i>
                    <h4>No new notifications</h4>
                </div>
            `;
            return;
        }

        const html = recentNotifications.map(notif => `
            <div class="notification-item ${!notif.isRead ? 'unread' : ''}" 
                 data-notification-id="${notif.id}"
                 onclick="pharmacistOrders.markNotificationRead('${notif.id}')">
                <div class="notification-icon">
                    <i class="fas fa-${this.getNotificationIcon(notif.type)}"></i>
                </div>
                <div class="notification-content">
                    <h5>${notif.title}</h5>
                    <p>${notif.message}</p>
                    <span class="notification-time">${this.getTimeAgo(notif.timestamp)}</span>
                </div>
            </div>
        `).join('');

        container.innerHTML = html;
    }

    // Order management actions
    confirmOrder(orderId) {
        const order = dataManager.getOrderById(orderId);
        if (!order) return;

        // Check medicine availability (simplified)
        const unavailableItems = [];
        order.items.forEach(item => {
            const medicine = dataManager.getMedicineById(item.medicineId);
            if (!medicine || !medicine.inStock || medicine.stockQuantity < item.quantity) {
                unavailableItems.push(item);
            }
        });

        if (unavailableItems.length > 0) {
            this.showOrderUnavailableModal(order, unavailableItems);
            return;
        }

        // Confirm order
        dataManager.updateOrderStatus(orderId, ORDER_STATUS.CONFIRMED, this.currentUser.uid);
        this.loadOrders();
        this.renderDashboard();
        this.showToast('Order confirmed successfully!', 'success');
    }

    rejectOrder(orderId) {
        const order = dataManager.getOrderById(orderId);
        if (!order) return;

        const reason = prompt('Please provide a reason for rejection (optional):');
        
        if (confirm('Are you sure you want to reject this order?')) {
            dataManager.updateOrderStatus(orderId, ORDER_STATUS.CANCELLED, this.currentUser.uid);
            
            // Create notification for patient
            dataManager.createNotification({
                type: 'order_rejected',
                recipientType: 'patient',
                recipientId: order.patientId,
                title: 'Order Rejected',
                message: `Your order #${orderId} has been rejected by pharmacy. ${reason ? 'Reason: ' + reason : ''}`,
                orderId: orderId,
                priority: 'high'
            });

            this.loadOrders();
            this.renderDashboard();
            this.showToast('Order rejected', 'warning');
        }
    }

    markAsPacked(orderId) {
        // Check if all items are checked in the packing checklist
        const checkboxes = document.querySelectorAll(`input[id^="item_${orderId}_"]`);
        const allChecked = Array.from(checkboxes).every(checkbox => checkbox.checked);

        if (!allChecked) {
            this.showToast('Please complete the packing checklist', 'warning');
            return;
        }

        dataManager.updateOrderStatus(orderId, ORDER_STATUS.PACKED, this.currentUser.uid);
        this.loadOrders();
        this.renderDashboard();
        this.showToast('Order marked as packed and ready for pickup!', 'success');
    }

    updatePackingProgress(orderId) {
        const checkboxes = document.querySelectorAll(`input[id^="item_${orderId}_"]`);
        const checkedCount = Array.from(checkboxes).filter(cb => cb.checked).length;
        const totalCount = checkboxes.length;
        
        // Update progress indicator if exists
        const progressEl = document.getElementById(`progress_${orderId}`);
        if (progressEl) {
            const percentage = (checkedCount / totalCount) * 100;
            progressEl.style.width = `${percentage}%`;
        }
    }

    viewOrderDetails(orderId) {
        const order = dataManager.getOrderById(orderId);
        if (!order) return;

        const modalContent = `
            <div class="order-detail-modal">
                <div class="order-detail-header">
                    <div class="order-info">
                        <h2>Order #${order.id.split('_')[1]}</h2>
                        <div class="order-status status-${order.status}">
                            ${this.getStatusText(order.status)}
                        </div>
                    </div>
                    <div class="order-meta">
                        <p><strong>Order Time:</strong> ${new Date(order.timestamps.created).toLocaleString()}</p>
                        <p><strong>Payment:</strong> ${order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}</p>
                    </div>
                </div>
                
                <div class="customer-details">
                    <h3><i class="fas fa-user"></i> Customer Details</h3>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <label>Name:</label>
                            <span>${order.patientName}</span>
                        </div>
                        <div class="detail-item">
                            <label>Phone:</label>
                            <span>${order.patientPhone}</span>
                        </div>
                        <div class="detail-item">
                            <label>Address:</label>
                            <span>${order.deliveryAddress}</span>
                        </div>
                    </div>
                </div>
                
                <div class="order-items-detail">
                    <h3><i class="fas fa-pills"></i> Ordered Items (${order.items.length})</h3>
                    <div class="items-table">
                        <div class="table-header">
                            <span>Medicine</span>
                            <span>Quantity</span>
                            <span>Price</span>
                            <span>Total</span>
                        </div>
                        ${order.items.map(item => `
                            <div class="table-row">
                                <span class="item-name">${item.medicineName}</span>
                                <span class="item-quantity">${item.quantity}</span>
                                <span class="item-price">₹${item.price}</span>
                                <span class="item-total">₹${item.total}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="order-summary">
                    <div class="summary-row">
                        <span>Subtotal:</span>
                        <span>₹${order.totalAmount}</span>
                    </div>
                    <div class="summary-row">
                        <span>Delivery Fee:</span>
                        <span>₹${order.deliveryFee}</span>
                    </div>
                    <div class="summary-row total">
                        <span>Grand Total:</span>
                        <span>₹${order.grandTotal}</span>
                    </div>
                </div>
                
                ${order.notes ? 
                    `<div class="order-notes-detail">
                        <h3><i class="fas fa-sticky-note"></i> Special Instructions</h3>
                        <p>${order.notes}</p>
                    </div>` : ''
                }
                
                <div class="order-actions">
                    <button class="btn-secondary" onclick="pharmacistOrders.closeModal()">Close</button>
                    <button class="btn-outline" onclick="pharmacistOrders.callCustomer('${order.patientPhone}')">
                        <i class="fas fa-phone"></i> Call Customer
                    </button>
                    ${order.status === ORDER_STATUS.PENDING ? 
                        `<button class="btn-success" onclick="pharmacistOrders.confirmOrder('${order.id}'); pharmacistOrders.closeModal();">
                            <i class="fas fa-check"></i> Confirm Order
                        </button>` : ''
                    }
                    ${order.status === ORDER_STATUS.CONFIRMED ? 
                        `<button class="btn-primary" onclick="pharmacistOrders.markAsPacked('${order.id}'); pharmacistOrders.closeModal();">
                            <i class="fas fa-box"></i> Mark as Packed
                        </button>` : ''
                    }
                </div>
            </div>
        `;

        this.showModal('Order Details', modalContent, 'large');
    }

    showOrderUnavailableModal(order, unavailableItems) {
        const modalContent = `
            <div class="order-unavailable-modal">
                <div class="unavailable-header">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Items Not Available</h3>
                    <p>Some items in order #${order.id.split('_')[1]} are not available</p>
                </div>
                
                <div class="unavailable-items">
                    <h4>Unavailable Items:</h4>
                    ${unavailableItems.map(item => `
                        <div class="unavailable-item">
                            <span class="item-name">${item.medicineName}</span>
                            <span class="item-quantity">Qty: ${item.quantity}</span>
                            <span class="unavailable-reason">Out of stock</span>
                        </div>
                    `).join('')}
                </div>
                
                <div class="available-items">
                    <h4>Available Items:</h4>
                    ${order.items.filter(item => !unavailableItems.includes(item)).map(item => `
                        <div class="available-item">
                            <span class="item-name">${item.medicineName}</span>
                            <span class="item-quantity">Qty: ${item.quantity}</span>
                            <span class="available-badge">✓ Available</span>
                        </div>
                    `).join('')}
                </div>
                
                <div class="unavailable-actions">
                    <button class="btn-secondary" onclick="pharmacistOrders.closeModal()">Cancel</button>
                    <button class="btn-warning" onclick="pharmacistOrders.confirmPartialOrder('${order.id}')">
                        Confirm Available Items Only
                    </button>
                    <button class="btn-danger" onclick="pharmacistOrders.rejectOrder('${order.id}'); pharmacistOrders.closeModal();">
                        Reject Entire Order
                    </button>
                </div>
            </div>
        `;

        this.showModal('Order Availability Check', modalContent);
    }

    confirmPartialOrder(orderId) {
        // This would handle partial order confirmation
        // For now, just confirm the order (in real app, would modify order items)
        this.confirmOrder(orderId);
        this.closeModal();
    }

    callCustomer(phoneNumber) {
        if (confirm(`Call ${phoneNumber}?`)) {
            window.open(`tel:${phoneNumber}`);
        }
    }

    markNotificationRead(notificationId) {
        dataManager.markNotificationAsRead(notificationId);
        this.loadNotifications();
        this.renderNotifications();
    }

    switchOrderTab(tabType) {
        // Update active tab
        document.querySelectorAll('.order-tab').forEach(tab => {
            tab.classList.remove('active');
            if (tab.getAttribute('data-tab') === tabType) {
                tab.classList.add('active');
            }
        });

        // Show corresponding content
        document.querySelectorAll('.order-content').forEach(content => {
            content.style.display = 'none';
        });
        
        const targetContent = document.getElementById(`${tabType}-orders`);
        if (targetContent) {
            targetContent.style.display = 'block';
        }

        // Render appropriate content
        switch (tabType) {
            case 'pending':
                this.renderPendingOrders();
                break;
            case 'processing':
                this.renderOrderManagement();
                break;
            case 'completed':
                this.renderCompletedOrders();
                break;
        }
    }

    renderCompletedOrders() {
        const completedOrders = this.orders.filter(order => 
            [ORDER_STATUS.DELIVERED, ORDER_STATUS.CANCELLED].includes(order.status)
        );

        const container = document.getElementById('completed-orders-list');
        if (!container) return;

        if (completedOrders.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-check-circle"></i>
                    <h4>No completed orders</h4>
                    <p>Completed orders will appear here</p>
                </div>
            `;
            return;
        }

        const html = completedOrders.map(order => `
            <div class="order-card completed" data-order-id="${order.id}">
                <div class="order-header">
                    <div class="order-id">#${order.id.split('_')[1]}</div>
                    <div class="order-status status-${order.status}">
                        ${this.getStatusText(order.status)}
                    </div>
                </div>
                
                <div class="order-summary">
                    <div class="customer-name">${order.patientName}</div>
                    <div class="order-total">₹${order.grandTotal}</div>
                    <div class="completion-date">
                        ${new Date(order.timestamps.delivered || order.timestamps.created).toLocaleDateString()}
                    </div>
                </div>
                
                <div class="order-actions">
                    <button class="btn-outline btn-small" onclick="pharmacistOrders.viewOrderDetails('${order.id}')">
                        <i class="fas fa-eye"></i> View Details
                    </button>
                </div>
            </div>
        `).join('');

        container.innerHTML = html;
    }

    startOrderPolling() {
        // Poll for new orders every 30 seconds
        setInterval(() => {
            const previousOrderCount = this.orders.length;
            this.loadOrders();
            
            if (this.orders.length > previousOrderCount) {
                // New order received
                this.renderDashboard();
                this.showToast('New order received!', 'info');
                
                // Play notification sound
                try {
                    const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+PyvmEcAjOB0fS/bywFJonM6tNsKgUZcLzt2I4+CQxOp+Pyt2MeChqIz/LXeDEM');
                    audio.play().catch(() => {
                        console.log('Could not play notification sound');
                    });
                } catch (e) {
                    console.log('Audio not supported');
                }
            }
        }, 30000);
    }

    debounceOrderSearch(query, delay) {
        clearTimeout(this.searchTimeout);
        this.searchTimeout = setTimeout(() => {
            this.searchOrders(query);
        }, delay);
    }

    searchOrders(query) {
        if (!query) {
            this.renderDashboard();
            return;
        }

        const filteredOrders = this.orders.filter(order => 
            order.id.toLowerCase().includes(query.toLowerCase()) ||
            order.patientName.toLowerCase().includes(query.toLowerCase()) ||
            order.patientPhone.includes(query) ||
            order.items.some(item => item.medicineName.toLowerCase().includes(query.toLowerCase()))
        );

        this.renderFilteredOrders(filteredOrders);
    }

    renderFilteredOrders(filteredOrders) {
        // This would render filtered orders in search results
        // Implementation similar to renderPendingOrders but with filtered data
        console.log('Filtered orders:', filteredOrders);
    }

    updateOrderStats() {
        const stats = dataManager.getPharmacyOrderStats(this.currentPharmacy.id);
        this.renderOrderStats();
    }

    updateNotificationBadge() {
        const unreadCount = this.notifications.filter(n => !n.isRead).length;
        const badges = document.querySelectorAll('.notification-badge');
        
        badges.forEach(badge => {
            badge.textContent = unreadCount;
            badge.style.display = unreadCount > 0 ? 'block' : 'none';
        });
    }

    // Utility functions
    getTimeAgo(date) {
        const now = new Date();
        const diff = now - new Date(date);
        const minutes = Math.floor(diff / (1000 * 60));
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        
        if (minutes < 60) {
            return `${minutes} min ago`;
        } else if (hours < 24) {
            return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        } else {
            return `${days} day${days > 1 ? 's' : ''} ago`;
        }
    }

    getStatusText(status) {
        const statusMap = {
            [ORDER_STATUS.PENDING]: 'Pending',
            [ORDER_STATUS.CONFIRMED]: 'Confirmed',
            [ORDER_STATUS.PACKED]: 'Packed',
            [ORDER_STATUS.PICKED_UP]: 'Picked Up',
            [ORDER_STATUS.OUT_FOR_DELIVERY]: 'Out for Delivery',
            [ORDER_STATUS.DELIVERED]: 'Delivered',
            [ORDER_STATUS.CANCELLED]: 'Cancelled'
        };
        return statusMap[status] || status;
    }

    getOrderPriority(order) {
        const timeDiff = new Date() - new Date(order.timestamps.created);
        const hours = timeDiff / (1000 * 60 * 60);
        
        if (hours > 2) return 'urgent';
        if (hours > 1) return 'high';
        return 'normal';
    }

    getNotificationIcon(type) {
        const iconMap = {
            'order_received': 'shopping-cart',
            'order_confirmed': 'check-circle',
            'order_packed': 'box',
            'delivery_assigned': 'truck'
        };
        return iconMap[type] || 'bell';
    }

    // Modal system
    showModal(title, content, size = 'normal') {
        this.closeModal();

        const modal = document.createElement('div');
        modal.className = `modal-overlay ${size}`;
        modal.id = 'pharmacist-modal';
        
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="modal-close" onclick="pharmacistOrders.closeModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeModal();
            }
        });

        document.addEventListener('keydown', this.handleModalEscape);
    }

    closeModal() {
        const modal = document.getElementById('pharmacist-modal');
        if (modal) {
            modal.remove();
        }
        document.removeEventListener('keydown', this.handleModalEscape);
    }

    handleModalEscape = (e) => {
        if (e.key === 'Escape') {
            this.closeModal();
        }
    }

    showToast(message, type = 'info') {
        const existingToasts = document.querySelectorAll('.pharmacist-toast');
        existingToasts.forEach(toast => toast.remove());

        const toast = document.createElement('div');
        toast.className = `pharmacist-toast toast-${type}`;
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
}

// Global instance
const pharmacistOrders = new PharmacistOrderManager();

// Export for global use
window.pharmacistOrders = pharmacistOrders;