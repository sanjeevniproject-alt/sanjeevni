// Data Manager - Centralized data management for the healthcare system
// This module handles medicines, orders, and user data

// Sample medicines database
const MEDICINES_DATABASE = [
    {
        id: 'med_001',
        name: 'Paracetamol',
        genericName: 'Acetaminophen',
        strength: '500mg',
        type: 'Tablet',
        category: 'Pain Relief',
        manufacturer: 'GSK',
        price: 25,
        description: 'Effective pain reliever and fever reducer',
        sideEffects: ['Nausea', 'Liver damage (with overdose)'],
        dosage: 'One tablet every 6 hours as needed',
        prescriptionRequired: false,
        image: 'https://via.placeholder.com/150/FF6B6B/FFFFFF?text=Paracetamol',
        inStock: true,
        stockQuantity: 150,
        expiryDate: '2025-12-31',
        pharmacies: ['pharmacy_001', 'pharmacy_002', 'pharmacy_003']
    },
    {
        id: 'med_002',
        name: 'Amoxicillin',
        genericName: 'Amoxicillin',
        strength: '250mg',
        type: 'Capsule',
        category: 'Antibiotic',
        manufacturer: 'Sun Pharma',
        price: 120,
        description: 'Broad-spectrum antibiotic for bacterial infections',
        sideEffects: ['Nausea', 'Diarrhea', 'Allergic reactions'],
        dosage: 'One capsule three times daily',
        prescriptionRequired: true,
        image: 'https://via.placeholder.com/150/4ECDC4/FFFFFF?text=Amoxicillin',
        inStock: true,
        stockQuantity: 80,
        expiryDate: '2025-08-15',
        pharmacies: ['pharmacy_001', 'pharmacy_003']
    },
    {
        id: 'med_003',
        name: 'Ibuprofen',
        genericName: 'Ibuprofen',
        strength: '400mg',
        type: 'Tablet',
        category: 'Anti-inflammatory',
        manufacturer: 'Cipla',
        price: 35,
        description: 'Non-steroidal anti-inflammatory drug (NSAID)',
        sideEffects: ['Stomach upset', 'Headache', 'Dizziness'],
        dosage: 'One tablet every 8 hours with food',
        prescriptionRequired: false,
        image: 'https://via.placeholder.com/150/95E1D3/FFFFFF?text=Ibuprofen',
        inStock: true,
        stockQuantity: 200,
        expiryDate: '2026-01-20',
        pharmacies: ['pharmacy_002', 'pharmacy_003']
    },
    {
        id: 'med_004',
        name: 'Metformin',
        genericName: 'Metformin HCI',
        strength: '500mg',
        type: 'Tablet',
        category: 'Diabetes',
        manufacturer: 'Dr. Reddy\'s',
        price: 85,
        description: 'Blood sugar control medication for Type 2 diabetes',
        sideEffects: ['Nausea', 'Diarrhea', 'Metallic taste'],
        dosage: 'One tablet twice daily with meals',
        prescriptionRequired: true,
        image: 'https://via.placeholder.com/150/F8B500/FFFFFF?text=Metformin',
        inStock: true,
        stockQuantity: 120,
        expiryDate: '2025-11-30',
        pharmacies: ['pharmacy_001', 'pharmacy_002']
    },
    {
        id: 'med_005',
        name: 'Vitamin D3',
        genericName: 'Cholecalciferol',
        strength: '2000 IU',
        type: 'Capsule',
        category: 'Vitamin',
        manufacturer: 'Himalaya',
        price: 180,
        description: 'Essential vitamin for bone health and immunity',
        sideEffects: ['Rare: Kidney stones', 'Hypercalcemia'],
        dosage: 'One capsule daily',
        prescriptionRequired: false,
        image: 'https://via.placeholder.com/150/6C5CE7/FFFFFF?text=Vitamin+D3',
        inStock: true,
        stockQuantity: 95,
        expiryDate: '2025-09-15',
        pharmacies: ['pharmacy_001', 'pharmacy_002', 'pharmacy_003']
    },
    {
        id: 'med_006',
        name: 'Omeprazole',
        genericName: 'Omeprazole',
        strength: '20mg',
        type: 'Capsule',
        category: 'Gastric',
        manufacturer: 'Ranbaxy',
        price: 95,
        description: 'Proton pump inhibitor for acid reflux and ulcers',
        sideEffects: ['Headache', 'Nausea', 'Diarrhea'],
        dosage: 'One capsule daily before breakfast',
        prescriptionRequired: true,
        image: 'https://via.placeholder.com/150/FD79A8/FFFFFF?text=Omeprazole',
        inStock: true,
        stockQuantity: 60,
        expiryDate: '2025-07-10',
        pharmacies: ['pharmacy_002', 'pharmacy_003']
    },
    {
        id: 'med_007',
        name: 'Cetirizine',
        genericName: 'Cetirizine HCI',
        strength: '10mg',
        type: 'Tablet',
        category: 'Antihistamine',
        manufacturer: 'Lupin',
        price: 45,
        description: 'Antihistamine for allergies and hay fever',
        sideEffects: ['Drowsiness', 'Dry mouth', 'Fatigue'],
        dosage: 'One tablet daily at bedtime',
        prescriptionRequired: false,
        image: 'https://via.placeholder.com/150/00CEC9/FFFFFF?text=Cetirizine',
        inStock: true,
        stockQuantity: 180,
        expiryDate: '2025-10-05',
        pharmacies: ['pharmacy_001', 'pharmacy_003']
    },
    {
        id: 'med_008',
        name: 'Azithromycin',
        genericName: 'Azithromycin',
        strength: '250mg',
        type: 'Tablet',
        category: 'Antibiotic',
        manufacturer: 'Zydus',
        price: 150,
        description: 'Macrolide antibiotic for respiratory infections',
        sideEffects: ['Nausea', 'Diarrhea', 'Stomach pain'],
        dosage: 'One tablet daily for 3-5 days',
        prescriptionRequired: true,
        image: 'https://via.placeholder.com/150/A29BFE/FFFFFF?text=Azithromycin',
        inStock: true,
        stockQuantity: 45,
        expiryDate: '2025-06-20',
        pharmacies: ['pharmacy_001', 'pharmacy_002']
    }
];

