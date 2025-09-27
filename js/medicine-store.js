// Medicine Store - Patient medicine browsing and ordering system

class MedicineStore {
    constructor() {
        this.currentUser = null;
        this.cart = [];
        this.selectedPharmacy = null;
        this.searchRadius = 5; // km
        this.currentLocation = null;
        this.map = null;
        this.isInitialized = false;
    }

    async init(user) {
        this.currentUser = user;
        await this.loadInitialData();
        this.bindEvents();
        this.initializeLocationServices();
        this.renderMedicineCategories();
        this.loadPopularMedicines();
        this.loadNearbyPharmacies();
        this.loadActiveOrders();
        this.isInitialized = true;
        console.log('Medicine Store initialized');
    }

    async loadInitialData() {
        // Load cart from localStorage
        const savedCart = localStorage.getItem(`cart_${this.currentUser.uid}`);
        this.cart = savedCart ? JSON.parse(savedCart) : [];
        
        // Update cart UI
        this.updateCartUI();
    }

    bindEvents() {
        // Search functionality
        const searchInput = document.getElementById('medicine-search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.debounceSearch(e.target.value, 300);
            });
        }

        // Category filter buttons
        document.querySelectorAll('.category-filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const category = e.target.getAttribute('data-category');
                this.filterByCategory(category);
            });
        });

        // Order medicine button
        const orderMedicineBtn = document.querySelector('[data-action="order-medicine"]');
        if (orderMedicineBtn) {
            orderMedicineBtn.addEventListener('click', () => {
                this.showMedicineStore();
            });
        }
    }

    initializeLocationServices() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    this.currentLocation = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    };
                    this.updateLocationDisplay();
                    this.loadNearbyPharmacies();
                },
                (error) => {
                    console.warn('Geolocation error:', error);
                    // Use default location (Chandigarh)
                    this.currentLocation = { lat: 30.7333, lng: 76.7794 };
                    this.updateLocationDisplay();
                }
            );
        }
    }

    renderMedicineCategories() {
        const categories = dataManager.getMedicineCategories();
        // Categories are already in HTML, just make them functional
        this.setupCategoryCards();
    }

    setupCategoryCards() {
        document.querySelectorAll('.category-card').forEach(card => {
            card.addEventListener('click', () => {
                const category = card.querySelector('h4').textContent;
                this.filterByCategory(category);
            });
        });
    }

    loadPopularMedicines() {
        const popularMedicines = dataManager.searchMedicines().slice(0, 8); // Get first 8 medicines
        const container = document.getElementById('popular-medicines-grid');
        
        if (!container) return;

        const html = popularMedicines.map(medicine => `
            <div class="medicine-card" data-medicine-id="${medicine.id}">
                <div class="medicine-image">
                    <img src="${medicine.image}" alt="${medicine.name}" onerror="this.src='https://via.placeholder.com/150/E0E0E0/757575?text=Medicine'">
                    ${!medicine.prescriptionRequired ? '<span class="otc-badge">OTC</span>' : '<span class="rx-badge">℞</span>'}
                </div>
                <div class="medicine-info">
                    <h4 class="medicine-name">${medicine.name}</h4>
                    <p class="medicine-strength">${medicine.strength} • ${medicine.type}</p>
                    <p class="medicine-manufacturer">${medicine.manufacturer}</p>
                    <div class="medicine-price">
                        <span class="price">₹${medicine.price}</span>
                        <span class="per-unit">per ${medicine.type.toLowerCase()}</span>
                    </div>
                    ${medicine.inStock ? 
                        `<div class="medicine-actions">
                            <button class="btn-secondary btn-small" onclick="medicineStore.viewMedicine('${medicine.id}')">
                                <i class="fas fa-eye"></i> View
                            </button>
                            <button class="btn-primary btn-small" onclick="medicineStore.addToCart('${medicine.id}')">
                                <i class="fas fa-cart-plus"></i> Add
                            </button>
                        </div>` :
                        `<div class="out-of-stock">
                            <i class="fas fa-times-circle"></i> Out of Stock
                        </div>`
                    }
                </div>
            </div>
        `).join('');

        container.innerHTML = html;
    }

    loadNearbyPharmacies() {
        const pharmacies = dataManager.pharmacies.slice(0, 6); // Get first 6 pharmacies
        const container = document.getElementById('nearby-pharmacies-grid');
        
        if (!container) return;

        const html = pharmacies.map(pharmacy => `
            <div class="pharmacy-card" data-pharmacy-id="${pharmacy.id}">
                <div class="pharmacy-header">
                    <div class="pharmacy-info">
                        <h4 class="pharmacy-name">${pharmacy.name}</h4>
                        <div class="pharmacy-rating">
                            <div class="rating-stars">
                                ${this.renderStars(pharmacy.rating)}
                            </div>
                            <span class="rating-text">${pharmacy.rating}</span>
                        </div>
                    </div>
                    <div class="pharmacy-status online">
                        <i class="fas fa-circle"></i> Open
                    </div>
                </div>
                <div class="pharmacy-details">
                    <p class="pharmacy-address">
                        <i class="fas fa-map-marker-alt"></i> ${pharmacy.address}
                    </p>
                    <p class="pharmacy-phone">
                        <i class="fas fa-phone"></i> ${pharmacy.phone}
                    </p>
                    <p class="pharmacy-hours">
                        <i class="fas fa-clock"></i> ${pharmacy.operatingHours}
                    </p>
                    ${pharmacy.deliveryAvailable ? 
                        '<p class="delivery-available"><i class="fas fa-truck"></i> Home delivery available</p>' :
                        '<p class="delivery-not-available"><i class="fas fa-times"></i> No delivery</p>'
                    }
                </div>
                <div class="pharmacy-actions">
                    <button class="btn-outline btn-small" onclick="medicineStore.callPharmacy('${pharmacy.phone}')">
                        <i class="fas fa-phone"></i> Call
                    </button>
                    <button class="btn-primary btn-small" onclick="medicineStore.selectPharmacy('${pharmacy.id}')">
                        <i class="fas fa-store"></i> Select
                    </button>
                </div>
            </div>
        `).join('');

        container.innerHTML = html;
    }

    loadActiveOrders() {
        const orders = dataManager.getOrdersByPatient(this.currentUser.uid);
        const activeOrders = orders.filter(order => 
            ![ORDER_STATUS.DELIVERED, ORDER_STATUS.CANCELLED].includes(order.status)
        ).slice(0, 3);

        const container = document.getElementById('active-orders-grid');
        
        if (!container) return;

        if (activeOrders.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-shopping-cart"></i>
                    <h4>No active orders</h4>
                    <p>Start browsing medicines to place your first order!</p>
                </div>
            `;
            return;
        }

        const html = activeOrders.map(order => `
            <div class="order-card" data-order-id="${order.id}">
                <div class="order-header">
                    <div class="order-id">Order #${order.id.split('_')[1]}</div>
                    <div class="order-status status-${order.status}">
                        ${this.getStatusText(order.status)}
                    </div>
                </div>
                <div class="order-details">
                    <p class="order-pharmacy">
                        <i class="fas fa-store"></i> ${dataManager.getPharmacyById(order.pharmacyId)?.name}
                    </p>
                    <p class="order-items">
                        <i class="fas fa-pills"></i> ${order.items.length} item${order.items.length > 1 ? 's' : ''}
                    </p>
                    <p class="order-total">
                        <i class="fas fa-rupee-sign"></i> ₹${order.grandTotal}
                    </p>
                    <p class="order-date">
                        <i class="fas fa-calendar"></i> ${new Date(order.timestamps.created).toLocaleDateString()}
                    </p>
                </div>
                <div class="order-actions">
                    <button class="btn-outline btn-small" onclick="medicineStore.trackOrder('${order.id}')">
                        <i class="fas fa-eye"></i> Track
                    </button>
                    ${order.status === ORDER_STATUS.PENDING ? 
                        `<button class="btn-danger btn-small" onclick="medicineStore.cancelOrder('${order.id}')">
                            <i class="fas fa-times"></i> Cancel
                        </button>` : ''
                    }
                </div>
            </div>
        `).join('');

        container.innerHTML = html;
    }

    // Medicine operations
    async searchMedicines(query) {
        const results = dataManager.searchMedicines(query);
        this.displaySearchResults(results);
    }

    filterByCategory(category) {
        // Map display names to database categories
        const categoryMap = {
            'Pain Relief': 'Pain Relief',
            'Vitamins': 'Vitamin',
            'Diabetes Care': 'Diabetes',
            'Heart Care': 'Cardiac',
            'Antibiotics': 'Antibiotic',
            'Wellness': 'Wellness'
        };

        const dbCategory = categoryMap[category] || category;
        const results = dataManager.searchMedicines('', dbCategory);
        this.displaySearchResults(results, `${category} Medicines`);
        this.showMedicineStore();
    }

    displaySearchResults(medicines, title = 'Search Results') {
        // Create or update the search results section
        let resultsSection = document.getElementById('medicine-search-results');
        
        if (!resultsSection) {
            resultsSection = document.createElement('div');
            resultsSection.id = 'medicine-search-results';
            resultsSection.className = 'medicine-search-results';
            
            const medicineStoreSection = document.getElementById('medicine-store');
            medicineStoreSection.appendChild(resultsSection);
        }

        const html = `
            <div class="search-results-header">
                <h3><i class="fas fa-search"></i> ${title}</h3>
                <span class="results-count">${medicines.length} medicines found</span>
            </div>
            <div class="medicines-grid">
                ${medicines.map(medicine => `
                    <div class="medicine-card" data-medicine-id="${medicine.id}">
                        <div class="medicine-image">
                            <img src="${medicine.image}" alt="${medicine.name}" onerror="this.src='https://via.placeholder.com/150/E0E0E0/757575?text=Medicine'">
                            ${!medicine.prescriptionRequired ? '<span class="otc-badge">OTC</span>' : '<span class="rx-badge">℞</span>'}
                        </div>
                        <div class="medicine-info">
                            <h4 class="medicine-name">${medicine.name}</h4>
                            <p class="medicine-generic">${medicine.genericName}</p>
                            <p class="medicine-strength">${medicine.strength} • ${medicine.type}</p>
                            <p class="medicine-manufacturer">${medicine.manufacturer}</p>
                            <div class="medicine-price">
                                <span class="price">₹${medicine.price}</span>
                                <span class="per-unit">per ${medicine.type.toLowerCase()}</span>
                            </div>
                            <div class="medicine-actions">
                                <button class="btn-secondary btn-small" onclick="medicineStore.viewMedicine('${medicine.id}')">
                                    <i class="fas fa-eye"></i> View
                                </button>
                                <button class="btn-primary btn-small" onclick="medicineStore.addToCart('${medicine.id}')">
                                    <i class="fas fa-cart-plus"></i> Add
                                </button>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;

        resultsSection.innerHTML = html;
        resultsSection.scrollIntoView({ behavior: 'smooth' });
    }

    viewMedicine(medicineId) {
        const medicine = dataManager.getMedicineById(medicineId);
        if (!medicine) return;

        const availablePharmacies = dataManager.getAvailablePharmaciesForMedicine(medicineId);
        
        // Create modal content
        const modalContent = `
            <div class="medicine-detail-modal">
                <div class="medicine-detail-header">
                    <div class="medicine-detail-image">
                        <img src="${medicine.image}" alt="${medicine.name}" onerror="this.src='https://via.placeholder.com/200/E0E0E0/757575?text=Medicine'">
                    </div>
                    <div class="medicine-detail-info">
                        <h2>${medicine.name}</h2>
                        <p class="generic-name">${medicine.genericName}</p>
                        <p class="strength">${medicine.strength} • ${medicine.type}</p>
                        <p class="manufacturer">By ${medicine.manufacturer}</p>
                        <div class="price-info">
                            <span class="price">₹${medicine.price}</span>
                            <span class="per-unit">per ${medicine.type.toLowerCase()}</span>
                        </div>
                        ${medicine.prescriptionRequired ? 
                            '<div class="prescription-required"><i class="fas fa-prescription"></i> Prescription Required</div>' :
                            '<div class="otc-medicine"><i class="fas fa-check-circle"></i> Available without prescription</div>'
                        }
                    </div>
                </div>
                
                <div class="medicine-detail-content">
                    <div class="medicine-description">
                        <h4>Description</h4>
                        <p>${medicine.description}</p>
                    </div>
                    
                    <div class="medicine-dosage">
                        <h4>Dosage</h4>
                        <p>${medicine.dosage}</p>
                    </div>
                    
                    <div class="medicine-side-effects">
                        <h4>Side Effects</h4>
                        <ul>
                            ${medicine.sideEffects.map(effect => `<li>${effect}</li>`).join('')}
                        </ul>
                    </div>
                    
                    <div class="available-pharmacies">
                        <h4>Available at (${availablePharmacies.length} pharmacies)</h4>
                        <div class="pharmacies-list">
                            ${availablePharmacies.map(pharmacy => `
                                <div class="pharmacy-item">
                                    <div class="pharmacy-info">
                                        <strong>${pharmacy.name}</strong>
                                        <p>${pharmacy.address}</p>
                                    </div>
                                    <button class="btn-outline btn-small" onclick="medicineStore.selectPharmacyAndAdd('${pharmacy.id}', '${medicine.id}')">
                                        Select & Add
                                    </button>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
                
                <div class="medicine-detail-actions">
                    <button class="btn-secondary" onclick="medicineStore.closeModal()">Close</button>
                    <button class="btn-primary" onclick="medicineStore.addToCart('${medicine.id}')">
                        <i class="fas fa-cart-plus"></i> Add to Cart
                    </button>
                </div>
            </div>
        `;

        this.showModal('Medicine Details', modalContent);
    }

    addToCart(medicineId, quantity = 1) {
        const medicine = dataManager.getMedicineById(medicineId);
        if (!medicine) return;

        // Check if medicine already in cart
        const existingItem = this.cart.find(item => item.medicineId === medicineId);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.cart.push({
                medicineId,
                medicine,
                quantity,
                addedAt: new Date()
            });
        }

        this.saveCart();
        this.updateCartUI();
        this.showToast(`${medicine.name} added to cart`, 'success');
    }

    removeFromCart(medicineId) {
        this.cart = this.cart.filter(item => item.medicineId !== medicineId);
        this.saveCart();
        this.updateCartUI();
    }

    updateCartQuantity(medicineId, quantity) {
        const item = this.cart.find(item => item.medicineId === medicineId);
        if (item) {
            item.quantity = Math.max(1, quantity);
            this.saveCart();
            this.updateCartUI();
        }
    }

    saveCart() {
        localStorage.setItem(`cart_${this.currentUser.uid}`, JSON.stringify(this.cart));
    }

    updateCartUI() {
        const cartCount = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        const cartBadges = document.querySelectorAll('.cart-badge');
        
        cartBadges.forEach(badge => {
            badge.textContent = cartCount;
            badge.style.display = cartCount > 0 ? 'block' : 'none';
        });
    }

    showCart() {
        if (this.cart.length === 0) {
            this.showToast('Your cart is empty', 'info');
            return;
        }

        const cartTotal = this.calculateCartTotal();
        
        const modalContent = `
            <div class="cart-modal">
                <div class="cart-header">
                    <h3><i class="fas fa-shopping-cart"></i> Your Cart (${this.cart.length} items)</h3>
                </div>
                
                <div class="cart-items">
                    ${this.cart.map(item => `
                        <div class="cart-item" data-medicine-id="${item.medicineId}">
                            <div class="item-image">
                                <img src="${item.medicine.image}" alt="${item.medicine.name}">
                            </div>
                            <div class="item-info">
                                <h4>${item.medicine.name}</h4>
                                <p>${item.medicine.strength} • ${item.medicine.type}</p>
                                <p class="item-price">₹${item.medicine.price} each</p>
                            </div>
                            <div class="item-quantity">
                                <button class="qty-btn" onclick="medicineStore.updateCartQuantity('${item.medicineId}', ${item.quantity - 1})">
                                    <i class="fas fa-minus"></i>
                                </button>
                                <span class="qty-value">${item.quantity}</span>
                                <button class="qty-btn" onclick="medicineStore.updateCartQuantity('${item.medicineId}', ${item.quantity + 1})">
                                    <i class="fas fa-plus"></i>
                                </button>
                            </div>
                            <div class="item-total">
                                ₹${item.medicine.price * item.quantity}
                            </div>
                            <button class="remove-btn" onclick="medicineStore.removeFromCart('${item.medicineId}')">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    `).join('')}
                </div>
                
                <div class="cart-summary">
                    <div class="summary-row">
                        <span>Subtotal:</span>
                        <span>₹${cartTotal}</span>
                    </div>
                    <div class="summary-row">
                        <span>Delivery Fee:</span>
                        <span>${cartTotal >= 200 ? '₹0 (FREE)' : '₹20'}</span>
                    </div>
                    <div class="summary-row total">
                        <span>Total:</span>
                        <span>₹${cartTotal >= 200 ? cartTotal : cartTotal + 20}</span>
                    </div>
                </div>
                
                <div class="cart-actions">
                    <button class="btn-secondary" onclick="medicineStore.closeModal()">Continue Shopping</button>
                    <button class="btn-primary" onclick="medicineStore.proceedToCheckout()">
                        <i class="fas fa-credit-card"></i> Proceed to Checkout
                    </button>
                </div>
            </div>
        `;

        this.showModal('Shopping Cart', modalContent);
    }

    calculateCartTotal() {
        return this.cart.reduce((total, item) => total + (item.medicine.price * item.quantity), 0);
    }

    proceedToCheckout() {
        if (this.cart.length === 0) {
            this.showToast('Your cart is empty', 'error');
            return;
        }

        // Show pharmacy selection if not selected
        if (!this.selectedPharmacy) {
            this.showPharmacySelection();
            return;
        }

        this.showCheckout();
    }

    showPharmacySelection() {
        const availablePharmacies = dataManager.pharmacies;
        
        const modalContent = `
            <div class="pharmacy-selection-modal">
                <div class="selection-header">
                    <h3><i class="fas fa-store"></i> Select Pharmacy</h3>
                    <p>Choose a pharmacy to fulfill your order</p>
                </div>
                
                <div class="pharmacies-list">
                    ${availablePharmacies.map(pharmacy => `
                        <div class="pharmacy-option" data-pharmacy-id="${pharmacy.id}">
                            <div class="pharmacy-info">
                                <h4>${pharmacy.name}</h4>
                                <p class="address">${pharmacy.address}</p>
                                <p class="phone">${pharmacy.phone}</p>
                                <div class="pharmacy-features">
                                    <span class="rating">★ ${pharmacy.rating}</span>
                                    ${pharmacy.deliveryAvailable ? 
                                        '<span class="delivery-available">🚚 Delivery Available</span>' : 
                                        '<span class="delivery-not-available">❌ No Delivery</span>'
                                    }
                                </div>
                            </div>
                            <button class="btn-primary" onclick="medicineStore.selectPharmacyForOrder('${pharmacy.id}')">
                                Select This Pharmacy
                            </button>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        this.showModal('Select Pharmacy', modalContent);
    }

    selectPharmacyForOrder(pharmacyId) {
        this.selectedPharmacy = dataManager.getPharmacyById(pharmacyId);
        this.closeModal();
        this.showCheckout();
    }

    showCheckout() {
        const cartTotal = this.calculateCartTotal();
        const deliveryFee = cartTotal >= 200 ? 0 : 20;
        const grandTotal = cartTotal + deliveryFee;

        const modalContent = `
            <div class="checkout-modal">
                <div class="checkout-header">
                    <h3><i class="fas fa-credit-card"></i> Checkout</h3>
                </div>
                
                <div class="checkout-content">
                    <div class="order-summary">
                        <h4>Order Summary</h4>
                        <div class="selected-pharmacy">
                            <strong>Pharmacy:</strong> ${this.selectedPharmacy.name}
                            <p>${this.selectedPharmacy.address}</p>
                        </div>
                        
                        <div class="order-items-summary">
                            ${this.cart.map(item => `
                                <div class="item-summary">
                                    <span>${item.medicine.name} × ${item.quantity}</span>
                                    <span>₹${item.medicine.price * item.quantity}</span>
                                </div>
                            `).join('')}
                        </div>
                        
                        <div class="price-breakdown">
                            <div class="price-row">
                                <span>Subtotal:</span>
                                <span>₹${cartTotal}</span>
                            </div>
                            <div class="price-row">
                                <span>Delivery Fee:</span>
                                <span>₹${deliveryFee}</span>
                            </div>
                            <div class="price-row total">
                                <span>Total:</span>
                                <span>₹${grandTotal}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="delivery-details">
                        <h4>Delivery Details</h4>
                        <div class="form-group">
                            <label for="delivery-address">Delivery Address *</label>
                            <textarea id="delivery-address" placeholder="Enter your complete delivery address..." required></textarea>
                        </div>
                        <div class="form-group">
                            <label for="phone-number">Phone Number *</label>
                            <input type="tel" id="phone-number" placeholder="Your phone number" required>
                        </div>
                        <div class="form-group">
                            <label for="order-notes">Special Instructions (Optional)</label>
                            <textarea id="order-notes" placeholder="Any special instructions for the pharmacy or delivery person..."></textarea>
                        </div>
                    </div>
                    
                    <div class="payment-method">
                        <h4>Payment Method</h4>
                        <div class="payment-options">
                            <label class="payment-option">
                                <input type="radio" name="payment" value="cod" checked>
                                <span class="payment-label">
                                    <i class="fas fa-money-bill-wave"></i>
                                    Cash on Delivery
                                </span>
                            </label>
                            <label class="payment-option">
                                <input type="radio" name="payment" value="online">
                                <span class="payment-label">
                                    <i class="fas fa-credit-card"></i>
                                    Online Payment
                                </span>
                            </label>
                        </div>
                    </div>
                </div>
                
                <div class="checkout-actions">
                    <button class="btn-secondary" onclick="medicineStore.closeModal()">Cancel</button>
                    <button class="btn-primary" onclick="medicineStore.placeOrder()">
                        <i class="fas fa-check"></i> Place Order (₹${grandTotal})
                    </button>
                </div>
            </div>
        `;

        this.showModal('Checkout', modalContent, 'large');
    }

    placeOrder() {
        const deliveryAddress = document.getElementById('delivery-address').value.trim();
        const phoneNumber = document.getElementById('phone-number').value.trim();
        const orderNotes = document.getElementById('order-notes').value.trim();
        const paymentMethod = document.querySelector('input[name="payment"]:checked').value;

        if (!deliveryAddress) {
            this.showToast('Please enter delivery address', 'error');
            return;
        }

        if (!phoneNumber) {
            this.showToast('Please enter phone number', 'error');
            return;
        }

        const cartTotal = this.calculateCartTotal();
        const deliveryFee = cartTotal >= 200 ? 0 : 20;
        const grandTotal = cartTotal + deliveryFee;

        const orderData = {
            patientId: this.currentUser.uid,
            patientName: this.currentUser.displayName || this.currentUser.email,
            patientPhone: phoneNumber,
            pharmacyId: this.selectedPharmacy.id,
            pharmacy: this.selectedPharmacy,
            items: this.cart.map(item => ({
                medicineId: item.medicineId,
                name: item.medicine.name,
                quantity: item.quantity,
                price: item.medicine.price,
                total: item.medicine.price * item.quantity
            })),
            totalAmount: cartTotal,
            subtotal: cartTotal,
            deliveryFee: deliveryFee,
            total: grandTotal,
            paymentMethod: paymentMethod,
            deliveryAddress: deliveryAddress,
            notes: orderNotes
        };

        const order = dataManager.createOrder(orderData);

        if (order) {
            this.closeModal();
            
            // If online payment is selected, proceed to payment
            if (paymentMethod === 'online' && typeof paymentSystem !== 'undefined') {
                paymentSystem.showPaymentModal(order.id);
            } else {
                // For COD, show success immediately
                this.handleOrderSuccess(order);
            }
        }
    }
    
    handleOrderSuccess(order) {
        // Clear cart
        this.cart = [];
        this.saveCart();
        this.updateCartUI();
        
        // Show success modal
        this.showOrderSuccess(order);
        this.loadActiveOrders(); // Refresh active orders
        
        // Create success notification
        if (typeof notificationSystem !== 'undefined') {
            notificationSystem.createNotification({
                title: 'Order Placed Successfully',
                message: `Order #${order.id} has been placed successfully`,
                type: 'order_placed',
                priority: 'normal',
                orderId: order.id
            });
        }
    }

    showOrderSuccess(order) {
        const modalContent = `
            <div class="order-success-modal">
                <div class="success-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <h3>Order Placed Successfully!</h3>
                <p>Your order has been sent to the pharmacy for confirmation.</p>
                
                <div class="order-details">
                    <div class="detail-row">
                        <span>Order ID:</span>
                        <strong>#${order.id.split('_')[1]}</strong>
                    </div>
                    <div class="detail-row">
                        <span>Pharmacy:</span>
                        <strong>${this.selectedPharmacy.name}</strong>
                    </div>
                    <div class="detail-row">
                        <span>Total Amount:</span>
                        <strong>₹${order.grandTotal}</strong>
                    </div>
                    <div class="detail-row">
                        <span>Estimated Delivery:</span>
                        <strong>${new Date(order.estimatedDeliveryTime).toLocaleString()}</strong>
                    </div>
                </div>
                
                <div class="success-actions">
                    <button class="btn-secondary" onclick="medicineStore.closeModal()">Continue Shopping</button>
                    <button class="btn-primary" onclick="medicineStore.trackOrder('${order.id}')">Track Order</button>
                </div>
            </div>
        `;

        this.showModal('Order Confirmation', modalContent);
    }

    // Order tracking
    trackOrder(orderId) {
        const order = dataManager.getOrderById(orderId);
        if (!order) return;

        const pharmacy = dataManager.getPharmacyById(order.pharmacyId);
        const statusSteps = [
            { key: 'pending', label: 'Order Placed', icon: 'fas fa-shopping-cart' },
            { key: 'confirmed', label: 'Confirmed by Pharmacy', icon: 'fas fa-check-circle' },
            { key: 'packed', label: 'Packed & Ready', icon: 'fas fa-box' },
            { key: 'picked_up', label: 'Picked Up', icon: 'fas fa-truck' },
            { key: 'out_for_delivery', label: 'Out for Delivery', icon: 'fas fa-shipping-fast' },
            { key: 'delivered', label: 'Delivered', icon: 'fas fa-check-double' }
        ];

        const currentStatusIndex = statusSteps.findIndex(step => step.key === order.status);

        const modalContent = `
            <div class="order-tracking-modal">
                <div class="tracking-header">
                    <h3><i class="fas fa-eye"></i> Track Order #${order.id.split('_')[1]}</h3>
                    <div class="order-status status-${order.status}">
                        ${this.getStatusText(order.status)}
                    </div>
                </div>
                
                <div class="order-info">
                    <div class="info-grid">
                        <div class="info-item">
                            <span>Pharmacy:</span>
                            <strong>${pharmacy?.name}</strong>
                        </div>
                        <div class="info-item">
                            <span>Items:</span>
                            <strong>${order.items.length} medicine${order.items.length > 1 ? 's' : ''}</strong>
                        </div>
                        <div class="info-item">
                            <span>Total:</span>
                            <strong>₹${order.grandTotal}</strong>
                        </div>
                        <div class="info-item">
                            <span>Order Date:</span>
                            <strong>${new Date(order.timestamps.created).toLocaleDateString()}</strong>
                        </div>
                    </div>
                </div>
                
                <div class="tracking-timeline">
                    ${statusSteps.map((step, index) => `
                        <div class="timeline-item ${index <= currentStatusIndex ? 'completed' : ''} ${index === currentStatusIndex ? 'current' : ''}">
                            <div class="timeline-icon">
                                <i class="${step.icon}"></i>
                            </div>
                            <div class="timeline-content">
                                <h4>${step.label}</h4>
                                ${order.timestamps[step.key] ? 
                                    `<p>${new Date(order.timestamps[step.key]).toLocaleString()}</p>` : 
                                    ''
                                }
                            </div>
                        </div>
                    `).join('')}
                </div>
                
                <div class="order-items-list">
                    <h4>Order Items</h4>
                    ${order.items.map(item => `
                        <div class="order-item">
                            <span class="item-name">${item.medicineName}</span>
                            <span class="item-quantity">× ${item.quantity}</span>
                            <span class="item-total">₹${item.total}</span>
                        </div>
                    `).join('')}
                </div>
                
                <div class="tracking-actions">
                    <button class="btn-secondary" onclick="medicineStore.closeModal()">Close</button>
                    ${pharmacy ? 
                        `<button class="btn-outline" onclick="medicineStore.callPharmacy('${pharmacy.phone}')">
                            <i class="fas fa-phone"></i> Call Pharmacy
                        </button>` : ''
                    }
                </div>
            </div>
        `;

        this.showModal('Order Tracking', modalContent, 'large');
    }

    // Utility functions
    renderStars(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;
        let starsHtml = '';

        for (let i = 0; i < fullStars; i++) {
            starsHtml += '<i class="fas fa-star"></i>';
        }

        if (hasHalfStar) {
            starsHtml += '<i class="fas fa-star-half-alt"></i>';
        }

        const emptyStars = 5 - Math.ceil(rating);
        for (let i = 0; i < emptyStars; i++) {
            starsHtml += '<i class="far fa-star"></i>';
        }

        return starsHtml;
    }

    getStatusText(status) {
        const statusMap = {
            [ORDER_STATUS.PENDING]: 'Order Placed',
            [ORDER_STATUS.CONFIRMED]: 'Confirmed',
            [ORDER_STATUS.PACKED]: 'Packed',
            [ORDER_STATUS.PICKED_UP]: 'Picked Up',
            [ORDER_STATUS.OUT_FOR_DELIVERY]: 'Out for Delivery',
            [ORDER_STATUS.DELIVERED]: 'Delivered',
            [ORDER_STATUS.CANCELLED]: 'Cancelled'
        };
        return statusMap[status] || status;
    }

    showMedicineStore() {
        const medicineStoreSection = document.getElementById('medicine-store');
        if (medicineStoreSection) {
            // Switch to medicine store section
            document.querySelectorAll('.section').forEach(section => {
                section.classList.remove('active');
            });
            document.querySelectorAll('.nav-item, .mobile-nav-item').forEach(item => {
                item.classList.remove('active');
                if (item.getAttribute('data-section') === 'medicine-store') {
                    item.classList.add('active');
                }
            });
            
            medicineStoreSection.classList.add('active');
            medicineStoreSection.scrollIntoView({ behavior: 'smooth' });
        }
    }

    callPharmacy(phoneNumber) {
        if (confirm(`Call ${phoneNumber}?`)) {
            window.open(`tel:${phoneNumber}`);
        }
    }

    updateLocationDisplay() {
        if (this.currentLocation) {
            const locationText = `Location detected (${this.currentLocation.lat.toFixed(4)}, ${this.currentLocation.lng.toFixed(4)})`;
            
            const locationElements = document.querySelectorAll('#user-location-display, #current-location-text');
            locationElements.forEach(el => {
                if (el) el.textContent = locationText;
            });
        }
    }

    debounceSearch(query, delay) {
        clearTimeout(this.searchTimeout);
        this.searchTimeout = setTimeout(() => {
            this.searchMedicines(query);
        }, delay);
    }

    // Modal system
    showModal(title, content, size = 'normal') {
        // Remove existing modal if any
        this.closeModal();

        const modal = document.createElement('div');
        modal.className = `modal-overlay ${size}`;
        modal.id = 'medicine-modal';
        
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="modal-close" onclick="medicineStore.closeModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        
        // Close modal when clicking outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeModal();
            }
        });

        // Close modal with Escape key
        document.addEventListener('keydown', this.handleModalEscape);
    }

    closeModal() {
        const modal = document.getElementById('medicine-modal');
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
        // Remove existing toasts
        const existingToasts = document.querySelectorAll('.medicine-toast');
        existingToasts.forEach(toast => toast.remove());

        const toast = document.createElement('div');
        toast.className = `medicine-toast toast-${type}`;
        toast.innerHTML = `
            <div class="toast-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;

        document.body.appendChild(toast);

        // Auto remove after 3 seconds
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 3000);
    }
}

// Global instance
const medicineStore = new MedicineStore();

// Export for global use
window.medicineStore = medicineStore;