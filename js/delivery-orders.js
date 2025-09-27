// Delivery Order Management System for Medicine Deliveries

class DeliveryOrderManager {
    constructor() {
        this.currentUser = null;
        this.currentDeliveryPartnerId = null;
        this.assignedOrders = [];
        this.currentDelivery = null;
        this.isOnline = true;
        this.currentLocation = null;
        this.isInitialized = false;
        this.orderPollingInterval = null;
    }

    async init(user) {
        this.currentUser = user;
        this.currentDeliveryPartnerId = user.uid;
        await this.loadAssignedOrders();
        this.bindEvents();
        this.initializeLocationServices();
        this.startOrderPolling();
        this.renderDeliveryDashboard();
        this.isInitialized = true;
        console.log('Delivery Order Manager initialized for partner:', user.uid);
    }

    async loadAssignedOrders() {
        // Load orders assigned to this delivery partner
        this.assignedOrders = dataManager.getOrdersByDeliveryPerson(this.currentDeliveryPartnerId);
        
        // Find current active delivery
        this.currentDelivery = this.assignedOrders.find(order => 
            [ORDER_STATUS.PICKED_UP, ORDER_STATUS.OUT_FOR_DELIVERY].includes(order.status)
        );

        console.log('Loaded assigned orders:', this.assignedOrders.length);
        this.updateDeliveryStats();
    }