// Sample pharmacies database
const PHARMACIES_DATABASE = [
    {
        id: 'pharmacy_001',
        name: 'Apollo Pharmacy',
        address: 'SCO 2475-76, Sector 22C, Chandigarh',
        phone: '+91 172-2662475',
        coordinates: { lat: 30.7267, lng: 76.7790 },
        operatingHours: '8:00 AM - 10:00 PM',
        rating: 4.5,
        deliveryAvailable: true,
        pharmacistId: null // Will be set when pharmacist logs in
    },
    {
        id: 'pharmacy_002',
        name: 'Guardian Pharmacy',
        address: 'SCO 147-148, Sector 34A, Chandigarh',
        phone: '+91 172-2634147',
        coordinates: { lat: 30.7156, lng: 76.7694 },
        operatingHours: '9:00 AM - 9:00 PM',
        rating: 4.3,
        deliveryAvailable: true,
        pharmacistId: null
    },
    {
        id: 'pharmacy_003',
        name: 'MedPlus Pharmacy',
        address: 'SCO 45-46, Sector 15D, Chandigarh',
        phone: '+91 172-2615045',
        coordinates: { lat: 30.7420, lng: 76.7610 },
        operatingHours: '8:30 AM - 9:30 PM',
        rating: 4.6,
        deliveryAvailable: true,
        pharmacistId: null
    }
];

// Order status enum
const ORDER_STATUS = {
    PENDING: 'pending',
    CONFIRMED: 'confirmed',
    PACKED: 'packed',
    PICKED_UP: 'picked_up',
    OUT_FOR_DELIVERY: 'out_for_delivery',
    DELIVERED: 'delivered',
    CANCELLED: 'cancelled'
};

