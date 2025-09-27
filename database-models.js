// Database Models for Sanjeevni Healthcare System
const { db } = require('./firebase-admin-config');

// Collections in Firestore
const COLLECTIONS = {
    CONTACTS: 'contact_submissions',
    MEDICINES: 'medicines_inventory',
    USERS: 'users',
    APPOINTMENTS: 'appointments',
    PRESCRIPTIONS: 'prescriptions',
    PATIENTS: 'patients',
    DOCTORS: 'doctors',
    PHARMACISTS: 'pharmacists',
    PHARMACIES: 'pharmacies',
    MEDICINE_ORDERS: 'medicine_orders',
    PHARMACY_INVENTORY: 'pharmacy_inventory',
    DELIVERY_TRACKING: 'delivery_tracking'
};

// Contact Form Database Operations
class ContactModel {
    static async create(contactData) {
        const docRef = await db.collection(COLLECTIONS.CONTACTS).add({
            ...contactData,
            createdAt: new Date(),
            status: 'pending',
            responded: false
        });
        return { id: docRef.id, ...contactData };
    }

    static async getAll() {
        const snapshot = await db.collection(COLLECTIONS.CONTACTS)
            .orderBy('createdAt', 'desc')
            .get();
        
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    }

    static async getById(id) {
        const doc = await db.collection(COLLECTIONS.CONTACTS).doc(id).get();
        if (!doc.exists) return null;
        return { id: doc.id, ...doc.data() };
    }

    static async markAsResponded(id) {
        await db.collection(COLLECTIONS.CONTACTS).doc(id).update({
            responded: true,
            respondedAt: new Date()
        });
    }
}

// Medicine Inventory Database Operations
class MedicineModel {
    static async create(medicineData) {
        const docRef = await db.collection(COLLECTIONS.MEDICINES).add({
            ...medicineData,
            createdAt: new Date(),
            updatedAt: new Date()
        });
        return { id: docRef.id, ...medicineData };
    }

    static async getAll() {
        const snapshot = await db.collection(COLLECTIONS.MEDICINES).get();
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    }

    static async getById(id) {
        const doc = await db.collection(COLLECTIONS.MEDICINES).doc(id).get();
        if (!doc.exists) return null;
        return { id: doc.id, ...doc.data() };
    }

    static async update(id, updates) {
        await db.collection(COLLECTIONS.MEDICINES).doc(id).update({
            ...updates,
            updatedAt: new Date()
        });
        return this.getById(id);
    }

    static async delete(id) {
        await db.collection(COLLECTIONS.MEDICINES).doc(id).delete();
    }

    static async getLowStock(threshold = 20) {
        const snapshot = await db.collection(COLLECTIONS.MEDICINES)
            .where('quantity', '<', threshold)
            .where('quantity', '>', 0)
            .get();
        
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    }

    static async getExpiringSoon(days = 30) {
        const futureDate = new Date();
        futureDate.setDate(futureDate.getDate() + days);
        
        const snapshot = await db.collection(COLLECTIONS.MEDICINES)
            .where('expiryDate', '<=', futureDate.toISOString().split('T')[0])
            .get();
        
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    }
}

// User Management Database Operations
class UserModel {
    static async create(userData) {
        const docRef = await db.collection(COLLECTIONS.USERS).add({
            ...userData,
            createdAt: new Date(),
            lastLogin: new Date(),
            isActive: true,
            updatedAt: new Date()
        });
        return { id: docRef.id, ...userData };
    }

    static async getAll(role = null) {
        let query = db.collection(COLLECTIONS.USERS);
        if (role) {
            query = query.where('role', '==', role);
        }
        const snapshot = await query.orderBy('createdAt', 'desc').get();
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    }

    static async getById(userId) {
        const doc = await db.collection(COLLECTIONS.USERS).doc(userId).get();
        if (!doc.exists) return null;
        return { id: doc.id, ...doc.data() };
    }

    static async getByEmail(email) {
        const snapshot = await db.collection(COLLECTIONS.USERS)
            .where('email', '==', email)
            .limit(1)
            .get();
        
        if (snapshot.empty) return null;
        const doc = snapshot.docs[0];
        return { id: doc.id, ...doc.data() };
    }

    static async update(userId, updates) {
        await db.collection(COLLECTIONS.USERS).doc(userId).update({
            ...updates,
            updatedAt: new Date()
        });
        return this.getById(userId);
    }