    bindEvents() {
        // Order action buttons
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-action="accept-delivery"]')) {
                const orderId = e.target.getAttribute('data-order-id');
                this.acceptDelivery(orderId);
            } else if (e.target.matches('[data-action="pickup-order"]')) {
                const orderId = e.target.getAttribute('data-order-id');
                this.pickupOrder(orderId);
            } else if (e.target.matches('[data-action="start-delivery"]')) {
                const orderId = e.target.getAttribute('data-order-id');
                this.startDelivery(orderId);
            } else if (e.target.matches('[data-action="complete-delivery"]')) {
                const orderId = e.target.getAttribute('data-order-id');
                this.completeDelivery(orderId);
            } else if (e.target.matches('[data-action="view-order"]')) {
                const orderId = e.target.getAttribute('data-order-id');
                this.viewOrderDetails(orderId);
            } else if (e.target.matches('[data-action="call-customer"]')) {
                const phone = e.target.getAttribute('data-phone');
                this.callCustomer(phone);
            } else if (e.target.matches('[data-action="navigate"]')) {
                const orderId = e.target.getAttribute('data-order-id');
                this.navigateToLocation(orderId);
            }
        });

        // Online/Offline toggle
        const statusToggleBtn = document.getElementById('status-toggle');
        if (statusToggleBtn) {
            statusToggleBtn.addEventListener('click', () => {
                this.toggleOnlineStatus();
            });
        }
    }

    initializeLocationServices() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    this.currentLocation = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                        accuracy: position.coords.accuracy,
                        timestamp: Date.now()
                    };
                    console.log('Location updated:', this.currentLocation);
                },
                (error) => {
                    console.warn('Geolocation error:', error);
                    // Default to Chandigarh
                    this.currentLocation = { lat: 30.7333, lng: 76.7794 };
                }
            );

            // Update location periodically
            setInterval(() => {
                if (this.isOnline) {
                    navigator.geolocation.getCurrentPosition(
                        (position) => {
                            this.currentLocation = {
                                lat: position.coords.latitude,
                                lng: position.coords.longitude,
                                accuracy: position.coords.accuracy,
                                timestamp: Date.now()
                            };
                        },
                        (error) => console.warn('Location update failed:', error)
                    );
                }
            }, 30000); // Update every 30 seconds
        }
    }

    renderDeliveryDashboard() {
        this.renderCurrentDelivery();
        this.renderAvailableOrders();
        this.renderDeliveryHistory();
        this.updateOnlineStatus();
    }

    renderCurrentDelivery() {
        const container = document.getElementById('current-delivery-card');
        const section = document.getElementById('current-delivery-section');
        
        if (!container) return;

        if (!this.currentDelivery) {
            if (section) section.style.display = 'none';
            return;
        }

        if (section) section.style.display = 'block';

        const order = this.currentDelivery;
        const pharmacy = dataManager.getPharmacyById(order.pharmacyId);
        
        // Determine current destination based on order status
        const isPickedUp = order.status === ORDER_STATUS.PICKED_UP || order.status === ORDER_STATUS.OUT_FOR_DELIVERY;
        const destination = isPickedUp ? order.deliveryAddress : pharmacy?.address;
        const destinationName = isPickedUp ? order.patientName : pharmacy?.name;
        const actionText = isPickedUp ? 'Deliver to Customer' : 'Pickup from Pharmacy';
        const statusText = isPickedUp ? 'Out for Delivery' : 'Ready for Pickup';

        const timeElapsed = Math.floor((Date.now() - new Date(order.timestamps.created)) / (1000 * 60));
        
        container.innerHTML = `
            <div class="delivery-status ${order.status}">
                <i class="fas fa-${isPickedUp ? 'shipping-fast' : 'store'}"></i>
                <span>${statusText}</span>
            </div>
            
            <div class="delivery-info">
                <div class="info-row">
                    <div class="info-label">
                        <i class="fas fa-hashtag"></i>
                        Order ID
                    </div>
                    <div class="info-value">#${order.id.split('_')[1]}</div>
                </div>
                
                <div class="info-row">
                    <div class="info-label">
                        <i class="fas fa-${isPickedUp ? 'user' : 'store'}"></i>
                        ${isPickedUp ? 'Customer' : 'Pharmacy'}
                    </div>
                    <div class="info-value">${destinationName}</div>
                </div>
                
                <div class="info-row">
                    <div class="info-label">
                        <i class="fas fa-map-marker-alt"></i>
                        ${isPickedUp ? 'Delivery' : 'Pickup'} Address
                    </div>
                    <div class="info-value">${destination}</div>
                </div>
                
                <div class="info-row">
                    <div class="info-label">
                        <i class="fas fa-pills"></i>
                        Items
                    </div>
                    <div class="info-value">${order.items.length} medicine${order.items.length > 1 ? 's' : ''}</div>
                </div>
                
                <div class="info-row">
                    <div class="info-label">
                        <i class="fas fa-rupee-sign"></i>
                        ${order.paymentMethod === 'cod' ? 'Cash to Collect' : 'Order Value'}
                    </div>
                    <div class="info-value">₹${order.grandTotal}</div>
                </div>
                
                <div class="info-row">
                    <div class="info-label">
                        <i class="fas fa-clock"></i>
                        Time Elapsed
                    </div>
                    <div class="info-value">${timeElapsed} min</div>
                </div>
            </div>
            
            <div class="delivery-actions">
                <button class="btn-primary" data-action="navigate" data-order-id="${order.id}">
                    <i class="fas fa-directions"></i> Navigate
                </button>
                <button class="btn-secondary" data-action="call-customer" data-phone="${isPickedUp ? order.patientPhone : pharmacy?.phone}">
                    <i class="fas fa-phone"></i> Call ${isPickedUp ? 'Customer' : 'Pharmacy'}
                </button>
                ${isPickedUp ? 
                    `<button class="btn-success" data-action="complete-delivery" data-order-id="${order.id}">
                        <i class="fas fa-check"></i> Mark Delivered
                    </button>` :
                    `<button class="btn-success" data-action="pickup-order" data-order-id="${order.id}">
                        <i class="fas fa-box"></i> Pickup Order
                    </button>`
                }
            </div>
        `;
    }

    renderAvailableOrders() {
        const availableOrders = this.assignedOrders.filter(order => 
            order.status === ORDER_STATUS.PACKED && !this.currentDelivery
        );

        const container = document.getElementById('pending-orders-list');
        if (!container) return;

        if (availableOrders.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <h4>No orders available</h4>
                    <p>${this.currentDelivery ? 'Complete current delivery to receive new orders' : 'New delivery requests will appear here'}</p>
                </div>
            `;
            return;
        }

        const html = availableOrders.map(order => {
            const pharmacy = dataManager.getPharmacyById(order.pharmacyId);
            const distance = this.calculateDistance(pharmacy?.coordinates);
            const timeAgo = this.getTimeAgo(order.timestamps.created);

            return `
                <div class="order-card available" data-order-id="${order.id}">
                    <div class="order-header">
                        <div class="order-id">#${order.id.split('_')[1]}</div>
                        <div class="order-priority">
                            <i class="fas fa-clock"></i> ${timeAgo}
                        </div>
                    </div>
                    
                    <div class="pickup-info">
                        <h4><i class="fas fa-store"></i> Pickup from ${pharmacy?.name}</h4>
                        <p><i class="fas fa-map-marker-alt"></i> ${pharmacy?.address}</p>
                        <p><i class="fas fa-route"></i> ~${distance} km away</p>
                    </div>
                    
                    <div class="delivery-info">
                        <h4><i class="fas fa-user"></i> Deliver to ${order.patientName}</h4>
                        <p><i class="fas fa-map-marker-alt"></i> ${order.deliveryAddress.substring(0, 50)}...</p>
                        <p><i class="fas fa-phone"></i> ${order.patientPhone}</p>
                    </div>
                    
                    <div class="order-items-summary">
                        <span><i class="fas fa-pills"></i> ${order.items.length} item${order.items.length > 1 ? 's' : ''}</span>
                        <span><i class="fas fa-rupee-sign"></i> ₹${order.grandTotal}</span>
                        <span><i class="fas fa-${order.paymentMethod === 'cod' ? 'money-bill-wave' : 'credit-card'}"></i> ${order.paymentMethod === 'cod' ? 'COD' : 'Paid'}</span>
                    </div>
                    
                    <div class="order-actions">
                        <button class="btn-primary" data-action="accept-delivery" data-order-id="${order.id}">
                            <i class="fas fa-check"></i> Accept Delivery
                        </button>
                        <button class="btn-outline" data-action="view-order" data-order-id="${order.id}">
                            <i class="fas fa-eye"></i> View Details
                        </button>
                    </div>
                    
                    ${order.notes ? 
                        `<div class="order-notes">
                            <i class="fas fa-sticky-note"></i>
                            <small>${order.notes}</small>
                        </div>` : ''
                    }
                </div>
            `;
        }).join('');

        container.innerHTML = html;
    }

    renderDeliveryHistory() {
        const completedOrders = this.assignedOrders.filter(order => 
            [ORDER_STATUS.DELIVERED, ORDER_STATUS.CANCELLED].includes(order.status)
        ).slice(0, 5);

        const container = document.getElementById('delivery-history-list');
        if (!container) return;

        if (completedOrders.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-history"></i>
                    <h4>No delivery history</h4>
                    <p>Your completed deliveries will appear here</p>
                </div>
            `;
            return;
        }

        const html = completedOrders.map(order => {
            const pharmacy = dataManager.getPharmacyById(order.pharmacyId);
            const completedDate = order.timestamps.delivered || order.timestamps.created;

            return `
                <div class="history-card ${order.status}">
                    <div class="history-header">
                        <div class="order-id">#${order.id.split('_')[1]}</div>
                        <div class="order-status status-${order.status}">
                            ${order.status === ORDER_STATUS.DELIVERED ? 'Delivered' : 'Cancelled'}
                        </div>
                    </div>
                    
                    <div class="history-info">
                        <p><strong>${pharmacy?.name}</strong> → <strong>${order.patientName}</strong></p>
                        <p><i class="fas fa-calendar"></i> ${new Date(completedDate).toLocaleDateString()}</p>
                        <p><i class="fas fa-rupee-sign"></i> ₹${order.grandTotal}</p>
                    </div>
                    
                    <button class="btn-outline btn-small" data-action="view-order" data-order-id="${order.id}">
                        <i class="fas fa-eye"></i> Details
                    </button>
                </div>
            `;
        }).join('');

        container.innerHTML = html;
    }

    // Order Actions
    acceptDelivery(orderId) {
        if (this.currentDelivery) {
            this.showToast('Complete your current delivery first', 'warning');
            return;
        }

        const order = dataManager.getOrderById(orderId);
        if (!order) return;

        // Update order to show it's accepted by delivery partner
        this.currentDelivery = order;
        this.showToast('Delivery accepted! Navigate to pickup location.', 'success');
        this.renderDeliveryDashboard();
    }

    pickupOrder(orderId) {
        const order = dataManager.getOrderById(orderId);
        if (!order) return;

        if (confirm('Confirm that you have picked up all items from the pharmacy?')) {
            // Update order status to picked up
            dataManager.updateOrderStatus(orderId, ORDER_STATUS.PICKED_UP, this.currentDeliveryPartnerId);
            
            this.loadAssignedOrders();
            this.renderDeliveryDashboard();
            this.showToast('Order picked up! Navigate to customer location.', 'success');
        }
    }

    startDelivery(orderId) {
        const order = dataManager.getOrderById(orderId);
        if (!order) return;

        // Update order status to out for delivery
        dataManager.updateOrderStatus(orderId, ORDER_STATUS.OUT_FOR_DELIVERY, this.currentDeliveryPartnerId);
        
        this.loadAssignedOrders();
        this.renderDeliveryDashboard();
        this.showToast('Delivery started!', 'success');
    }

    completeDelivery(orderId) {
        const order = dataManager.getOrderById(orderId);
        if (!order) return;

        const deliveryConfirmModal = `
            <div class="delivery-confirmation">
                <div class="confirmation-header">
                    <i class="fas fa-check-circle"></i>
                    <h3>Confirm Delivery</h3>
                    <p>Order #${order.id.split('_')[1]} to ${order.patientName}</p>
                </div>
                
                <div class="delivery-summary">
                    <div class="summary-row">
                        <span>Items delivered:</span>
                        <span>${order.items.length} medicine${order.items.length > 1 ? 's' : ''}</span>
                    </div>
                    <div class="summary-row">
                        <span>Payment method:</span>
                        <span>${order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}</span>
                    </div>
                    ${order.paymentMethod === 'cod' ? 
                        `<div class="summary-row total">
                            <span>Cash collected:</span>
                            <span>₹${order.grandTotal}</span>
                        </div>` : ''
                    }
                </div>
                
                <div class="confirmation-actions">
                    <button class="btn-secondary" onclick="deliveryOrders.closeModal()">Cancel</button>
                    <button class="btn-success" onclick="deliveryOrders.confirmDeliveryCompletion('${orderId}')">
                        <i class="fas fa-check"></i> Confirm Delivery
                    </button>
                </div>
            </div>
        `;

        this.showModal('Delivery Confirmation', deliveryConfirmModal);
    }

    confirmDeliveryCompletion(orderId) {
        // Mark order as delivered
        dataManager.updateOrderStatus(orderId, ORDER_STATUS.DELIVERED, this.currentDeliveryPartnerId);
        
        // Update earnings and stats
        const order = dataManager.getOrderById(orderId);
        if (order) {
            const deliveryEarning = Math.max(order.deliveryFee, 20); // Minimum ₹20 per delivery
            this.updateDeliveryStats(deliveryEarning);
        }

        this.currentDelivery = null;
        this.loadAssignedOrders();
        this.renderDeliveryDashboard();
        this.closeModal();
        
        this.showToast('Delivery completed successfully! ✅', 'success');
    }

    viewOrderDetails(orderId) {
        const order = dataManager.getOrderById(orderId);
        if (!order) return;

        const pharmacy = dataManager.getPharmacyById(order.pharmacyId);
        const statusSteps = [
            { key: 'created', label: 'Order Placed', status: ORDER_STATUS.PENDING },
            { key: 'confirmed', label: 'Confirmed', status: ORDER_STATUS.CONFIRMED },
            { key: 'packed', label: 'Packed', status: ORDER_STATUS.PACKED },
            { key: 'picked_up', label: 'Picked Up', status: ORDER_STATUS.PICKED_UP },
            { key: 'out_for_delivery', label: 'Out for Delivery', status: ORDER_STATUS.OUT_FOR_DELIVERY },
            { key: 'delivered', label: 'Delivered', status: ORDER_STATUS.DELIVERED }
        ];

        const currentStatusIndex = statusSteps.findIndex(step => step.status === order.status);

        const modalContent = `
            <div class="order-detail-modal">
                <div class="order-header">
                    <h2>Order #${order.id.split('_')[1]}</h2>
                    <div class="order-status status-${order.status}">
                        ${this.getStatusText(order.status)}
                    </div>
                </div>
                
                <div class="pickup-delivery-info">
                    <div class="location-info">
                        <h4><i class="fas fa-store"></i> Pickup Location</h4>
                        <p><strong>${pharmacy?.name}</strong></p>
                        <p>${pharmacy?.address}</p>
                        <p><i class="fas fa-phone"></i> ${pharmacy?.phone}</p>
                    </div>
                    
                    <div class="location-info">
                        <h4><i class="fas fa-user"></i> Delivery Location</h4>
                        <p><strong>${order.patientName}</strong></p>
                        <p>${order.deliveryAddress}</p>
                        <p><i class="fas fa-phone"></i> ${order.patientPhone}</p>
                    </div>
                </div>
                
                <div class="order-items-detail">
                    <h4><i class="fas fa-pills"></i> Items to Deliver (${order.items.length})</h4>
                    <div class="items-list">
                        ${order.items.map(item => `
                            <div class="item-detail">
                                <div class="item-info">
                                    <span class="item-name">${item.medicineName}</span>
                                    <span class="item-quantity">Qty: ${item.quantity}</span>
                                </div>
                                <div class="item-price">₹${item.total}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="payment-info">
                    <div class="payment-row">
                        <span>Items Total:</span>
                        <span>₹${order.totalAmount}</span>
                    </div>
                    <div class="payment-row">
                        <span>Delivery Fee:</span>
                        <span>₹${order.deliveryFee}</span>
                    </div>
                    <div class="payment-row total">
                        <span>Grand Total:</span>
                        <span>₹${order.grandTotal}</span>
                    </div>
                    <div class="payment-method">
                        <i class="fas fa-${order.paymentMethod === 'cod' ? 'money-bill-wave' : 'credit-card'}"></i>
                        ${order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}
                    </div>
                </div>
                
                <div class="tracking-timeline">
                    <h4>Order Progress</h4>
                    ${statusSteps.map((step, index) => `
                        <div class="timeline-item ${index <= currentStatusIndex ? 'completed' : ''} ${index === currentStatusIndex ? 'current' : ''}">
                            <div class="timeline-dot"></div>
                            <div class="timeline-content">
                                <span class="step-label">${step.label}</span>
                                ${order.timestamps[step.key] ? 
                                    `<span class="step-time">${new Date(order.timestamps[step.key]).toLocaleString()}</span>` : ''
                                }
                            </div>
                        </div>
                    `).join('')}
                </div>
                
                ${order.notes ? 
                    `<div class="order-notes">
                        <h4><i class="fas fa-sticky-note"></i> Special Instructions</h4>
                        <p>${order.notes}</p>
                    </div>` : ''
                }
                
                <div class="modal-actions">
                    <button class="btn-secondary" onclick="deliveryOrders.closeModal()">Close</button>
                    <button class="btn-outline" data-action="navigate" data-order-id="${order.id}" onclick="deliveryOrders.closeModal()">
                        <i class="fas fa-directions"></i> Navigate
                    </button>
                    ${[ORDER_STATUS.PACKED].includes(order.status) && !this.currentDelivery ?
                        `<button class="btn-primary" onclick="deliveryOrders.acceptDelivery('${order.id}'); deliveryOrders.closeModal();">
                            <i class="fas fa-check"></i> Accept Delivery
                        </button>` : ''
                    }
                </div>
            </div>
        `;

        this.showModal('Order Details', modalContent, 'large');
    }

    navigateToLocation(orderId) {
        const order = dataManager.getOrderById(orderId);
        if (!order) return;

        const isPickedUp = [ORDER_STATUS.PICKED_UP, ORDER_STATUS.OUT_FOR_DELIVERY].includes(order.status);
        
        if (isPickedUp) {
            // Navigate to customer
            const address = encodeURIComponent(order.deliveryAddress);
            window.open(`https://www.google.com/maps/dir/?api=1&destination=${address}`, '_blank');
        } else {
            // Navigate to pharmacy
            const pharmacy = dataManager.getPharmacyById(order.pharmacyId);
            if (pharmacy) {
                const address = encodeURIComponent(pharmacy.address);
                window.open(`https://www.google.com/maps/dir/?api=1&destination=${address}`, '_blank');
            }
        }
    }

    callCustomer(phoneNumber) {
        if (confirm(`Call ${phoneNumber}?`)) {
            window.open(`tel:${phoneNumber}`);
        }
    }

    toggleOnlineStatus() {
        this.isOnline = !this.isOnline;
        this.updateOnlineStatus();
        
        if (this.isOnline) {
            this.showToast('You are now online and will receive delivery requests', 'success');
            this.startOrderPolling();
        } else {
            this.showToast('You are now offline', 'warning');
            if (this.orderPollingInterval) {
                clearInterval(this.orderPollingInterval);
            }
        }
    }

    updateOnlineStatus() {
        const statusElements = document.querySelectorAll('.status-indicator, #status-indicator');
        const statusTexts = document.querySelectorAll('#status-text, #status-banner-text');
        const toggleButtons = document.querySelectorAll('#toggle-btn-text');

        statusElements.forEach(el => {
            el.className = `status-indicator ${this.isOnline ? 'online' : 'offline'}`;
        });

        statusTexts.forEach(el => {
            el.textContent = this.isOnline ? 
                'You are Online and available for deliveries' : 
                'You are Offline - Toggle to receive delivery requests';
        });

        toggleButtons.forEach(el => {
            el.textContent = this.isOnline ? 'Go Offline' : 'Go Online';
        });
    }

    startOrderPolling() {
        if (this.orderPollingInterval) {
            clearInterval(this.orderPollingInterval);
        }

        this.orderPollingInterval = setInterval(() => {
            if (this.isOnline) {
                const previousCount = this.assignedOrders.length;
                this.loadAssignedOrders();
                
                if (this.assignedOrders.length > previousCount) {
                    this.renderDeliveryDashboard();
                    this.showToast('New delivery request available!', 'info');
                    this.playNotificationSound();
                }
            }
        }, 30000); // Poll every 30 seconds
    }

    updateDeliveryStats(earnings = 0) {
        // Update delivery statistics
        const todayEarnings = document.getElementById('today-earnings');
        const completedOrders = document.getElementById('completed-orders');
        
        if (todayEarnings && earnings > 0) {
            const current = parseInt(todayEarnings.textContent.replace('₹', '')) || 0;
            todayEarnings.textContent = `₹${current + earnings}`;
        }
        
        if (completedOrders) {
            const current = parseInt(completedOrders.textContent) || 0;
            completedOrders.textContent = current + 1;
        }
    }

    // Utility functions
    calculateDistance(pharmacyCoords) {
        if (!this.currentLocation || !pharmacyCoords) return '~';
        
        // Simple distance calculation (in real app would use proper geo calculations)
        const lat1 = this.currentLocation.lat;
        const lon1 = this.currentLocation.lng;
        const lat2 = pharmacyCoords.lat;
        const lon2 = pharmacyCoords.lng;
        
        const R = 6371; // Earth's radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const distance = R * c;
        
        return Math.round(distance * 10) / 10; // Round to 1 decimal
    }

    getTimeAgo(date) {
        const now = new Date();
        const diff = now - new Date(date);
        const minutes = Math.floor(diff / (1000 * 60));
        const hours = Math.floor(minutes / 60);
        
        if (minutes < 60) {
            return `${minutes}m ago`;
        } else if (hours < 24) {
            return `${hours}h ago`;
        } else {
            const days = Math.floor(hours / 24);
            return `${days}d ago`;
        }
    }

    getStatusText(status) {
        const statusMap = {
            [ORDER_STATUS.PENDING]: 'Order Placed',
            [ORDER_STATUS.CONFIRMED]: 'Confirmed',
            [ORDER_STATUS.PACKED]: 'Ready for Pickup',
            [ORDER_STATUS.PICKED_UP]: 'Picked Up',
            [ORDER_STATUS.OUT_FOR_DELIVERY]: 'Out for Delivery',
            [ORDER_STATUS.DELIVERED]: 'Delivered',
            [ORDER_STATUS.CANCELLED]: 'Cancelled'
        };
        return statusMap[status] || status;
    }

    playNotificationSound() {
        try {
            const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+PyvmEcAjOB0fS/bywFJonM6tNsKgUZcLzt2I4+CQxOp+Pyt2MeChqIz/LXeDEM');
            audio.play().catch(() => console.log('Could not play notification sound'));
        } catch (e) {
            console.log('Audio not supported');
        }
    }

    // Modal system
    showModal(title, content, size = 'normal') {
        this.closeModal();

        const modal = document.createElement('div');
        modal.className = `modal-overlay ${size}`;
        modal.id = 'delivery-modal';
        
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="modal-close" onclick="deliveryOrders.closeModal()">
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
        const modal = document.getElementById('delivery-modal');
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
        const existingToasts = document.querySelectorAll('.delivery-toast');
        existingToasts.forEach(toast => toast.remove());

        const toast = document.createElement('div');
        toast.className = `delivery-toast toast-${type}`;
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
        }, 4000);
    }
}

// Global instance
const deliveryOrders = new DeliveryOrderManager();

// Export for global use
window.deliveryOrders = deliveryOrders;