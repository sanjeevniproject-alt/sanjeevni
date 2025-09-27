// Payment Processing System

class PaymentSystem {
    constructor() {
        this.currentOrder = null;
        this.paymentMethods = {
            cod: { name: 'Cash on Delivery', enabled: true },
            card: { name: 'Credit/Debit Card', enabled: true },
            upi: { name: 'UPI', enabled: true },
            netbanking: { name: 'Net Banking', enabled: true },
            wallet: { name: 'Digital Wallet', enabled: true }
        };
        this.processingPayment = false;
    }

    init() {
        this.bindEvents();
        console.log('Payment System initialized');
    }

    bindEvents() {
        // Payment method selection
        document.addEventListener('change', (e) => {
            if (e.target.matches('input[name="payment-method"]')) {
                this.handlePaymentMethodChange(e.target.value);
            }
        });

        // Payment form submission
        document.addEventListener('submit', (e) => {
            if (e.target.matches('#payment-form')) {
                e.preventDefault();
                this.processPayment();
            }
        });

        // Payment modal events
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-action="proceed-payment"]')) {
                const orderId = e.target.getAttribute('data-order-id');
                this.showPaymentModal(orderId);
            } else if (e.target.matches('[data-action="cancel-payment"]')) {
                this.hidePaymentModal();
            }
        });
    }

    showPaymentModal(orderId) {
        const order = this.getOrder(orderId);
        if (!order) {
            this.showError('Order not found');
            return;
        }

        this.currentOrder = order;
        this.createPaymentModal();
    }

    createPaymentModal() {
        // Remove existing modal
        const existingModal = document.getElementById('payment-modal');
        if (existingModal) existingModal.remove();

        const modal = document.createElement('div');
        modal.id = 'payment-modal';
        modal.className = 'modal-overlay active';
        
        modal.innerHTML = `
            <div class="modal-container">
                <div class="modal-header">
                    <h3><i class="fas fa-credit-card"></i> Payment</h3>
                    <button class="modal-close" data-action="cancel-payment">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    ${this.renderOrderSummary()}
                    ${this.renderPaymentMethods()}
                    ${this.renderPaymentForm()}
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-action="cancel-payment">
                        Cancel
                    </button>
                    <button type="submit" form="payment-form" class="btn btn-primary" id="pay-button">
                        <i class="fas fa-credit-card"></i>
                        Pay ₹${this.currentOrder.total}
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        
        // Initialize payment method
        this.handlePaymentMethodChange('cod');
    }

    renderOrderSummary() {
        const order = this.currentOrder;
        
        return `
            <div class="payment-section">
                <h4>Order Summary</h4>
                <div class="order-summary">
                    <div class="order-details">
                        <div class="detail-row">
                            <span>Order ID:</span>
                            <strong>${order.id}</strong>
                        </div>
                        <div class="detail-row">
                            <span>Pharmacy:</span>
                            <span>${order.pharmacy.name}</span>
                        </div>
                        <div class="detail-row">
                            <span>Items:</span>
                            <span>${order.items.length} item(s)</span>
                        </div>
                        <div class="detail-row">
                            <span>Subtotal:</span>
                            <span>₹${order.subtotal}</span>
                        </div>
                        <div class="detail-row">
                            <span>Delivery Fee:</span>
                            <span>₹${order.deliveryFee}</span>
                        </div>
                        <div class="detail-row total-row">
                            <span>Total:</span>
                            <strong>₹${order.total}</strong>
                        </div>
                    </div>
                    <div class="order-items">
                        ${order.items.map(item => `
                            <div class="order-item">
                                <span>${item.name} x ${item.quantity}</span>
                                <span>₹${item.price * item.quantity}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    renderPaymentMethods() {
        const methods = Object.entries(this.paymentMethods)
            .filter(([key, method]) => method.enabled)
            .map(([key, method]) => `
                <label class="payment-method">
                    <input type="radio" name="payment-method" value="${key}" ${key === 'cod' ? 'checked' : ''}>
                    <div class="payment-method-content">
                        <i class="fas fa-${this.getPaymentIcon(key)}"></i>
                        <span>${method.name}</span>
                        ${key === 'cod' ? '<span class="recommended-badge">Recommended</span>' : ''}
                    </div>
                </label>
            `).join('');

        return `
            <div class="payment-section">
                <h4>Payment Method</h4>
                <div class="payment-methods">
                    ${methods}
                </div>
            </div>
        `;
    }

    renderPaymentForm() {
        return `
            <div class="payment-section">
                <form id="payment-form">
                    <div id="payment-details">
                        <!-- Payment method specific details will be rendered here -->
                    </div>
                    <div class="payment-security">
                        <div class="security-badges">
                            <i class="fas fa-shield-alt"></i>
                            <span>Secure Payment</span>
                            <i class="fas fa-lock"></i>
                            <span>SSL Encrypted</span>
                        </div>
                    </div>
                </form>
            </div>
        `;
    }

    handlePaymentMethodChange(method) {
        const detailsContainer = document.getElementById('payment-details');
        const payButton = document.getElementById('pay-button');
        
        if (!detailsContainer || !payButton) return;

        // Update button text
        if (method === 'cod') {
            payButton.innerHTML = `
                <i class="fas fa-truck"></i>
                Place Order (COD)
            `;
        } else {
            payButton.innerHTML = `
                <i class="fas fa-credit-card"></i>
                Pay ₹${this.currentOrder.total}
            `;
        }

        // Render method-specific details
        switch (method) {
            case 'cod':
                detailsContainer.innerHTML = this.renderCODDetails();
                break;
            case 'card':
                detailsContainer.innerHTML = this.renderCardDetails();
                break;
            case 'upi':
                detailsContainer.innerHTML = this.renderUPIDetails();
                break;
            case 'netbanking':
                detailsContainer.innerHTML = this.renderNetBankingDetails();
                break;
            case 'wallet':
                detailsContainer.innerHTML = this.renderWalletDetails();
                break;
            default:
                detailsContainer.innerHTML = '';
        }
    }

    renderCODDetails() {
        return `
            <div class="payment-method-details cod-details">
                <div class="cod-info">
                    <div class="info-item">
                        <i class="fas fa-truck text-primary"></i>
                        <div>
                            <h5>Cash on Delivery</h5>
                            <p>Pay when your order is delivered to your doorstep</p>
                        </div>
                    </div>
                    <div class="cod-notes">
                        <h6>Please Note:</h6>
                        <ul>
                            <li>Keep exact change ready</li>
                            <li>Payment accepted in cash only</li>
                            <li>Order will be dispatched immediately</li>
                            <li>Delivery partner will collect payment</li>
                        </ul>
                    </div>
                </div>
            </div>
        `;
    }

    renderCardDetails() {
        return `
            <div class="payment-method-details card-details">
                <div class="form-group">
                    <label>Card Number</label>
                    <input type="text" class="form-control" placeholder="1234 5678 9012 3456" 
                           maxlength="19" id="card-number" required>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Expiry Date</label>
                        <input type="text" class="form-control" placeholder="MM/YY" 
                               maxlength="5" id="card-expiry" required>
                    </div>
                    <div class="form-group">
                        <label>CVV</label>
                        <input type="text" class="form-control" placeholder="123" 
                               maxlength="4" id="card-cvv" required>
                    </div>
                </div>
                <div class="form-group">
                    <label>Cardholder Name</label>
                    <input type="text" class="form-control" placeholder="John Doe" 
                           id="card-name" required>
                </div>
                <div class="accepted-cards">
                    <span>We accept:</span>
                    <i class="fab fa-cc-visa"></i>
                    <i class="fab fa-cc-mastercard"></i>
                    <i class="fab fa-cc-amex"></i>
                    <i class="fas fa-credit-card"></i>
                </div>
            </div>
        `;
    }

    renderUPIDetails() {
        return `
            <div class="payment-method-details upi-details">
                <div class="form-group">
                    <label>UPI ID</label>
                    <input type="text" class="form-control" placeholder="yourname@upi" 
                           id="upi-id" required>
                </div>
                <div class="upi-apps">
                    <span>Popular UPI Apps:</span>
                    <div class="upi-app-icons">
                        <div class="upi-app">GPay</div>
                        <div class="upi-app">PhonePe</div>
                        <div class="upi-app">Paytm</div>
                        <div class="upi-app">BHIM</div>
                    </div>
                </div>
                <div class="upi-qr">
                    <p>Or scan QR code with your UPI app:</p>
                    <div class="qr-placeholder">
                        <i class="fas fa-qrcode"></i>
                        <span>QR Code will appear here</span>
                    </div>
                </div>
            </div>
        `;
    }

    renderNetBankingDetails() {
        return `
            <div class="payment-method-details netbanking-details">
                <div class="form-group">
                    <label>Select Your Bank</label>
                    <select class="form-control" id="bank-select" required>
                        <option value="">Choose your bank</option>
                        <option value="sbi">State Bank of India</option>
                        <option value="hdfc">HDFC Bank</option>
                        <option value="icici">ICICI Bank</option>
                        <option value="axis">Axis Bank</option>
                        <option value="pnb">Punjab National Bank</option>
                        <option value="bob">Bank of Baroda</option>
                        <option value="other">Other Banks</option>
                    </select>
                </div>
                <div class="netbanking-info">
                    <div class="info-item">
                        <i class="fas fa-university text-primary"></i>
                        <div>
                            <h6>Secure Net Banking</h6>
                            <p>You will be redirected to your bank's secure payment gateway</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderWalletDetails() {
        return `
            <div class="payment-method-details wallet-details">
                <div class="wallet-options">
                    <div class="wallet-option">
                        <input type="radio" name="wallet" value="paytm" id="paytm">
                        <label for="paytm">
                            <div class="wallet-logo">Paytm</div>
                        </label>
                    </div>
                    <div class="wallet-option">
                        <input type="radio" name="wallet" value="phonepe" id="phonepe">
                        <label for="phonepe">
                            <div class="wallet-logo">PhonePe</div>
                        </label>
                    </div>
                    <div class="wallet-option">
                        <input type="radio" name="wallet" value="gpay" id="gpay">
                        <label for="gpay">
                            <div class="wallet-logo">GPay</div>
                        </label>
                    </div>
                    <div class="wallet-option">
                        <input type="radio" name="wallet" value="amazonpay" id="amazonpay">
                        <label for="amazonpay">
                            <div class="wallet-logo">Amazon Pay</div>
                        </label>
                    </div>
                </div>
                <div class="wallet-info">
                    <p>You will be redirected to complete the payment</p>
                </div>
            </div>
        `;
    }

    async processPayment() {
        if (this.processingPayment) return;

        const paymentMethod = document.querySelector('input[name="payment-method"]:checked')?.value;
        if (!paymentMethod) {
            this.showError('Please select a payment method');
            return;
        }

        this.processingPayment = true;
        this.showPaymentProcessing();

        try {
            let result;
            
            switch (paymentMethod) {
                case 'cod':
                    result = await this.processCODPayment();
                    break;
                case 'card':
                    result = await this.processCardPayment();
                    break;
                case 'upi':
                    result = await this.processUPIPayment();
                    break;
                case 'netbanking':
                    result = await this.processNetBankingPayment();
                    break;
                case 'wallet':
                    result = await this.processWalletPayment();
                    break;
                default:
                    throw new Error('Invalid payment method');
            }

            if (result.success) {
                await this.handlePaymentSuccess(result);
            } else {
                throw new Error(result.error || 'Payment failed');
            }

        } catch (error) {
            console.error('Payment error:', error);
            this.handlePaymentError(error.message);
        } finally {
            this.processingPayment = false;
            this.hidePaymentProcessing();
        }
    }

    async processCODPayment() {
        // Simulate processing delay
        await this.delay(2000);

        // For COD, we just need to confirm the order
        return {
            success: true,
            paymentId: 'cod_' + Date.now(),
            method: 'cod',
            status: 'confirmed'
        };
    }

    async processCardPayment() {
        // Validate card details
        const cardNumber = document.getElementById('card-number')?.value;
        const cardExpiry = document.getElementById('card-expiry')?.value;
        const cardCVV = document.getElementById('card-cvv')?.value;
        const cardName = document.getElementById('card-name')?.value;

        if (!cardNumber || !cardExpiry || !cardCVV || !cardName) {
            throw new Error('Please fill all card details');
        }

        // Simulate payment processing
        await this.delay(3000);

        // Simulate random success/failure for demo
        const success = Math.random() > 0.1; // 90% success rate

        if (success) {
            return {
                success: true,
                paymentId: 'card_' + Date.now(),
                method: 'card',
                status: 'paid',
                transactionId: 'TXN' + Math.random().toString(36).substr(2, 9).toUpperCase()
            };
        } else {
            throw new Error('Payment declined by bank');
        }
    }

    async processUPIPayment() {
        const upiId = document.getElementById('upi-id')?.value;
        
        if (!upiId) {
            throw new Error('Please enter UPI ID');
        }

        // Simulate UPI processing
        await this.delay(4000);

        const success = Math.random() > 0.05; // 95% success rate

        if (success) {
            return {
                success: true,
                paymentId: 'upi_' + Date.now(),
                method: 'upi',
                status: 'paid',
                upiTransactionId: Math.random().toString(36).substr(2, 12).toUpperCase()
            };
        } else {
            throw new Error('UPI transaction failed');
        }
    }

    async processNetBankingPayment() {
        const bank = document.getElementById('bank-select')?.value;
        
        if (!bank) {
            throw new Error('Please select your bank');
        }

        // Simulate bank redirect and processing
        await this.delay(5000);

        const success = Math.random() > 0.08; // 92% success rate

        if (success) {
            return {
                success: true,
                paymentId: 'nb_' + Date.now(),
                method: 'netbanking',
                status: 'paid',
                bankTransactionId: 'BNK' + Math.random().toString(36).substr(2, 10).toUpperCase()
            };
        } else {
            throw new Error('Net banking transaction failed');
        }
    }

    async processWalletPayment() {
        const wallet = document.querySelector('input[name="wallet"]:checked')?.value;
        
        if (!wallet) {
            throw new Error('Please select a wallet');
        }

        // Simulate wallet processing
        await this.delay(3000);

        const success = Math.random() > 0.06; // 94% success rate

        if (success) {
            return {
                success: true,
                paymentId: 'wallet_' + Date.now(),
                method: 'wallet',
                walletType: wallet,
                status: 'paid',
                walletTransactionId: 'WLT' + Math.random().toString(36).substr(2, 8).toUpperCase()
            };
        } else {
            throw new Error('Wallet payment failed');
        }
    }

    async handlePaymentSuccess(paymentResult) {
        // Update order with payment information
        if (typeof dataManager !== 'undefined') {
            dataManager.updateOrderPayment(this.currentOrder.id, paymentResult);
        }

        // Create payment success notification
        if (typeof notificationSystem !== 'undefined') {
            notificationSystem.createNotification({
                title: 'Payment Successful',
                message: `Payment of ₹${this.currentOrder.total} processed successfully`,
                type: 'payment_received',
                priority: 'normal',
                orderId: this.currentOrder.id
            });
        }

        // Show success modal
        this.showPaymentSuccess(paymentResult);

        // Hide payment modal
        this.hidePaymentModal();

        // Trigger order processing
        this.triggerOrderProcessing();
    }

    handlePaymentError(errorMessage) {
        this.showError(errorMessage);
        
        // Create failure notification
        if (typeof notificationSystem !== 'undefined') {
            notificationSystem.createNotification({
                title: 'Payment Failed',
                message: errorMessage,
                type: 'payment_failed',
                priority: 'high',
                orderId: this.currentOrder.id
            });
        }
    }

    showPaymentSuccess(paymentResult) {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay active';
        modal.innerHTML = `
            <div class="modal-container success-modal">
                <div class="modal-body text-center">
                    <div class="success-icon">
                        <i class="fas fa-check-circle"></i>
                    </div>
                    <h3>Payment Successful!</h3>
                    <p>Your payment of ₹${this.currentOrder.total} has been processed successfully.</p>
                    ${paymentResult.transactionId ? `
                        <div class="transaction-details">
                            <strong>Transaction ID:</strong> ${paymentResult.transactionId}
                        </div>
                    ` : ''}
                    <div class="order-status">
                        <p>Order ID: <strong>${this.currentOrder.id}</strong></p>
                        <p>Your order is being processed and will be delivered soon.</p>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary" onclick="this.closest('.modal-overlay').remove()">
                        Continue
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Auto close after 5 seconds
        setTimeout(() => {
            if (modal.parentNode) {
                modal.remove();
            }
        }, 5000);
    }

    showPaymentProcessing() {
        const loader = document.createElement('div');
        loader.id = 'payment-loader';
        loader.className = 'payment-loader';
        loader.innerHTML = `
            <div class="loader-content">
                <div class="spinner"></div>
                <h4>Processing Payment...</h4>
                <p>Please wait while we process your payment securely</p>
            </div>
        `;
        
        document.body.appendChild(loader);
    }

    hidePaymentProcessing() {
        const loader = document.getElementById('payment-loader');
        if (loader) loader.remove();
    }

    hidePaymentModal() {
        const modal = document.getElementById('payment-modal');
        if (modal) modal.remove();
        this.currentOrder = null;
    }

    triggerOrderProcessing() {
        // Notify other systems that order is ready for processing
        if (typeof pharmacistOrders !== 'undefined') {
            pharmacistOrders.refreshOrders();
        }
        
        if (typeof deliveryOrders !== 'undefined') {
            deliveryOrders.checkForNewOrders();
        }
    }

    // Utility functions
    getOrder(orderId) {
        if (typeof dataManager !== 'undefined') {
            return dataManager.getOrder(orderId);
        }
        return null;
    }

    getPaymentIcon(method) {
        const icons = {
            cod: 'truck',
            card: 'credit-card',
            upi: 'mobile-alt',
            netbanking: 'university',
            wallet: 'wallet'
        };
        return icons[method] || 'credit-card';
    }

    showError(message) {
        if (typeof notificationSystem !== 'undefined') {
            notificationSystem.showSimpleToast(message, 'error');
        } else {
            alert(message);
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Global instance
const paymentSystem = new PaymentSystem();

// Export for global use
window.paymentSystem = paymentSystem;