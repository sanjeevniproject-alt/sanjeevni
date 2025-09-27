// Pharmacy Network Management System
// Handles data flow between Pharmacist, Patient, and Delivery portals

class PharmacyNetwork {
    constructor() {
        this.medicines = new Map();
        this.orders = new Map();
        this.pharmacies = new Map();
        this.users = new Map();
        this.deliveryPersons = new Map();
        this.notifications = new Map();
        
        // Initialize with localStorage for persistence
        this.loadData();
        
        // Auto-save every 30 seconds
        setInterval(() => this.saveData(), 30000);
    }
    
    // ================== DATA PERSISTENCE ==================
    saveData() {
        try {
            localStorage.setItem('pharmacy_medicines', JSON.stringify(Array.from(this.medicines.entries())));
            localStorage.setItem('pharmacy_orders', JSON.stringify(Array.from(this.orders.entries())));
            localStorage.setItem('pharmacy_pharmacies', JSON.stringify(Array.from(this.pharmacies.entries())));
            localStorage.setItem('pharmacy_users', JSON.stringify(Array.from(this.users.entries())));
            localStorage.setItem('pharmacy_delivery', JSON.stringify(Array.from(this.deliveryPersons.entries())));
            console.log('Pharmacy network data saved');
        } catch (error) {
            console.error('Error saving pharmacy data:', error);
        }
    }
    
    loadData() {
        try {
            // Load medicines
            const medicines = localStorage.getItem('pharmacy_medicines');
            if (medicines) {
                this.medicines = new Map(JSON.parse(medicines));
            }
            
            // Load orders
            const orders = localStorage.getItem('pharmacy_orders');
            if (orders) {
                this.orders = new Map(JSON.parse(orders));
            }
            
            // Load pharmacies
            const pharmacies = localStorage.getItem('pharmacy_pharmacies');
            if (pharmacies) {
                this.pharmacies = new Map(JSON.parse(pharmacies));
            }
            
            // Load users
            const users = localStorage.getItem('pharmacy_users');
            if (users) {
                this.users = new Map(JSON.parse(users));
            }
            
            // Load delivery persons
            const delivery = localStorage.getItem('pharmacy_delivery');
            if (delivery) {
                this.deliveryPersons = new Map(JSON.parse(delivery));
            }
            
            console.log('Pharmacy network data loaded');
        } catch (error) {
            console.error('Error loading pharmacy data:', error);
            this.initializeWithDefaults();
        }
    }
    
    initializeWithDefaults() {
        // Initialize with sample pharmacies
        this.addPharmacy({
            id: 'pharmacy_001',
            name: 'Apollo Pharmacy',
            address: 'Golden Temple Road, Heritage Avenue, Amritsar',
            phone: '+91 183-2555001',
            email: 'apollo.amritsar@pharmacy.com',
            license: 'PH-AMR-2024-001',
            owner: 'Dr. Rajesh Kumar',
            isActive: true,
            coordinates: { lat: 31.6340, lng: 74.8723 }
        });
        
        // Initialize with sample delivery persons
        this.addDeliveryPerson({
            id: 'delivery_001',
            name: 'Harpreet Singh',
            phone: '+91 98765-43210',
            email: 'harpreet.delivery@sanjeevni.com',
            vehicle: 'Motorcycle',
            license: 'DL-PB-2024-001',
            isAvailable: true,
            currentLocation: { lat: 31.6340, lng: 74.8723 },
            rating: 4.8,
            completedDeliveries: 156
        });
    }
    
    // ================== PHARMACY MANAGEMENT ==================
    addPharmacy(pharmacyData) {
        const pharmacy = {
            ...pharmacyData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            medicines: new Map(),
            orders: [],
            revenue: 0,
            rating: 4.0,
            reviews: []
        };
        
        this.pharmacies.set(pharmacy.id, pharmacy);
        this.saveData();
        this.notifySystem('pharmacy_added', pharmacy);
        return pharmacy;
    }
    
    getPharmacy(pharmacyId) {
        return this.pharmacies.get(pharmacyId);
    }
    