// Payment methods
const PAYMENT_METHODS = {
    CASH_ON_DELIVERY: 'cod',
    ONLINE: 'online',
    UPI: 'upi',
    CARD: 'card'
};

class DataManager {
    constructor() {
        this.medicines = [...MEDICINES_DATABASE];
        this.pharmacies = [...PHARMACIES_DATABASE];
        this.orders = this.loadOrders();
        this.notifications = this.loadNotifications();
    }

    // Medicine operations
    searchMedicines(query = '', category = '', prescriptionRequired = null) {
        return this.medicines.filter(medicine => {
            const matchesQuery = !query || 
                medicine.name.toLowerCase().includes(query.toLowerCase()) ||
                medicine.genericName.toLowerCase().includes(query.toLowerCase()) ||
                medicine.category.toLowerCase().includes(query.toLowerCase());
            
            const matchesCategory = !category || medicine.category === category;
            
            const matchesPrescription = prescriptionRequired === null || 
                medicine.prescriptionRequired === prescriptionRequired;

            return matchesQuery && matchesCategory && matchesPrescription && medicine.inStock;
        });
    }

    getMedicineById(medicineId) {
        return this.medicines.find(med => med.id === medicineId);
    }

    getAvailablePharmaciesForMedicine(medicineId) {
        const medicine = this.getMedicineById(medicineId);
        if (!medicine) return [];
        
        return this.pharmacies.filter(pharmacy => 
            medicine.pharmacies.includes(pharmacy.id)
        );
    }

    // Order operations
    createOrder(orderData) {
        const order = {
            id: 'order_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            patientId: orderData.patientId,
            pharmacyId: orderData.pharmacyId,
            deliveryPersonId: null,
            items: orderData.items,
            totalAmount: orderData.totalAmount,
            deliveryFee: orderData.deliveryFee || 20,
            grandTotal: orderData.totalAmount + (orderData.deliveryFee || 20),
            paymentMethod: orderData.paymentMethod || PAYMENT_METHODS.CASH_ON_DELIVERY,
            deliveryAddress: orderData.deliveryAddress,
            patientPhone: orderData.patientPhone,
            patientName: orderData.patientName,
            status: ORDER_STATUS.PENDING,
            timestamps: {
                created: new Date(),
                confirmed: null,
                packed: null,
                pickedUp: null,
                outForDelivery: null,
                delivered: null
            },
            notes: orderData.notes || '',
            estimatedDeliveryTime: this.calculateEstimatedDeliveryTime()
        };

        this.orders.push(order);
        this.saveOrders();
        
        // Create notifications for pharmacist
        this.createNotification({
            type: 'order_received',
            recipientType: 'pharmacist',
            recipientId: orderData.pharmacyId,
            title: 'New Order Received',
            message: `Order #${order.id} received from ${order.patientName}`,
            orderId: order.id,
            priority: 'high'
        });

        return order;
    }