    static async delete(userId) {
        await db.collection(COLLECTIONS.USERS).doc(userId).update({
            isActive: false,
            deletedAt: new Date()
        });
    }

    static async updateLastLogin(userId) {
        await db.collection(COLLECTIONS.USERS).doc(userId).update({
            lastLogin: new Date()
        });
    }
}

// Appointment Database Operations
class AppointmentModel {
    static async create(appointmentData) {
        const docRef = await db.collection(COLLECTIONS.APPOINTMENTS).add({
            ...appointmentData,
            createdAt: new Date(),
            status: 'scheduled',
            updatedAt: new Date()
        });
        return { id: docRef.id, ...appointmentData };
    }

    static async getAll() {
        const snapshot = await db.collection(COLLECTIONS.APPOINTMENTS)
            .orderBy('appointmentDate', 'desc')
            .get();
        
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    }

    static async getById(id) {
        const doc = await db.collection(COLLECTIONS.APPOINTMENTS).doc(id).get();
        if (!doc.exists) return null;
        return { id: doc.id, ...doc.data() };
    }

    static async getByUser(userId, userType) {
        const field = userType === 'doctor' ? 'doctorId' : 'patientId';
        const snapshot = await db.collection(COLLECTIONS.APPOINTMENTS)
            .where(field, '==', userId)
            .orderBy('appointmentDate', 'desc')
            .get();
        
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    }

    static async getByDoctor(doctorId) {
        return this.getByUser(doctorId, 'doctor');
    }

    static async getByPatient(patientId) {
        return this.getByUser(patientId, 'patient');
    }

    static async update(id, updates) {
        await db.collection(COLLECTIONS.APPOINTMENTS).doc(id).update({
            ...updates,
            updatedAt: new Date()
        });
        return this.getById(id);
    }

    static async updateStatus(id, status) {
        await db.collection(COLLECTIONS.APPOINTMENTS).doc(id).update({
            status,
            updatedAt: new Date()
        });
    }

    static async delete(id) {
        await db.collection(COLLECTIONS.APPOINTMENTS).doc(id).delete();
    }

    static async getUpcoming(userId, userType) {
        const field = userType === 'doctor' ? 'doctorId' : 'patientId';
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const snapshot = await db.collection(COLLECTIONS.APPOINTMENTS)
            .where(field, '==', userId)
            .where('appointmentDate', '>=', today.toISOString().split('T')[0])
            .where('status', '==', 'scheduled')
            .orderBy('appointmentDate', 'asc')
            .get();
        
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    }
}

// Prescription Database Operations
class PrescriptionModel {
    static async create(prescriptionData) {
        const docRef = await db.collection(COLLECTIONS.PRESCRIPTIONS).add({
            ...prescriptionData,
            createdAt: new Date(),
            status: 'active',
            updatedAt: new Date()
        });
        return { id: docRef.id, ...prescriptionData };
    }

    static async getAll() {
        const snapshot = await db.collection(COLLECTIONS.PRESCRIPTIONS)
            .orderBy('createdAt', 'desc')
            .get();
        
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    }

    static async getById(id) {
        const doc = await db.collection(COLLECTIONS.PRESCRIPTIONS).doc(id).get();
        if (!doc.exists) return null;
        return { id: doc.id, ...doc.data() };
    }

    static async getByPatient(patientId) {
        const snapshot = await db.collection(COLLECTIONS.PRESCRIPTIONS)
            .where('patientId', '==', patientId)
            .orderBy('createdAt', 'desc')
            .get();
        
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    }

    static async getByDoctor(doctorId) {
        const snapshot = await db.collection(COLLECTIONS.PRESCRIPTIONS)
            .where('doctorId', '==', doctorId)
            .orderBy('createdAt', 'desc')
            .get();
        
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    }

    static async update(id, updates) {
        await db.collection(COLLECTIONS.PRESCRIPTIONS).doc(id).update({
            ...updates,
            updatedAt: new Date()
        });
        return this.getById(id);
    }

    static async updateStatus(id, status) {
        await db.collection(COLLECTIONS.PRESCRIPTIONS).doc(id).update({
            status,
            updatedAt: new Date()
        });
    }

    static async delete(id) {
        await db.collection(COLLECTIONS.PRESCRIPTIONS).doc(id).update({
            status: 'cancelled',
            updatedAt: new Date()
        });
    }

    static async getActivePrescriptions(patientId) {
        const snapshot = await db.collection(COLLECTIONS.PRESCRIPTIONS)
            .where('patientId', '==', patientId)
            .where('status', '==', 'active')
            .orderBy('createdAt', 'desc')
            .get();
        
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    }
}