    // ================== MEDICINE MANAGEMENT ==================
    addMedicine(pharmacyId, medicineData) {
        const pharmacy = this.getPharmacy(pharmacyId);
        if (!pharmacy) {
            throw new Error('Pharmacy not found');
        }
        
        const medicine = {
            id: this.generateId('med'),
            pharmacyId: pharmacyId,
            ...medicineData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            totalSold: 0,
            status: 'active'
        };
        
        // Add to global medicines collection
        this.medicines.set(medicine.id, medicine);
        
        // Add to pharmacy's medicine collection
        if (!pharmacy.medicines) {
            pharmacy.medicines = new Map();
        }
        pharmacy.medicines.set(medicine.id, medicine);
        
        this.saveData();
        this.notifySystem('medicine_added', { pharmacyId, medicine });
        return medicine;
    }
    
    updateMedicine(medicineId, updateData) {
        const medicine = this.medicines.get(medicineId);
        if (!medicine) {
            throw new Error('Medicine not found');
        }
        
        const updatedMedicine = {
            ...medicine,
            ...updateData,
            updatedAt: new Date().toISOString()
        };
        
        this.medicines.set(medicineId, updatedMedicine);
        
        // Update in pharmacy collection
        const pharmacy = this.getPharmacy(medicine.pharmacyId);
        if (pharmacy && pharmacy.medicines) {
            pharmacy.medicines.set(medicineId, updatedMedicine);
        }
        
        this.saveData();
        this.notifySystem('medicine_updated', { medicineId, medicine: updatedMedicine });
        return updatedMedicine;
    }
    
    getMedicinesByPharmacy(pharmacyId) {
        return Array.from(this.medicines.values()).filter(med => med.pharmacyId === pharmacyId);
    }
    
    searchMedicines(query, location = null, radius = 50) {
        const results = Array.from(this.medicines.values()).filter(medicine => {
            const matchesQuery = medicine.name.toLowerCase().includes(query.toLowerCase()) ||
                               medicine.brand.toLowerCase().includes(query.toLowerCase()) ||
                               medicine.category.toLowerCase().includes(query.toLowerCase());
            
            let withinRadius = true;
            if (location) {
                const pharmacy = this.getPharmacy(medicine.pharmacyId);
                if (pharmacy && pharmacy.coordinates) {
                    const distance = this.calculateDistance(
                        location.lat, location.lng,
                        pharmacy.coordinates.lat, pharmacy.coordinates.lng
                    );
                    withinRadius = distance <= radius;
                }
            }
            
            return matchesQuery && withinRadius && medicine.stock > 0 && medicine.status === 'active';
        });
        
        return results.map(medicine => ({
            ...medicine,
            pharmacy: this.getPharmacy(medicine.pharmacyId)
        }));
    }
    