    updateOrderStatus(orderId, newStatus, updatedBy) {
        const orderIndex = this.orders.findIndex(order => order.id === orderId);
        if (orderIndex === -1) return null;

        const order = this.orders[orderIndex];
        const oldStatus = order.status;
        order.status = newStatus;
        order.timestamps[this.getTimestampKey(newStatus)] = new Date();

        // Handle status-specific updates
        switch (newStatus) {
            case ORDER_STATUS.CONFIRMED:
                this.createNotification({
                    type: 'order_confirmed',
                    recipientType: 'patient',
                    recipientId: order.patientId,
                    title: 'Order Confirmed',
                    message: `Your order #${order.id} has been confirmed by pharmacy`,
                    orderId: order.id
                });
                break;

            case ORDER_STATUS.PACKED:
                this.createNotification({
                    type: 'order_packed',
                    recipientType: 'patient',
                    recipientId: order.patientId,
                    title: 'Order Packed',
                    message: `Your order #${order.id} is packed and ready for pickup`,
                    orderId: order.id
                });
                // Assign to delivery person (simplified - in real app would be more complex)
                this.assignDeliveryPerson(order);
                break;

            case ORDER_STATUS.PICKED_UP:
                order.timestamps.pickedUp = new Date();
                this.createNotification({
                    type: 'order_picked_up',
                    recipientType: 'patient',
                    recipientId: order.patientId,
                    title: 'Order Picked Up',
                    message: `Your order #${order.id} has been picked up by delivery partner`,
                    orderId: order.id
                });
                break;

            case ORDER_STATUS.OUT_FOR_DELIVERY:
                this.createNotification({
                    type: 'out_for_delivery',
                    recipientType: 'patient',
                    recipientId: order.patientId,
                    title: 'Out for Delivery',
                    message: `Your order #${order.id} is out for delivery`,
                    orderId: order.id
                });
                break;

            case ORDER_STATUS.DELIVERED:
                order.timestamps.delivered = new Date();
                this.createNotification({
                    type: 'order_delivered',
                    recipientType: 'patient',
                    recipientId: order.patientId,
                    title: 'Order Delivered',
                    message: `Your order #${order.id} has been delivered successfully`,
                    orderId: order.id
                });
                break;
        }

        this.saveOrders();
        return order;
    }

    assignDeliveryPerson(order) {
        // Simplified assignment - in real app would consider location, availability, etc.
        const availableDeliveryPersons = ['dp_delivery_001', 'dp_delivery_002']; // Mock IDs
        const randomIndex = Math.floor(Math.random() * availableDeliveryPersons.length);
        order.deliveryPersonId = availableDeliveryPersons[randomIndex];

        // Notify delivery person
        this.createNotification({
            type: 'delivery_assigned',
            recipientType: 'delivery',
            recipientId: order.deliveryPersonId,
            title: 'New Delivery Assignment',
            message: `You have been assigned delivery for order #${order.id}`,
            orderId: order.id,
            priority: 'high'
        });
    }

    getOrdersByPatient(patientId) {
        return this.orders.filter(order => order.patientId === patientId)
                          .sort((a, b) => new Date(b.timestamps.created) - new Date(a.timestamps.created));
    }

    getOrdersByPharmacy(pharmacyId) {
        return this.orders.filter(order => order.pharmacyId === pharmacyId)
                          .sort((a, b) => new Date(b.timestamps.created) - new Date(a.timestamps.created));
    }

    getOrdersByDeliveryPerson(deliveryPersonId) {
        return this.orders.filter(order => order.deliveryPersonId === deliveryPersonId)
                          .sort((a, b) => new Date(b.timestamps.created) - new Date(a.timestamps.created));
    }

    getOrderById(orderId) {
        return this.orders.find(order => order.id === orderId);
    }

    // Notification operations
    createNotification(notificationData) {
        const notification = {
            id: 'notif_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            type: notificationData.type,
            recipientType: notificationData.recipientType,
            recipientId: notificationData.recipientId,
            title: notificationData.title,
            message: notificationData.message,
            orderId: notificationData.orderId || null,
            priority: notificationData.priority || 'normal',
            isRead: false,
            timestamp: new Date()
        };

        this.notifications.push(notification);
        this.saveNotifications();
        return notification;
    }

    getNotificationsForUser(userType, userId) {
        return this.notifications.filter(notif => 
            notif.recipientType === userType && notif.recipientId === userId
        ).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }

    markNotificationAsRead(notificationId) {
        const notification = this.notifications.find(notif => notif.id === notificationId);
        if (notification) {
            notification.isRead = true;
            this.saveNotifications();
        }
        return notification;
    }

    // Utility functions
    getTimestampKey(status) {
        const keyMap = {
            [ORDER_STATUS.CONFIRMED]: 'confirmed',
            [ORDER_STATUS.PACKED]: 'packed',
            [ORDER_STATUS.PICKED_UP]: 'pickedUp',
            [ORDER_STATUS.OUT_FOR_DELIVERY]: 'outForDelivery',
            [ORDER_STATUS.DELIVERED]: 'delivered'
        };
        return keyMap[status] || status;
    }

