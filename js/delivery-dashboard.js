// Delivery Dashboard JavaScript

// Import Firebase Auth
import { auth } from './firebase-config.js';
import { 
    onAuthStateChanged,
    signOut
} from 'https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js';

// Global variables
let currentUser = null;
let currentDeliveryPartnerId = null;
let isOnline = true;
let currentLocation = null;
let navigationMap = null;
let authInitialized = false;

// Authentication initialization
function initializeAuth() {
    return new Promise((resolve) => {
        onAuthStateChanged(auth, (user) => {
            if (user) {
                // User is signed in
                currentUser = user;
                console.log('Delivery partner authenticated:', user.uid);
                
                // Verify user role
                const selectedRole = localStorage.getItem('selectedRole');
                if (selectedRole !== 'delivery-agent' && selectedRole !== 'delivery') {
                    console.error('Access denied: User is not a delivery partner');
                    window.location.href = 'index.html';
                    return;
                }
                
                if (!authInitialized) {
                    authInitialized = true;
                    resolve(user);
                }
            } else {
                // User is signed out, redirect to login
                console.log('No authenticated user found, redirecting to login');
                localStorage.setItem('selectedRole', 'delivery-agent');
                window.location.href = 'login.html?role=delivery-agent';
            }
        });
    });
}

// Delivery Dashboard object
const DeliveryDashboard = {
    // State
    orders: [],
    currentDelivery: null,
    earnings: {
        today: { base: 320, distance: 85, tips: 80, total: 485 },
        week: { base: 2240, distance: 595, tips: 560, total: 3395 },
        month: { base: 9680, distance: 2570, tips: 2410, total: 14660 }
    },
    notifications: [],
    stats: {
        todayEarnings: 485,
        completedOrders: 8,
        distanceCovered: 45.2,
        rating: 4.8
    },

    // Initialize dashboard
    async init() {
        try {
            // Wait for authentication to complete
            await initializeAuth();
            
            // Initialize notification and payment systems
            this.initializeSystemIntegrations();
            
            // Now initialize dashboard with authenticated user
            this.loadDeliveryPartnerProfile();
            this.loadOrders();
            this.loadCurrentDelivery();
            this.loadNotifications();
            this.bindEvents();
            this.startLocationTracking();
            this.updateStats();
            this.renderAll();
            
            console.log('Delivery Dashboard initialized for user:', currentUser.uid);
            
            // Initialize delivery order manager if available
            if (typeof deliveryOrders !== 'undefined') {
                deliveryOrders.init(currentUser);
            }
        } catch (error) {
            console.error('Failed to initialize delivery dashboard:', error);
            window.location.href = 'login.html?role=delivery-agent';
        }
    },
    
    // Initialize notification and payment system integrations
    initializeSystemIntegrations() {
        // Initialize notification system for delivery partner
        if (typeof notificationSystem !== 'undefined') {
            const userId = currentUser.uid || 'dp_delivery_001';
            notificationSystem.init(userId, 'delivery');
            console.log('Notification system initialized for delivery partner');
        }
        
        // Initialize payment system
        if (typeof paymentSystem !== 'undefined') {
            paymentSystem.init();
            console.log('Payment system initialized');
        }
    },

    // Load delivery partner profile
    loadDeliveryPartnerProfile() {
        if (!currentUser) {
            console.error('No authenticated user found');
            return;
        }

        // Create delivery partner profile from Firebase user data
        const profile = {
            id: `dp_${currentUser.uid}`, // Use Firebase UID for unique ID
            firebaseId: currentUser.uid,
            name: currentUser.displayName || currentUser.email.split('@')[0] || 'Delivery Partner',
            email: currentUser.email,
            phone: currentUser.phoneNumber || '+91 XXXXXXXXXX',
            vehicle: 'Motorcycle', // Could be stored in Firestore user profile
            licenseNumber: 'PB05-2023-0012345', // Could be stored in Firestore
            joinDate: currentUser.metadata.creationTime || new Date().toISOString(),
            rating: 4.8, // Could be calculated from delivery history
            totalDeliveries: 1247, // Could be fetched from database
            isVerified: currentUser.emailVerified,
            status: 'online',
            photoURL: currentUser.photoURL
        };

        currentDeliveryPartnerId = profile.id;
        console.log('Delivery partner profile loaded:', profile);
        this.updateProfileDisplay(profile);
        
        // Store profile data for other functions to access
        this.currentProfile = profile;
    },

    // Update profile display
    updateProfileDisplay(profile) {
        const userNameEl = document.getElementById('user-name');
        if (userNameEl) {
            userNameEl.textContent = profile.name;
        }

        // Update avatar - use Firebase photo or generate one
        const avatars = document.querySelectorAll('.user-avatar');
        avatars.forEach(avatar => {
            if (profile.photoURL) {
                avatar.src = profile.photoURL;
            } else {
                avatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=4CAF50&color=fff&size=100`;
            }
            avatar.alt = `${profile.name} Profile Picture`;
        });
        
        // Update other profile elements if they exist
        const userEmailEl = document.querySelector('.user-email');
        if (userEmailEl) {
            userEmailEl.textContent = profile.email;
        }
        
        const deliveryIdEl = document.querySelector('.delivery-partner-id');
        if (deliveryIdEl) {
            deliveryIdEl.textContent = profile.id;
        }
        
        console.log('Profile display updated for:', profile.name);
    },

    // Load orders
    loadOrders() {
        // Load real orders from data manager
        if (typeof dataManager !== 'undefined') {
            this.orders = dataManager.getOrdersByDeliveryPerson(currentDeliveryPartnerId || this.currentProfile?.firebaseId);
        } else {
            // Fallback to sample data if data manager not available
            this.loadSampleOrders();
        }
        this.updatePendingCount();
    },

    // Load sample orders (fallback)
    loadSampleOrders() {
        this.orders = [
            {
                id: 'ORD001',
                customerId: 'cust_001',
                customerName: 'Priya Sharma',
                customerPhone: '+91 9876543210',
                pickupLocation: {
                    name: 'Apollo Pharmacy',
                    address: 'SCO 2475-76, Sector 22C, Chandigarh',
                    coordinates: { lat: 30.7267, lng: 76.7790 }
                },
                deliveryLocation: {
                    name: 'Customer Address',
                    address: '123, Rose Garden, Sector 16, Chandigarh',
                    coordinates: { lat: 30.7395, lng: 76.7849 }
                },
                items: [
                    { name: 'Paracetamol 500mg', quantity: 2, price: 50 },
                    { name: 'Vitamin D3', quantity: 1, price: 180 }
                ],
                orderValue: 230,
                deliveryCharge: 20,
                cashToCollect: 250,
                status: 'pending',
                orderTime: new Date(Date.now() - 15 * 60 * 1000),
                estimatedDistance: 2.3,
                estimatedTime: 15,
                paymentMethod: 'cod',
                instructions: 'Ring doorbell twice. Apartment 402, Tower B'
            },
            {
                id: 'ORD002',
                customerId: 'cust_002',
                customerName: 'Amit Singh',
                customerPhone: '+91 9876543211',
                pickupLocation: {
                    name: 'LifeCare Pharmacy',
                    address: 'SCO 147-148, Sector 34A, Chandigarh',
                    coordinates: { lat: 30.7156, lng: 76.7694 }
                },
                deliveryLocation: {
                    name: 'Office Address',
                    address: 'IT Park, Phase 8A, Mohali',
                    coordinates: { lat: 30.7046, lng: 76.6974 }
                },
                items: [
                    { name: 'Ibuprofen 400mg', quantity: 1, price: 35 },
                    { name: 'Calcium + Magnesium', quantity: 2, price: 240 }
                ],
                orderValue: 275,
                deliveryCharge: 30,
                cashToCollect: 305,
                status: 'accepted',
                orderTime: new Date(Date.now() - 45 * 60 * 1000),
                estimatedDistance: 4.7,
                estimatedTime: 25,
                paymentMethod: 'cod',
                instructions: 'Office reception. Ask for Amit from Tech team'
            },
            {
                id: 'ORD003',
                customerId: 'cust_003',
                customerName: 'Meera Gupta',
                customerPhone: '+91 9876543212',
                pickupLocation: {
                    name: 'MedPlus Pharmacy',
                    address: 'SCO 45-46, Sector 15D, Chandigarh',
                    coordinates: { lat: 30.7420, lng: 76.7610 }
                },
                deliveryLocation: {
                    name: 'Home Address',
                    address: 'House 456, Sector 40, Chandigarh',
                    coordinates: { lat: 30.7300, lng: 76.7500 }
                },
                items: [
                    { name: 'Metformin 500mg', quantity: 3, price: 135 },
                    { name: 'Amlodipine 5mg', quantity: 1, price: 55 }
                ],
                orderValue: 190,
                deliveryCharge: 0,
                cashToCollect: 190,
                status: 'picked_up',
                orderTime: new Date(Date.now() - 90 * 60 * 1000),
                estimatedDistance: 1.8,
                estimatedTime: 12,
                paymentMethod: 'cod',
                instructions: 'Green gate, second floor'
            }
        ];

        this.updatePendingCount();
    },

    // Load current delivery
    loadCurrentDelivery() {
        // Find current delivery (picked up order)
        this.currentDelivery = this.orders.find(order => order.status === 'picked_up');
        this.renderCurrentDelivery();
    },

    // Load notifications
    loadNotifications() {
        this.notifications = [
            {
                id: 'notif_001',
                title: 'New Order Available',
                message: 'Order #ORD004 is available for pickup from Guardian Pharmacy',
                time: new Date(Date.now() - 5 * 60 * 1000),
                type: 'order',
                isRead: false
            },
            {
                id: 'notif_002',
                title: 'Daily Earnings Update',
                message: 'You have earned ₹485 today. Great job!',
                time: new Date(Date.now() - 30 * 60 * 1000),
                type: 'earnings',
                isRead: false
            },
            {
                id: 'notif_003',
                title: 'Customer Rating',
                message: 'Customer rated your service 5 stars for order #ORD002',
                time: new Date(Date.now() - 60 * 60 * 1000),
                type: 'rating',
                isRead: true
            }
        ];

        this.updateNotificationCount();
    },

    // Bind events
    bindEvents() {
        // Online/Offline toggle
        const statusToggle = document.getElementById('status-toggle');
        if (statusToggle) {
            statusToggle.addEventListener('click', () => this.toggleOnlineStatus());
        }

        // Bottom navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const section = e.currentTarget.getAttribute('data-section');
                this.switchSection(section);
            });
        });

        // Period selector buttons
        document.querySelectorAll('.period-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                const period = e.target.getAttribute('data-period');
                this.updateEarningsBreakdown(period);
            });
        });

        // Order card clicks
        document.addEventListener('click', (e) => {
            const orderCard = e.target.closest('.order-card');
            if (orderCard) {
                const orderId = orderCard.getAttribute('data-order-id');
                if (orderId) {
                    this.showOrderDetails(orderId);
                }
            }
        });
    },

    // Toggle online/offline status
    toggleOnlineStatus() {
        isOnline = !isOnline;
        
        const statusToggle = document.getElementById('status-toggle');
        const statusText = document.getElementById('status-text');
        const statusBanner = document.getElementById('status-banner');
        const statusIndicator = document.getElementById('status-indicator');
        const statusBannerText = document.getElementById('status-banner-text');
        const toggleBtnText = document.getElementById('toggle-btn-text');

        if (isOnline) {
            // Going online
            statusToggle.classList.remove('offline');
            statusBanner.classList.remove('offline');
            statusIndicator.classList.remove('offline');
            statusIndicator.classList.add('online');
            
            if (statusText) statusText.textContent = 'Online';
            if (statusBannerText) statusBannerText.textContent = 'You are Online and ready for deliveries';
            if (toggleBtnText) toggleBtnText.textContent = 'Go Offline';
            
            this.showToast('You are now online and will receive delivery requests', 'success');
            
            // Start receiving orders (simulated)
            this.startReceivingOrders();
        } else {
            // Going offline
            statusToggle.classList.add('offline');
            statusBanner.classList.add('offline');
            statusIndicator.classList.remove('online');
            statusIndicator.classList.add('offline');
            
            if (statusText) statusText.textContent = 'Offline';
            if (statusBannerText) statusBannerText.textContent = 'You are Offline - Toggle to start receiving orders';
            if (toggleBtnText) toggleBtnText.textContent = 'Go Online';
            
            this.showToast('You are now offline and will not receive new orders', 'warning');
            
            // Stop receiving orders
            this.stopReceivingOrders();
        }
    },

    // Switch sections (for bottom navigation)
    switchSection(section) {
        // Update active navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('data-section') === section) {
                item.classList.add('active');
            }
        });

        // Handle different sections
        switch (section) {
            case 'dashboard':
                // Already showing dashboard
                break;
            case 'orders':
                this.showOrdersView();
                break;
            case 'map':
                this.showMapView();
                break;
            case 'earnings':
                this.showEarningsView();
                break;
            case 'profile':
                this.showProfileView();
                break;
        }
    },

    // Start location tracking
    startLocationTracking() {
        if (!navigator.geolocation) {
            console.warn('Geolocation not supported');
            return;
        }

        // Get initial location
        navigator.geolocation.getCurrentPosition(
            (position) => {
                currentLocation = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                    accuracy: position.coords.accuracy,
                    timestamp: Date.now()
                };
                console.log('Location tracked:', currentLocation);
            },
            (error) => {
                console.error('Location tracking error:', error);
                // Use default location (Chandigarh)
                currentLocation = {
                    lat: 30.7333,
                    lng: 76.7794,
                    accuracy: 1000,
                    timestamp: Date.now()
                };
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 60000
            }
        );

        // Track location periodically
        setInterval(() => {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    currentLocation = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                        accuracy: position.coords.accuracy,
                        timestamp: Date.now()
                    };
                },
                (error) => {
                    console.warn('Location update failed:', error);
                },
                {
                    enableHighAccuracy: false,
                    timeout: 5000,
                    maximumAge: 120000
                }
            );
        }, 30000); // Update every 30 seconds
    },

    // Update stats
    updateStats() {
        // Update stat cards
        const todayEarnings = document.getElementById('today-earnings');
        const completedOrders = document.getElementById('completed-orders');
        const distanceCovered = document.getElementById('distance-covered');
        const currentRating = document.getElementById('current-rating');

        if (todayEarnings) todayEarnings.textContent = `₹${this.stats.todayEarnings}`;
        if (completedOrders) completedOrders.textContent = this.stats.completedOrders;
        if (distanceCovered) distanceCovered.textContent = `${this.stats.distanceCovered} km`;
        if (currentRating) currentRating.textContent = this.stats.rating;
    },

    // Render all components
    renderAll() {
        this.renderCurrentDelivery();
        this.renderPendingOrders();
        this.renderNotifications();
        this.updateEarningsBreakdown('today');
    },

    // Render current delivery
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
        const timeElapsed = Math.floor((Date.now() - order.orderTime) / (1000 * 60));
        
        container.innerHTML = `
            <div class="delivery-status">
                <i class="fas fa-shipping-fast"></i>
                <span>En Route to Customer</span>
            </div>
            <div class="delivery-info">
                <div class="info-row">
                    <div class="info-label">
                        <i class="fas fa-hashtag"></i>
                        Order ID
                    </div>
                    <div class="info-value">#${order.id}</div>
                </div>
                <div class="info-row">
                    <div class="info-label">
                        <i class="fas fa-user"></i>
                        Customer
                    </div>
                    <div class="info-value">${order.customerName}</div>
                </div>
                <div class="info-row">
                    <div class="info-label">
                        <i class="fas fa-map-marker-alt"></i>
                        Delivery Address
                    </div>
                    <div class="info-value">${order.deliveryLocation.address}</div>
                </div>
                <div class="info-row">
                    <div class="info-label">
                        <i class="fas fa-rupee-sign"></i>
                        Cash to Collect
                    </div>
                    <div class="info-value">₹${order.cashToCollect}</div>
                </div>
                <div class="info-row">
                    <div class="info-label">
                        <i class="fas fa-route"></i>
                        Distance
                    </div>
                    <div class="info-value">${order.estimatedDistance} km</div>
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
                <button class="btn-primary" onclick="DeliveryDashboard.openNavigation('${order.id}')">
                    <i class="fas fa-directions"></i>
                    Navigate
                </button>
                <button class="btn-secondary" onclick="DeliveryDashboard.callCustomer('${order.customerPhone}')">
                    <i class="fas fa-phone"></i>
                    Call Customer
                </button>
                <button class="btn-success" onclick="DeliveryDashboard.markAsDelivered('${order.id}')">
                    <i class="fas fa-check"></i>
                    Mark Delivered
                </button>
            </div>
        `;
    },

    // Render pending orders
    renderPendingOrders() {
        const container = document.getElementById('pending-orders-list');
        if (!container) return;

        const pendingOrders = this.orders.filter(order => 
            order.status === 'pending' || order.status === 'accepted'
        );

        if (pendingOrders.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <h3>No pending orders</h3>
                    <p>New orders will appear here when available</p>
                </div>
            `;
            return;
        }

        const html = pendingOrders.map(order => {
            const timeAgo = this.getTimeAgo(order.orderTime);
            const statusClass = order.status;
            const statusText = order.status === 'pending' ? 'New Order' : 'Accepted';
            
            return `
                <div class="order-card" data-order-id="${order.id}">
                    <div class="order-header">
                        <div class="order-id">#${order.id}</div>
                        <div class="order-status ${statusClass}">${statusText}</div>
                    </div>
                    <div class="order-details">
                        <div class="detail-row">
                            <i class="fas fa-user"></i>
                            <span class="detail-label">Customer:</span>
                            <span class="detail-value">${order.customerName}</span>
                        </div>
                        <div class="detail-row">
                            <i class="fas fa-store"></i>
                            <span class="detail-label">Pickup:</span>
                            <span class="detail-value">${order.pickupLocation.name}</span>
                        </div>
                        <div class="detail-row">
                            <i class="fas fa-map-marker-alt"></i>
                            <span class="detail-label">Delivery:</span>
                            <span class="detail-value">${order.deliveryLocation.address.substring(0, 30)}...</span>
                        </div>
                        <div class="detail-row">
                            <i class="fas fa-rupee-sign"></i>
                            <span class="detail-label">Amount:</span>
                            <span class="detail-value">₹${order.cashToCollect}</span>
                        </div>
                        <div class="detail-row">
                            <i class="fas fa-route"></i>
                            <span class="detail-label">Distance:</span>
                            <span class="detail-value">${order.estimatedDistance} km</span>
                        </div>
                        <div class="detail-row">
                            <i class="fas fa-clock"></i>
                            <span class="detail-label">Time:</span>
                            <span class="detail-value">${timeAgo}</span>
                        </div>
                    </div>
                    <div class="order-actions">
                        ${order.status === 'pending' ? 
                            `<button class="btn-success" onclick="DeliveryDashboard.acceptOrder('${order.id}')">
                                <i class="fas fa-check"></i> Accept
                            </button>
                            <button class="btn-outline" onclick="DeliveryDashboard.rejectOrder('${order.id}')">
                                <i class="fas fa-times"></i> Decline
                            </button>` :
                            `<button class="btn-primary" onclick="DeliveryDashboard.pickupOrder('${order.id}')">
                                <i class="fas fa-box"></i> Pickup Order
                            </button>
                            <button class="btn-secondary" onclick="DeliveryDashboard.openNavigation('${order.id}')">
                                <i class="fas fa-directions"></i> Navigate
                            </button>`
                        }
                    </div>
                </div>
            `;
        }).join('');

        container.innerHTML = html;
    },

    // Update pending count
    updatePendingCount() {
        const pendingCount = this.orders.filter(order => 
            order.status === 'pending' || order.status === 'accepted'
        ).length;
        
        const countEl = document.getElementById('pending-count');
        if (countEl) {
            countEl.textContent = pendingCount;
        }
    },

    // Update earnings breakdown
    updateEarningsBreakdown(period) {
        const earnings = this.earnings[period];
        if (!earnings) return;

        const baseEl = document.getElementById('base-earnings');
        const distanceEl = document.getElementById('distance-bonus');
        const tipsEl = document.getElementById('tips-received');
        const totalEl = document.getElementById('total-earnings');

        if (baseEl) baseEl.textContent = `₹${earnings.base}`;
        if (distanceEl) distanceEl.textContent = `₹${earnings.distance}`;
        if (tipsEl) tipsEl.textContent = `₹${earnings.tips}`;
        if (totalEl) totalEl.textContent = `₹${earnings.total}`;
    },

    // Render notifications
    renderNotifications() {
        const container = document.getElementById('notifications-list');
        if (!container) return;

        if (this.notifications.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-bell-slash"></i>
                    <h3>No notifications</h3>
                    <p>You're all caught up!</p>
                </div>
            `;
            return;
        }

        const html = this.notifications.map(notif => `
            <div class="notification-item ${!notif.isRead ? 'unread' : ''}">
                <div class="notification-title">${notif.title}</div>
                <div class="notification-message">${notif.message}</div>
                <div class="notification-time">${this.getTimeAgo(notif.time)}</div>
            </div>
        `).join('');

        container.innerHTML = html;
    },

    // Update notification count
    updateNotificationCount() {
        const unreadCount = this.notifications.filter(notif => !notif.isRead).length;
        const badge = document.getElementById('notification-count');
        if (badge) {
            badge.textContent = unreadCount;
            badge.style.display = unreadCount > 0 ? 'block' : 'none';
        }
    },

    // Accept order
    acceptOrder(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;

        order.status = 'accepted';
        this.showToast(`Order #${orderId} accepted successfully!`, 'success');
        this.renderPendingOrders();
        this.updatePendingCount();

        // Add notification
        this.addNotification({
            title: 'Order Accepted',
            message: `You accepted order #${orderId}. Head to pickup location.`,
            type: 'order'
        });
    },

    // Reject order
    rejectOrder(orderId) {
        if (!confirm('Are you sure you want to decline this order?')) return;

        this.orders = this.orders.filter(o => o.id !== orderId);
        this.showToast(`Order #${orderId} declined`, 'warning');
        this.renderPendingOrders();
        this.updatePendingCount();
    },

    // Pickup order
    pickupOrder(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;

        order.status = 'picked_up';
        this.currentDelivery = order;
        this.showToast(`Order #${orderId} picked up. Navigate to delivery location.`, 'success');
        this.renderCurrentDelivery();
        this.renderPendingOrders();
        this.updatePendingCount();

        // Add notification
        this.addNotification({
            title: 'Order Picked Up',
            message: `Order #${orderId} picked up. Deliver to customer.`,
            type: 'order'
        });
    },

    // Mark as delivered
    markAsDelivered(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;

        if (!confirm(`Confirm delivery of order #${orderId}?`)) return;

        order.status = 'delivered';
        order.deliveryTime = new Date();
        this.currentDelivery = null;
        
        // Update stats
        this.stats.completedOrders++;
        this.stats.todayEarnings += Math.floor(order.deliveryCharge + Math.random() * 20); // Add earning
        this.stats.distanceCovered += order.estimatedDistance;

        this.showToast(`Order #${orderId} delivered successfully! ₹${order.deliveryCharge + 15} earned.`, 'success');
        this.renderCurrentDelivery();
        this.renderPendingOrders();
        this.updateStats();

        // Add notification
        this.addNotification({
            title: 'Delivery Completed',
            message: `Order #${orderId} delivered successfully. Earnings updated.`,
            type: 'earnings'
        });
    },

    // Show order details modal
    showOrderDetails(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;

        const modal = document.getElementById('order-modal');
        const content = document.getElementById('order-modal-content');
        
        if (!modal || !content) return;

        const itemsHtml = order.items.map(item => `
            <div class="order-item">
                <span class="item-name">${item.name}</span>
                <span class="item-quantity">Qty: ${item.quantity}</span>
                <span class="item-price">₹${item.price}</span>
            </div>
        `).join('');

        content.innerHTML = `
            <div class="order-detail-section">
                <h4>Order Information</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Order ID:</label>
                        <span>#${order.id}</span>
                    </div>
                    <div class="detail-item">
                        <label>Status:</label>
                        <span class="status-badge ${order.status}">${order.status.replace('_', ' ').toUpperCase()}</span>
                    </div>
                    <div class="detail-item">
                        <label>Order Time:</label>
                        <span>${order.orderTime.toLocaleString()}</span>
                    </div>
                </div>
            </div>
            
            <div class="order-detail-section">
                <h4>Customer Information</h4>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Name:</label>
                        <span>${order.customerName}</span>
                    </div>
                    <div class="detail-item">
                        <label>Phone:</label>
                        <span>${order.customerPhone}</span>
                    </div>
                    <div class="detail-item">
                        <label>Instructions:</label>
                        <span>${order.instructions}</span>
                    </div>
                </div>
            </div>
            
            <div class="order-detail-section">
                <h4>Pickup Location</h4>
                <p><strong>${order.pickupLocation.name}</strong></p>
                <p>${order.pickupLocation.address}</p>
            </div>
            
            <div class="order-detail-section">
                <h4>Delivery Location</h4>
                <p>${order.deliveryLocation.address}</p>
            </div>
            
            <div class="order-detail-section">
                <h4>Items (${order.items.length})</h4>
                <div class="items-list">
                    ${itemsHtml}
                </div>
            </div>
            
            <div class="order-detail-section">
                <h4>Payment Details</h4>
                <div class="payment-summary">
                    <div class="payment-row">
                        <span>Order Value:</span>
                        <span>₹${order.orderValue}</span>
                    </div>
                    <div class="payment-row">
                        <span>Delivery Charge:</span>
                        <span>₹${order.deliveryCharge}</span>
                    </div>
                    <div class="payment-row total">
                        <span>Total to Collect:</span>
                        <span>₹${order.cashToCollect}</span>
                    </div>
                    <div class="payment-method">
                        Payment: ${order.paymentMethod.toUpperCase()}
                    </div>
                </div>
            </div>
            
            <div class="modal-actions">
                <button class="btn-secondary" onclick="DeliveryDashboard.callCustomer('${order.customerPhone}')">
                    <i class="fas fa-phone"></i> Call Customer
                </button>
                <button class="btn-primary" onclick="DeliveryDashboard.openNavigation('${order.id}')">
                    <i class="fas fa-directions"></i> Navigate
                </button>
            </div>
        `;

        modal.style.display = 'flex';
    },

    // Open navigation
    openNavigation(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order) return;

        const modal = document.getElementById('navigation-modal');
        if (!modal) return;

        // Determine destination based on order status
        const destination = order.status === 'accepted' ? 
            order.pickupLocation : order.deliveryLocation;

        modal.style.display = 'flex';

        // Initialize map
        setTimeout(() => {
            this.initializeNavigationMap(destination);
        }, 100);
    },

    // Initialize navigation map
    initializeNavigationMap(destination) {
        const mapContainer = document.getElementById('navigation-map');
        if (!mapContainer || typeof L === 'undefined') return;

        // Clear existing map
        if (navigationMap) {
            navigationMap.remove();
        }

        const userLoc = currentLocation || { lat: 30.7333, lng: 76.7794 };
        
        // Create map centered between user and destination
        const bounds = L.latLngBounds([
            [userLoc.lat, userLoc.lng],
            [destination.coordinates.lat, destination.coordinates.lng]
        ]);
        
        navigationMap = L.map('navigation-map').fitBounds(bounds, { padding: [20, 20] });

        // Add tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(navigationMap);

        // Add markers
        L.marker([userLoc.lat, userLoc.lng])
            .addTo(navigationMap)
            .bindPopup('Your Location')
            .openPopup();

        L.marker([destination.coordinates.lat, destination.coordinates.lng])
            .addTo(navigationMap)
            .bindPopup(destination.name || 'Destination');

        // Add route line
        L.polyline([
            [userLoc.lat, userLoc.lng],
            [destination.coordinates.lat, destination.coordinates.lng]
        ], { color: '#4CAF50', weight: 4 }).addTo(navigationMap);
    },

    // Call customer
    callCustomer(phoneNumber) {
        if (confirm(`Call ${phoneNumber}?`)) {
            window.open(`tel:${phoneNumber}`);
        }
    },

    // Utility functions
    getTimeAgo(date) {
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / (1000 * 60));
        const hours = Math.floor(minutes / 60);
        
        if (minutes < 60) {
            return `${minutes} min ago`;
        } else if (hours < 24) {
            return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        } else {
            return date.toLocaleDateString();
        }
    },

    // Add notification
    addNotification(notification) {
        const newNotif = {
            id: 'notif_' + Date.now(),
            title: notification.title,
            message: notification.message,
            time: new Date(),
            type: notification.type || 'general',
            isRead: false
        };

        this.notifications.unshift(newNotif);
        this.updateNotificationCount();
        this.renderNotifications();
        
        // Show toast
        this.showToast(notification.title, 'info');
    },

    // Show toast notification
    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <div class="toast-message">${message}</div>
            <button class="toast-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;

        container.appendChild(toast);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, 5000);
    },

    // Start receiving orders (simulation)
    startReceivingOrders() {
        // Simulate receiving new orders every 2-5 minutes when online
        if (this.orderReceiveInterval) {
            clearInterval(this.orderReceiveInterval);
        }

        this.orderReceiveInterval = setInterval(() => {
            if (isOnline && Math.random() > 0.7) { // 30% chance every interval
                this.simulateNewOrder();
            }
        }, 120000); // Check every 2 minutes
    },

    // Stop receiving orders
    stopReceivingOrders() {
        if (this.orderReceiveInterval) {
            clearInterval(this.orderReceiveInterval);
            this.orderReceiveInterval = null;
        }
    },

    // Simulate new order
    simulateNewOrder() {
        const newOrder = {
            id: 'ORD' + String(Date.now()).slice(-3),
            customerId: 'cust_' + Date.now(),
            customerName: ['Rahul Verma', 'Anjali Patel', 'Rohit Sharma', 'Priya Singh'][Math.floor(Math.random() * 4)],
            customerPhone: '+91 ' + Math.floor(Math.random() * 9000000000 + 1000000000),
            pickupLocation: {
                name: ['Apollo Pharmacy', 'Guardian Pharmacy', 'MedPlus'][Math.floor(Math.random() * 3)],
                address: 'SCO 123-124, Sector ' + (Math.floor(Math.random() * 40) + 10) + ', Chandigarh',
                coordinates: { 
                    lat: 30.7333 + (Math.random() - 0.5) * 0.1, 
                    lng: 76.7794 + (Math.random() - 0.5) * 0.1 
                }
            },
            deliveryLocation: {
                name: 'Customer Address',
                address: 'House ' + Math.floor(Math.random() * 999 + 1) + ', Sector ' + (Math.floor(Math.random() * 40) + 10) + ', Chandigarh',
                coordinates: { 
                    lat: 30.7333 + (Math.random() - 0.5) * 0.15, 
                    lng: 76.7794 + (Math.random() - 0.5) * 0.15 
                }
            },
            items: [
                { name: 'Medicine', quantity: Math.floor(Math.random() * 3) + 1, price: Math.floor(Math.random() * 200) + 50 }
            ],
            orderValue: Math.floor(Math.random() * 300) + 100,
            deliveryCharge: Math.floor(Math.random() * 40) + 20,
            cashToCollect: 0,
            status: 'pending',
            orderTime: new Date(),
            estimatedDistance: Math.round((Math.random() * 8 + 1) * 10) / 10,
            estimatedTime: Math.floor(Math.random() * 30) + 10,
            paymentMethod: 'cod',
            instructions: 'Please call on arrival'
        };

        newOrder.cashToCollect = newOrder.orderValue + newOrder.deliveryCharge;

        this.orders.unshift(newOrder);
        this.renderPendingOrders();
        this.updatePendingCount();
        
        this.addNotification({
            title: 'New Order Available',
            message: `Order #${newOrder.id} from ${newOrder.customerName} - ₹${newOrder.cashToCollect}`,
            type: 'order'
        });

        // Play notification sound (if supported)
        try {
            const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+PyvmEcAjOB0fS/bywFJonM6tNsKgUZcLzt2I4+CQxOp+Pyt2MeChqIz/LXeDEM...');
            audio.play();
        } catch (e) {
            console.log('Audio notification not supported');
        }
    }
};