// Pharmacy Database Operations
class PharmacyModel {
    static async create(pharmacyData) {
        const docRef = await db.collection(COLLECTIONS.PHARMACIES).add({
            ...pharmacyData,
            createdAt: new Date(),
            updatedAt: new Date(),
            isActive: true,
            rating: 4.0,
            totalOrders: 0
        });
        return { id: docRef.id, ...pharmacyData };
    }

    static async getAll() {
        const snapshot = await db.collection(COLLECTIONS.PHARMACIES)
            .where('isActive', '==', true)
            .orderBy('rating', 'desc')
            .get();
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    }

    static async getById(id) {
        const doc = await db.collection(COLLECTIONS.PHARMACIES).doc(id).get();
        if (!doc.exists) return null;
        return { id: doc.id, ...doc.data() };
    }

    static async getNearby(latitude, longitude, radiusKm = 10) {
        // For simplicity, we'll get all pharmacies and calculate distance client-side
        // In production, you'd use geospatial queries
        const snapshot = await db.collection(COLLECTIONS.PHARMACIES)
            .where('isActive', '==', true)
            .get();
        
        const pharmacies = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        // Calculate distance and filter
        return pharmacies.filter(pharmacy => {
            if (!pharmacy.location || !pharmacy.location.latitude || !pharmacy.location.longitude) {
                return false;
            }
            const distance = this.calculateDistance(
                latitude, longitude,
                pharmacy.location.latitude, pharmacy.location.longitude
            );
            pharmacy.distance = distance;
            return distance <= radiusKm;
        }).sort((a, b) => a.distance - b.distance);
    }

    static calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Radius of the Earth in kilometers
        const dLat = this.deg2rad(lat2 - lat1);
        const dLon = this.deg2rad(lon2 - lon1);
        const a = 
            Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * 
            Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const d = R * c; // Distance in kilometers
        return Math.round(d * 10) / 10; // Round to 1 decimal place
    }

    static deg2rad(deg) {
        return deg * (Math.PI/180);
    }

    static async update(id, updates) {
        await db.collection(COLLECTIONS.PHARMACIES).doc(id).update({
            ...updates,
            updatedAt: new Date()
        });
        return this.getById(id);
    }

    static async updateRating(pharmacyId) {
        // Calculate average rating from orders
        const ordersSnapshot = await db.collection(COLLECTIONS.MEDICINE_ORDERS)
            .where('pharmacyId', '==', pharmacyId)
            .where('rating', '>', 0)
            .get();
        
        if (!ordersSnapshot.empty) {
            const ratings = ordersSnapshot.docs.map(doc => doc.data().rating);
            const avgRating = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;
            await this.update(pharmacyId, { rating: Math.round(avgRating * 10) / 10 });
        }
    }
}

// Medicine Order Database Operations
class MedicineOrderModel {
    static async create(orderData) {
        const orderNumber = 'ORD' + Date.now();
        const docRef = await db.collection(COLLECTIONS.MEDICINE_ORDERS).add({
            ...orderData,
            orderNumber,
            createdAt: new Date(),
            updatedAt: new Date(),
            status: 'pending',
            estimatedDelivery: this.calculateDeliveryTime(orderData.deliveryType || 'standard')
        });
        
        // Update pharmacy total orders
        const pharmacy = await PharmacyModel.getById(orderData.pharmacyId);
        if (pharmacy) {
            await PharmacyModel.update(orderData.pharmacyId, { 
                totalOrders: (pharmacy.totalOrders || 0) + 1 
            });
        }
        
        return { id: docRef.id, orderNumber, ...orderData };
    }

    static calculateDeliveryTime(deliveryType) {
        const now = new Date();
        let minutes;
        
        switch (deliveryType) {
            case 'express': minutes = 30; break;
            case 'fast': minutes = 60; break;
            case 'standard': minutes = 120; break;
            default: minutes = 120;
        }
        
        const deliveryTime = new Date(now.getTime() + minutes * 60000);
        return deliveryTime;
    }

    static async getAll() {
        const snapshot = await db.collection(COLLECTIONS.MEDICINE_ORDERS)
            .orderBy('createdAt', 'desc')
            .get();
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    }

    static async getById(id) {
        const doc = await db.collection(COLLECTIONS.MEDICINE_ORDERS).doc(id).get();
        if (!doc.exists) return null;
        return { id: doc.id, ...doc.data() };
    }