    calculateEstimatedDeliveryTime() {
        // Simple calculation - in real app would consider distance, traffic, etc.
        const now = new Date();
        const estimatedTime = new Date(now.getTime() + (45 * 60 * 1000)); // 45 minutes
        return estimatedTime;
    }

    getMedicineCategories() {
        const categories = [...new Set(this.medicines.map(med => med.category))];
        return categories.sort();
    }

    // Local storage operations
    saveOrders() {
        localStorage.setItem('sanjeevni_orders', JSON.stringify(this.orders));
    }

    loadOrders() {
        const saved = localStorage.getItem('sanjeevni_orders');
        return saved ? JSON.parse(saved) : [];
    }

    saveNotifications() {
        localStorage.setItem('sanjeevni_notifications', JSON.stringify(this.notifications));
    }

    loadNotifications() {
        const saved = localStorage.getItem('sanjeevni_notifications');
        return saved ? JSON.parse(saved) : [];
    }

    // Get pharmacy by ID
    getPharmacyById(pharmacyId) {
        return this.pharmacies.find(pharmacy => pharmacy.id === pharmacyId);
    }

    // Statistics for dashboards
    getPatientOrderStats(patientId) {
        const patientOrders = this.getOrdersByPatient(patientId);
        return {
            totalOrders: patientOrders.length,
            pendingOrders: patientOrders.filter(order => 
                [ORDER_STATUS.PENDING, ORDER_STATUS.CONFIRMED, ORDER_STATUS.PACKED].includes(order.status)
            ).length,
            completedOrders: patientOrders.filter(order => order.status === ORDER_STATUS.DELIVERED).length,
            totalSpent: patientOrders
                .filter(order => order.status === ORDER_STATUS.DELIVERED)
                .reduce((sum, order) => sum + order.grandTotal, 0)
        };
    }

    getPharmacyOrderStats(pharmacyId) {
        const pharmacyOrders = this.getOrdersByPharmacy(pharmacyId);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return {
            totalOrders: pharmacyOrders.length,
            pendingOrders: pharmacyOrders.filter(order => order.status === ORDER_STATUS.PENDING).length,
            todayOrders: pharmacyOrders.filter(order => 
                new Date(order.timestamps.created) >= today
            ).length,
            totalRevenue: pharmacyOrders
                .filter(order => order.status === ORDER_STATUS.DELIVERED)
                .reduce((sum, order) => sum + order.totalAmount, 0)
        };
    }

    // Payment operations
    updateOrderPayment(orderId, paymentData) {
        const orderIndex = this.orders.findIndex(order => order.id === orderId);
        if (orderIndex === -1) return null;

        const order = this.orders[orderIndex];
        order.payment = {
            ...paymentData,
            timestamp: new Date()
        };

        // Update order status based on payment method
        if (paymentData.method === 'cod') {
            order.paymentStatus = 'pending'; // Will be paid on delivery
        } else {
            order.paymentStatus = paymentData.status === 'paid' ? 'completed' : 'failed';
        }

        this.saveOrders();
        return order;
    }

    // Get single order (alias for getOrderById)
    getOrder(orderId) {
        return this.getOrderById(orderId);
    }

    // Clear all data (for testing purposes)
    clearAllData() {
        this.orders = [];
        this.notifications = [];
        localStorage.removeItem('sanjeevni_orders');
        localStorage.removeItem('sanjeevni_notifications');
    }
}

// Global instance
const dataManager = new DataManager();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { DataManager, dataManager, ORDER_STATUS, PAYMENT_METHODS };
} else {
    window.DataManager = DataManager;
    window.dataManager = dataManager;
    window.ORDER_STATUS = ORDER_STATUS;
    window.PAYMENT_METHODS = PAYMENT_METHODS;
}