// Global functions for HTML onclick handlers
window.toggleOnlineStatus = () => DeliveryDashboard.toggleOnlineStatus();
window.toggleNotifications = () => {
    const panel = document.getElementById('notification-panel');
    if (panel) {
        panel.classList.toggle('show');
    }
};

window.openOrderFilters = () => {
    DeliveryDashboard.showToast('Order filters will be available soon', 'info');
};

window.openEarningsReport = () => {
    DeliveryDashboard.showToast('Detailed earnings report will be available soon', 'info');
};

window.openOrderHistory = () => {
    DeliveryDashboard.showToast('Order history will be available soon', 'info');
};

window.callSupport = () => {
    if (confirm('Call emergency support?')) {
        window.open('tel:+911234567890');
    }
};

window.updateLocation = () => {
    DeliveryDashboard.showToast('Updating your location...', 'info');
    DeliveryDashboard.startLocationTracking();
};

window.openProfile = () => {
    DeliveryDashboard.showToast('Profile management will be available soon', 'info');
};

window.openSettings = () => {
    DeliveryDashboard.showToast('Settings will be available soon', 'info');
};

window.openSupport = () => {
    DeliveryDashboard.showToast('Support center will be available soon', 'info');
};

window.closeOrderModal = () => {
    const modal = document.getElementById('order-modal');
    if (modal) modal.style.display = 'none';
};