    static async getByPatient(patientId) {
        const snapshot = await db.collection(COLLECTIONS.MEDICINE_ORDERS)
            .where('patientId', '==', patientId)
            .orderBy('createdAt', 'desc')
            .get();
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    }

    static async getByPharmacy(pharmacyId) {
        const snapshot = await db.collection(COLLECTIONS.MEDICINE_ORDERS)
            .where('pharmacyId', '==', pharmacyId)
            .orderBy('createdAt', 'desc')
            .get();
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    }

    static async getActiveOrders(patientId) {
        const snapshot = await db.collection(COLLECTIONS.MEDICINE_ORDERS)
            .where('patientId', '==', patientId)
            .where('status', 'in', ['pending', 'confirmed', 'preparing', 'out_for_delivery'])
            .orderBy('createdAt', 'desc')
            .get();
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    }

    static async updateStatus(id, status, updates = {}) {
        const updateData = {
            status,
            updatedAt: new Date(),
            ...updates
        };
        
        // Add status-specific updates
        if (status === 'confirmed') {
            updateData.confirmedAt = new Date();
        } else if (status === 'out_for_delivery') {
            updateData.dispatchedAt = new Date();
        } else if (status === 'delivered') {
            updateData.deliveredAt = new Date();
        }
        
        await db.collection(COLLECTIONS.MEDICINE_ORDERS).doc(id).update(updateData);
        return this.getById(id);
    }

    static async addRating(id, rating, review = '') {
        const order = await this.getById(id);
        if (order && order.status === 'delivered') {
            await db.collection(COLLECTIONS.MEDICINE_ORDERS).doc(id).update({
                rating: rating,
                review: review,
                ratedAt: new Date()
            });
            
            // Update pharmacy rating
            await PharmacyModel.updateRating(order.pharmacyId);
        }
    }

    static async cancel(id, reason = '') {
        return this.updateStatus(id, 'cancelled', { 
            cancelReason: reason,
            cancelledAt: new Date()
        });
    }
}

// Pharmacy Inventory Database Operations
class PharmacyInventoryModel {
    static async create(inventoryData) {
        const docRef = await db.collection(COLLECTIONS.PHARMACY_INVENTORY).add({
            ...inventoryData,
            createdAt: new Date(),
            updatedAt: new Date()
        });
        return { id: docRef.id, ...inventoryData };
    }

    static async getByPharmacy(pharmacyId) {
        const snapshot = await db.collection(COLLECTIONS.PHARMACY_INVENTORY)
            .where('pharmacyId', '==', pharmacyId)
            .where('quantity', '>', 0)
            .get();
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    }

    static async searchMedicineInPharmacies(medicineName, latitude, longitude) {
        // Get nearby pharmacies first
        const nearbyPharmacies = await PharmacyModel.getNearby(latitude, longitude);
        const pharmacyIds = nearbyPharmacies.map(p => p.id);
        
        if (pharmacyIds.length === 0) return [];
        
        // Search for medicine in nearby pharmacies
        const results = [];
        for (const pharmacyId of pharmacyIds) {
            const snapshot = await db.collection(COLLECTIONS.PHARMACY_INVENTORY)
                .where('pharmacyId', '==', pharmacyId)
                .where('quantity', '>', 0)
                .get();
            
            const medicines = snapshot.docs
                .map(doc => ({ id: doc.id, ...doc.data() }))
                .filter(med => med.name.toLowerCase().includes(medicineName.toLowerCase()));
            
            if (medicines.length > 0) {
                const pharmacy = nearbyPharmacies.find(p => p.id === pharmacyId);
                results.push({
                    pharmacy,
                    medicines
                });
            }
        }
        
        return results.sort((a, b) => a.pharmacy.distance - b.pharmacy.distance);
    }

    static async updateQuantity(pharmacyId, medicineId, newQuantity) {
        const snapshot = await db.collection(COLLECTIONS.PHARMACY_INVENTORY)
            .where('pharmacyId', '==', pharmacyId)
            .where('medicineId', '==', medicineId)
            .limit(1)
            .get();
        
        if (!snapshot.empty) {
            const doc = snapshot.docs[0];
            await doc.ref.update({
                quantity: newQuantity,
                updatedAt: new Date()
            });
        }
    }
}

module.exports = {
    COLLECTIONS,
    ContactModel,
    MedicineModel,
    UserModel,
    AppointmentModel,
    PrescriptionModel,
    PharmacyModel,
    MedicineOrderModel,
    PharmacyInventoryModel
};