    // ================== ORDER MANAGEMENT ==================
    createOrder(orderData) {
        const order = {
            id: this.generateId('ord'),
            ...orderData,
            status: 'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            timeline: [{
                status: 'pending',
                timestamp: new Date().toISOString(),
                message: 'Order placed successfully'
            }]
        };
        
        this.orders.set(order.id, order);
        this.saveData();
        
        // Broadcast system notification for real-time updates
        this.notifySystem('order_created', order);
        
        // Notify pharmacist
        this.notifyPharmacist(order.pharmacyId, 'new_order', order);
        
        // Notify patient
        this.notifyPatient(order.patientId, 'order_placed', order);
        
        return order;
    }
    
    updateOrderStatus(orderId, status, message = '', assignedDelivery = null) {
        const order = this.orders.get(orderId);
        if (!order) {
            throw new Error('Order not found');
        }
        
        order.status = status;
        order.updatedAt = new Date().toISOString();
        
        if (assignedDelivery) {
            order.deliveryPersonId = assignedDelivery;
        }
        
        // Add timeline entry
        order.timeline.push({
            status: status,
            timestamp: new Date().toISOString(),
            message: message || this.getStatusMessage(status),
            deliveryPerson: assignedDelivery
        });
        
        this.orders.set(orderId, order);
        this.saveData();
        
        // Broadcast system notification for real-time updates
        this.notifySystem('order_status_updated', order);
        
        // Send notifications based on status
        this.handleOrderStatusNotifications(order, status);
        
        return order;
    }
    
    getStatusMessage(status) {
        const messages = {
            'pending': 'Order placed and awaiting pharmacy confirmation',
            'confirmed': 'Order confirmed by pharmacy',
            'preparing': 'Pharmacy is preparing your order',
            'ready': 'Order is ready for pickup/delivery',
            'assigned': 'Delivery person assigned',
            'picked_up': 'Order picked up by delivery person',
            'out_for_delivery': 'Order is out for delivery',
            'delivered': 'Order delivered successfully',
            'cancelled': 'Order has been cancelled',
            'returned': 'Order returned to pharmacy'
        };
        return messages[status] || 'Order status updated';
    }
    
    // ================== DELIVERY MANAGEMENT ==================
    addDeliveryPerson(deliveryData) {
        const deliveryPerson = {
            ...deliveryData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            activeOrders: [],
            earnings: 0,
            totalDeliveries: deliveryData.completedDeliveries || 0
        };
        
        this.deliveryPersons.set(deliveryPerson.id, deliveryPerson);
        this.saveData();
        return deliveryPerson;
    }
    
    assignDelivery(orderId, deliveryPersonId) {
        const order = this.orders.get(orderId);
        const deliveryPerson = this.deliveryPersons.get(deliveryPersonId);
        
        if (!order || !deliveryPerson) {
            throw new Error('Order or delivery person not found');
        }
        
        if (!deliveryPerson.isAvailable) {
            throw new Error('Delivery person is not available');
        }
        
        // Update order
        this.updateOrderStatus(orderId, 'assigned', 'Delivery person assigned', deliveryPersonId);
        
        // Update delivery person
        deliveryPerson.activeOrders.push(orderId);
        deliveryPerson.isAvailable = false;
        this.deliveryPersons.set(deliveryPersonId, deliveryPerson);
        
        // Notify delivery person
        this.notifyDeliveryPerson(deliveryPersonId, 'order_assigned', order);
        
        this.saveData();
        return order;
    }
    
    getAvailableDeliveryPersons(location = null) {
        const available = Array.from(this.deliveryPersons.values()).filter(dp => dp.isAvailable);
        
        if (location) {
            return available.map(dp => ({
                ...dp,
                distance: this.calculateDistance(
                    location.lat, location.lng,
                    dp.currentLocation.lat, dp.currentLocation.lng
                )
            })).sort((a, b) => a.distance - b.distance);
        }
        
        return available;
    }
    
    // ================== NOTIFICATION SYSTEM ==================
    notifySystem(event, data) {
        const notification = {
            id: this.generateId('notif'),
            event: event,
            data: data,
            timestamp: new Date().toISOString()
        };
        
        // Store notification
        if (!this.notifications.has(event)) {
            this.notifications.set(event, []);
        }
        this.notifications.get(event).push(notification);
        
        // Trigger real-time updates
        this.broadcastUpdate(event, data);
        
        console.log(`System notification: ${event}`, data);
    }
    
    notifyPharmacist(pharmacyId, type, data) {
        const notification = {
            id: this.generateId('notif'),
            type: type,
            recipientType: 'pharmacist',
            recipientId: pharmacyId,
            data: data,
            timestamp: new Date().toISOString(),
            read: false
        };
        
        this.storeNotification(notification);
        
        // You could integrate with push notifications, email, SMS here
        console.log(`Pharmacist notification (${pharmacyId}): ${type}`, data);
    }
    
    notifyPatient(patientId, type, data) {
        const notification = {
            id: this.generateId('notif'),
            type: type,
            recipientType: 'patient',
            recipientId: patientId,
            data: data,
            timestamp: new Date().toISOString(),
            read: false
        };
        
        this.storeNotification(notification);
        console.log(`Patient notification (${patientId}): ${type}`, data);
    }
    
    notifyDeliveryPerson(deliveryId, type, data) {
        const notification = {
            id: this.generateId('notif'),
            type: type,
            recipientType: 'delivery',
            recipientId: deliveryId,
            data: data,
            timestamp: new Date().toISOString(),
            read: false
        };
        
        this.storeNotification(notification);
        console.log(`Delivery notification (${deliveryId}): ${type}`, data);
    }
    
    storeNotification(notification) {
        const key = `${notification.recipientType}_${notification.recipientId}`;
        if (!this.notifications.has(key)) {
            this.notifications.set(key, []);
        }
        this.notifications.get(key).push(notification);
        this.saveData();
    }
    
    getNotifications(recipientType, recipientId, unreadOnly = false) {
        const key = `${recipientType}_${recipientId}`;
        const notifications = this.notifications.get(key) || [];
        
        if (unreadOnly) {
            return notifications.filter(n => !n.read);
        }
        
        return notifications.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }
    
    handleOrderStatusNotifications(order, status) {
        switch (status) {
            case 'confirmed':
                this.notifyPatient(order.patientId, 'order_confirmed', order);
                break;
            case 'ready':
                this.notifyPatient(order.patientId, 'order_ready', order);
                // Find available delivery person
                const availableDelivery = this.getAvailableDeliveryPersons();
                if (availableDelivery.length > 0) {
                    // Auto-assign to closest delivery person
                    this.assignDelivery(order.id, availableDelivery[0].id);
                }
                break;
            case 'out_for_delivery':
                this.notifyPatient(order.patientId, 'out_for_delivery', order);
                break;
            case 'delivered':
                this.notifyPatient(order.patientId, 'delivered', order);
                this.notifyPharmacist(order.pharmacyId, 'delivery_completed', order);
                // Release delivery person
                const deliveryPerson = this.deliveryPersons.get(order.deliveryPersonId);
                if (deliveryPerson) {
                    deliveryPerson.isAvailable = true;
                    deliveryPerson.activeOrders = deliveryPerson.activeOrders.filter(id => id !== order.id);
                    deliveryPerson.totalDeliveries++;
                    this.deliveryPersons.set(order.deliveryPersonId, deliveryPerson);
                }
                break;
            case 'cancelled':
                this.notifyPatient(order.patientId, 'order_cancelled', order);
                this.notifyPharmacist(order.pharmacyId, 'order_cancelled', order);
                break;
        }
    }
    
    // ================== UTILITY FUNCTIONS ==================
    generateId(prefix = '') {
        return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    
    calculateDistance(lat1, lng1, lat2, lng2) {
        const R = 6371; // Earth's radius in km
        const dLat = this.degreesToRadians(lat2 - lat1);
        const dLng = this.degreesToRadians(lng2 - lng1);
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(this.degreesToRadians(lat1)) * Math.cos(this.degreesToRadians(lat2)) *
                  Math.sin(dLng/2) * Math.sin(dLng/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    }
    
    degreesToRadians(degrees) {
        return degrees * (Math.PI / 180);
    }
    
    broadcastUpdate(event, data) {
        // This would integrate with WebSocket or Server-Sent Events for real-time updates
        // For now, we'll use custom events
        if (typeof window !== 'undefined') {
            console.log('📡 Broadcasting pharmacy network update:', event, data);
            window.dispatchEvent(new CustomEvent('pharmacy_network_update', {
                detail: { event, data }
            }));
        }
    }
    
    // ================== API-LIKE METHODS ==================
    getOrdersByStatus(status, pharmacyId = null) {
        let orders = Array.from(this.orders.values());
        
        if (status) {
            orders = orders.filter(order => order.status === status);
        }
        
        if (pharmacyId) {
            orders = orders.filter(order => order.pharmacyId === pharmacyId);
        }
        
        return orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    
    getOrdersByPatient(patientId) {
        return Array.from(this.orders.values())
            .filter(order => order.patientId === patientId)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    
    getOrdersByDeliveryPerson(deliveryId) {
        return Array.from(this.orders.values())
            .filter(order => order.deliveryPersonId === deliveryId)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    
    getPharmacyStats(pharmacyId) {
        const pharmacy = this.getPharmacy(pharmacyId);
        if (!pharmacy) return null;
        
        const orders = this.getOrdersByStatus(null, pharmacyId);
        const medicines = this.getMedicinesByPharmacy(pharmacyId);
        
        return {
            pharmacy: pharmacy,
            totalOrders: orders.length,
            pendingOrders: orders.filter(o => o.status === 'pending').length,
            completedOrders: orders.filter(o => o.status === 'delivered').length,
            totalMedicines: medicines.length,
            lowStockMedicines: medicines.filter(m => m.stock < 10).length,
            revenue: orders.filter(o => o.status === 'delivered')
                          .reduce((sum, o) => sum + o.total, 0)
        };
    }
}

// Global instance
const pharmacyNetwork = new PharmacyNetwork();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PharmacyNetwork, pharmacyNetwork };
}

// Make globally available
if (typeof window !== 'undefined') {
    window.pharmacyNetwork = pharmacyNetwork;
}