window.closeNavigationModal = () => {
    const modal = document.getElementById('navigation-modal');
    if (modal) modal.style.display = 'none';
    if (navigationMap) {
        navigationMap.remove();
        navigationMap = null;
    }
};

window.closeEarningsModal = () => {
    const modal = document.getElementById('earnings-modal');
    if (modal) modal.style.display = 'none';
};

window.openInGoogleMaps = () => {
    const order = DeliveryDashboard.currentDelivery;
    if (!order) return;
    
    const destination = order.status === 'accepted' ? 
        order.pickupLocation.coordinates : order.deliveryLocation.coordinates;
    
    const url = `https://www.google.com/maps/dir/?api=1&destination=${destination.lat},${destination.lng}`;
    window.open(url, '_blank');
};

window.openInWaze = () => {
    const order = DeliveryDashboard.currentDelivery;
    if (!order) return;
    
    const destination = order.status === 'accepted' ? 
        order.pickupLocation.coordinates : order.deliveryLocation.coordinates;
    
    const url = `https://waze.com/ul?ll=${destination.lat},${destination.lng}&navigate=yes`;
    window.open(url, '_blank');
};

// Logout functionality
async function handleLogout() {
    if (!confirm('Are you sure you want to logout?')) {
        return;
    }
    
    try {
        DeliveryDashboard.showToast('Logging out...', 'info');
        
        // Sign out from Firebase
        await signOut(auth);
        
        // Clear local storage
        localStorage.removeItem('selectedRole');
        
        // Redirect to landing page
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
        
    } catch (error) {
        console.error('Logout error:', error);
        DeliveryDashboard.showToast('Error logging out. Please try again.', 'error');
    }
}

// Handle logout
document.addEventListener('DOMContentLoaded', function() {
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
});

// Export for global use
window.DeliveryDashboard = DeliveryDashboard;