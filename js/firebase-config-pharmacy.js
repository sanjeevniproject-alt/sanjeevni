// Firebase Configuration for Sanjeevni Pharmacy Network
// This handles real-time data storage and cross-device notifications

// Import Firebase modules
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { 
    getFirestore, 
    collection, 
    addDoc, 
    updateDoc, 
    doc, 
    getDocs, 
    onSnapshot, 
    query, 
    where, 
    orderBy,
    serverTimestamp,
    getDoc
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

// Firebase configuration
// REPLACE THESE WITH YOUR ACTUAL FIREBASE CONFIG VALUES
const firebaseConfig = {
    // Get these from Firebase Console -> Project Settings -> Your apps -> Web app
     apiKey: window.FIREBASE_API_KEY || "AIzaSyDhRoR3q-PxVryH7D2WmGVGBY83h3XueF8",
  authDomain: window.FIREBASE_AUTH_DOMAIN || "sanjeevni-67391.firebaseapp.com",
  projectId: window.FIREBASE_PROJECT_ID || "sanjeevni-67391",
  storageBucket: window.FIREBASE_STORAGE_BUCKET || "sanjeevni-67391.firebasestorage.app",
  messagingSenderId: window.FIREBASE_MESSAGING_SENDER_ID || "501400228336",
  appId: window.FIREBASE_APP_ID || "1:501400228336:web:120c9ae9492365f3f78d35",
  measurementId: window.FIREBASE_MEASUREMENT_ID || "G-6REQ186SMZ"
};

// 🚨 FOR LOCAL TESTING: Replace the values above with your Firebase config
// 🚀 FOR VERCEL DEPLOYMENT: Set environment variables in Vercel dashboard

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Firebase-based Pharmacy Network
class FirebasePharmacyNetwork {
    constructor() {
        this.db = db;
        this.listeners = new Map(); // Track active listeners
        this.isOnline = navigator.onLine;
        this.initializeNetworkListeners();
        this.initializeTestData();
        console.log('🔥 Firebase Pharmacy Network initialized');
    }

    initializeNetworkListeners() {
        // Listen for online/offline status
        window.addEventListener('online', () => {
            this.isOnline = true;
            console.log('📡 Back online - syncing data...');
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            console.log('📴 Offline mode - changes will sync when online');
        });
    }

    async initializeTestData() {
        try {
            // Check if pharmacies exist
            const pharmaciesSnapshot = await getDocs(collection(this.db, 'pharmacies'));
            
            if (pharmaciesSnapshot.empty) {
                console.log('🏥 Setting up initial pharmacy data...');
                await this.setupInitialData();
            } else {
                console.log('✅ Pharmacy data already exists');
            }
        } catch (error) {
            console.warn('⚠️ Running in demo mode - Firebase not configured:', error.message);
        }
    }

    async setupInitialData() {
        const pharmaciesData = [
            {
                id: 'pharmacy_001',
                name: 'Apollo Pharmacy',
                address: 'Green Avenue, Amritsar, Punjab',
                phone: '+91-98765-43210',
                email: 'apollo@sanjeevni.com',
                coordinates: { lat: 31.6340, lng: 74.8723 },
                isActive: true,
                createdAt: serverTimestamp()
            },
            {
                id: 'pharmacy_002',
                name: 'MedPlus Pharmacy',
                address: 'Mall Road, Amritsar, Punjab',
                phone: '+91-98765-43211',
                email: 'medplus@sanjeevni.com',
                coordinates: { lat: 31.6350, lng: 74.8733 },
                isActive: true,
                createdAt: serverTimestamp()
            }
        ];

        const medicinesData = [
            {
                id: 'med_001',
                name: 'Paracetamol',
                brand: 'Crocin',
                strength: '500mg',
                category: 'Pain Relief',
                price: 25,
                stock: 100,
                pharmacyId: 'pharmacy_001',
                isActive: true,
                createdAt: serverTimestamp()
            },
            {
                id: 'med_002',
                name: 'Ibuprofen',
                brand: 'Brufen',
                strength: '400mg',
                category: 'Pain Relief',
                price: 35,
                stock: 75,
                pharmacyId: 'pharmacy_001',
                isActive: true,
                createdAt: serverTimestamp()
            }
        ];

        try {
            // Add pharmacies
            for (const pharmacy of pharmaciesData) {
                await addDoc(collection(this.db, 'pharmacies'), pharmacy);
            }

            // Add medicines
            for (const medicine of medicinesData) {
                await addDoc(collection(this.db, 'medicines'), medicine);
            }

            console.log('✅ Initial data setup complete');
        } catch (error) {
            console.error('❌ Error setting up initial data:', error);
        }
    }

    // ================== ORDER MANAGEMENT ==================

    async createOrder(orderData) {
        const order = {
            ...orderData,
            id: this.generateOrderId(),
            status: 'pending',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            timeline: [{
                status: 'pending',
                timestamp: serverTimestamp(),
                message: 'Order placed successfully'
            }]
        };

        try {
            const docRef = await addDoc(collection(this.db, 'orders'), order);
            order.firestoreId = docRef.id;
            
            console.log('🆕 Order created in Firebase:', order.id);
            
            // Send real-time notifications
            await this.sendNotifications('order_created', order);
            
            return order;
        } catch (error) {
            console.error('❌ Error creating order:', error);
            throw error;
        }
    }

    async updateOrderStatus(orderId, status, message = '', assignedDelivery = null) {
        try {
            // Find the order document
            const ordersQuery = query(
                collection(this.db, 'orders'),
                where('id', '==', orderId)
            );
            const orderSnapshot = await getDocs(ordersQuery);
            
            if (orderSnapshot.empty) {
                throw new Error('Order not found');
            }

            const orderDoc = orderSnapshot.docs[0];
            const orderData = orderDoc.data();
            
            // Prepare update data
            const updateData = {
                status: status,
                updatedAt: serverTimestamp(),
                timeline: [
                    ...orderData.timeline,
                    {
                        status: status,
                        timestamp: serverTimestamp(),
                        message: message || this.getStatusMessage(status),
                        deliveryPerson: assignedDelivery
                    }
                ]
            };

            if (assignedDelivery) {
                updateData.deliveryPersonId = assignedDelivery;
            }

            // Update in Firebase
            await updateDoc(doc(this.db, 'orders', orderDoc.id), updateData);
            
            const updatedOrder = { ...orderData, ...updateData, firestoreId: orderDoc.id };
            
            console.log('📝 Order status updated:', orderId, '→', status);
            
            // Send real-time notifications
            await this.sendNotifications('order_status_updated', updatedOrder);
            
            return updatedOrder;
        } catch (error) {
            console.error('❌ Error updating order status:', error);
            throw error;
        }
    }

    async getOrdersByPharmacy(pharmacyId) {
        try {
            const ordersQuery = query(
                collection(this.db, 'orders'),
                where('pharmacyId', '==', pharmacyId),
                orderBy('createdAt', 'desc')
            );
            
            const querySnapshot = await getDocs(ordersQuery);
            const orders = [];
            
            querySnapshot.forEach((doc) => {
                orders.push({
                    firestoreId: doc.id,
                    ...doc.data()
                });
            });
            
            return orders;
        } catch (error) {
            console.error('❌ Error fetching orders:', error);
            return [];
        }
    }

    async getOrdersByStatus(status, pharmacyId = null) {
        try {
            let ordersQuery;
            
            if (pharmacyId) {
                ordersQuery = query(
                    collection(this.db, 'orders'),
                    where('pharmacyId', '==', pharmacyId),
                    where('status', '==', status),
                    orderBy('createdAt', 'desc')
                );
            } else {
                ordersQuery = query(
                    collection(this.db, 'orders'),
                    where('status', '==', status),
                    orderBy('createdAt', 'desc')
                );
            }
            
            const querySnapshot = await getDocs(ordersQuery);
            const orders = [];
            
            querySnapshot.forEach((doc) => {
                orders.push({
                    firestoreId: doc.id,
                    ...doc.data()
                });
            });
            
            return orders;
        } catch (error) {
            console.error('❌ Error fetching orders by status:', error);
            return [];
        }
    }

    // ================== REAL-TIME NOTIFICATIONS ==================

    async sendNotifications(eventType, orderData) {
        const notification = {
            id: this.generateId('notif'),
            eventType: eventType,
            orderData: orderData,
            recipients: {
                pharmacist: orderData.pharmacyId,
                patient: orderData.patientId,
                deliveryPersons: 'all' // Notify all delivery persons in the area
            },
            createdAt: serverTimestamp(),
            isRead: false
        };

        try {
            await addDoc(collection(this.db, 'notifications'), notification);
            console.log(`🔔 Notification sent: ${eventType} for order ${orderData.id}`);
        } catch (error) {
            console.error('❌ Error sending notification:', error);
        }
    }

    // Real-time listeners for different user types
    onOrdersChange(pharmacyId, callback) {
        const ordersQuery = query(
            collection(this.db, 'orders'),
            where('pharmacyId', '==', pharmacyId),
            orderBy('createdAt', 'desc')
        );

        const unsubscribe = onSnapshot(ordersQuery, (snapshot) => {
            const orders = [];
            snapshot.forEach((doc) => {
                orders.push({
                    firestoreId: doc.id,
                    ...doc.data()
                });
            });

            // Detect new orders
            snapshot.docChanges().forEach((change) => {
                if (change.type === 'added') {
                    const newOrder = { firestoreId: change.doc.id, ...change.doc.data() };
                    console.log('🚨 New order detected:', newOrder.id);
                    
                    // Trigger custom event for immediate UI updates
                    window.dispatchEvent(new CustomEvent('firebase_order_created', {
                        detail: { order: newOrder }
                    }));
                }
                
                if (change.type === 'modified') {
                    const updatedOrder = { firestoreId: change.doc.id, ...change.doc.data() };
                    console.log('📝 Order updated:', updatedOrder.id);
                    
                    window.dispatchEvent(new CustomEvent('firebase_order_updated', {
                        detail: { order: updatedOrder }
                    }));
                }
            });

            callback(orders);
        }, (error) => {
            console.error('❌ Error in orders listener:', error);
        });

        // Store listener for cleanup
        this.listeners.set(`orders_${pharmacyId}`, unsubscribe);
        return unsubscribe;
    }

    onNotificationsChange(recipientType, recipientId, callback) {
        const notificationsQuery = query(
            collection(this.db, 'notifications'),
            where(`recipients.${recipientType}`, '==', recipientId),
            orderBy('createdAt', 'desc')
        );

        const unsubscribe = onSnapshot(notificationsQuery, (snapshot) => {
            snapshot.docChanges().forEach((change) => {
                if (change.type === 'added') {
                    const notification = { firestoreId: change.doc.id, ...change.doc.data() };
                    console.log(`🔔 New notification for ${recipientType}:`, notification);
                    callback(notification);
                }
            });
        });

        this.listeners.set(`notifications_${recipientType}_${recipientId}`, unsubscribe);
        return unsubscribe;
    }

    // ================== PHARMACY MANAGEMENT ==================

    async getPharmacies() {
        try {
            const querySnapshot = await getDocs(collection(this.db, 'pharmacies'));
            const pharmacies = [];
            
            querySnapshot.forEach((doc) => {
                pharmacies.push({
                    firestoreId: doc.id,
                    ...doc.data()
                });
            });
            
            return pharmacies;
        } catch (error) {
            console.error('❌ Error fetching pharmacies:', error);
            return [];
        }
    }

    async getPharmacyById(pharmacyId) {
        try {
            const pharmaciesQuery = query(
                collection(this.db, 'pharmacies'),
                where('id', '==', pharmacyId)
            );
            
            const querySnapshot = await getDocs(pharmaciesQuery);
            
            if (!querySnapshot.empty) {
                const doc = querySnapshot.docs[0];
                return {
                    firestoreId: doc.id,
                    ...doc.data()
                };
            }
            
            return null;
        } catch (error) {
            console.error('❌ Error fetching pharmacy:', error);
            return null;
        }
    }

    async getMedicinesByPharmacy(pharmacyId) {
        try {
            const medicinesQuery = query(
                collection(this.db, 'medicines'),
                where('pharmacyId', '==', pharmacyId),
                where('isActive', '==', true)
            );
            
            const querySnapshot = await getDocs(medicinesQuery);
            const medicines = [];
            
            querySnapshot.forEach((doc) => {
                medicines.push({
                    firestoreId: doc.id,
                    ...doc.data()
                });
            });
            
            return medicines;
        } catch (error) {
            console.error('❌ Error fetching medicines:', error);
            return [];
        }
    }

    // ================== UTILITY METHODS ==================

    generateOrderId() {
        return `ORD_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    generateId(prefix = '') {
        return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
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
            'cancelled': 'Order has been cancelled'
        };
        return messages[status] || 'Order status updated';
    }

    // Cleanup listeners
    cleanup() {
        this.listeners.forEach((unsubscribe) => {
            unsubscribe();
        });
        this.listeners.clear();
        console.log('🧹 Firebase listeners cleaned up');
    }
}

// Initialize Firebase Pharmacy Network
const firebasePharmacyNetwork = new FirebasePharmacyNetwork();

// Make it globally available
window.firebasePharmacyNetwork = firebasePharmacyNetwork;

// For backward compatibility with existing code
window.pharmacyNetwork = {
    createOrder: (...args) => firebasePharmacyNetwork.createOrder(...args),
    updateOrderStatus: (...args) => firebasePharmacyNetwork.updateOrderStatus(...args),
    getOrdersByStatus: (...args) => firebasePharmacyNetwork.getOrdersByStatus(...args),
    getPharmacyById: (...args) => firebasePharmacyNetwork.getPharmacyById(...args),
    getMedicinesByPharmacy: (...args) => firebasePharmacyNetwork.getMedicinesByPharmacy(...args),
    getOrdersByPharmacy: (...args) => firebasePharmacyNetwork.getOrdersByPharmacy(...args)
};

export default firebasePharmacyNetwork;