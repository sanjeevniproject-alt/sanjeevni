// Seed Data for Sanjeevni Healthcare System
const { UserModel, AppointmentModel, PrescriptionModel, MedicineModel, PharmacyModel, PharmacyInventoryModel, MedicineOrderModel } = require('./database-models');

// Sample Users Data
const sampleUsers = [
    // Patients
    {
        name: "Rahul Sharma",
        email: "rahul.sharma@email.com",
        role: "patient",
        phone: "+91 9876543210",
        age: 32,
        gender: "male",
        address: "123 Main Street, Mumbai, Maharashtra",
        medicalHistory: ["Hypertension", "Diabetes Type 2"],
        bloodGroup: "O+",
        emergencyContact: {
            name: "Priya Sharma",
            phone: "+91 9876543211",
            relation: "Spouse"
        }
    },
    {
        name: "Priya Patel",
        email: "priya.patel@email.com",
        role: "patient",
        phone: "+91 9876543212",
        age: 28,
        gender: "female",
        address: "456 Park Avenue, Delhi, Delhi",
        medicalHistory: ["Asthma"],
        bloodGroup: "A+",
        emergencyContact: {
            name: "Raj Patel",
            phone: "+91 9876543213",
            relation: "Father"
        }
    },
    {
        name: "Amit Kumar",
        email: "amit.kumar@email.com",
        role: "patient",
        phone: "+91 9876543214",
        age: 45,
        gender: "male",
        address: "789 Garden Road, Bangalore, Karnataka",
        medicalHistory: ["High Cholesterol"],
        bloodGroup: "B+",
        emergencyContact: {
            name: "Sunita Kumar",
            phone: "+91 9876543215",
            relation: "Spouse"
        }
    },
    {
        name: "Sneha Reddy",
        email: "sneha.reddy@email.com",
        role: "patient",
        phone: "+91 9876543216",
        age: 35,
        gender: "female",
        address: "321 Hill View, Hyderabad, Telangana",
        medicalHistory: ["Migraine"],
        bloodGroup: "AB+",
        emergencyContact: {
            name: "Vikram Reddy",
            phone: "+91 9876543217",
            relation: "Spouse"
        }
    },
    {
        name: "Rajesh Singh",
        email: "rajesh.singh@email.com",
        role: "patient",
        phone: "+91 9876543218",
        age: 52,
        gender: "male",
        address: "654 Lake Side, Pune, Maharashtra",
        medicalHistory: ["Arthritis", "Heart Disease"],
        bloodGroup: "O-",
        emergencyContact: {
            name: "Meera Singh",
            phone: "+91 9876543219",
            relation: "Spouse"
        }
    },

    // Doctors
    {
        name: "Dr. Arun Mehta",
        email: "dr.arun.mehta@hospital.com",
        role: "doctor",
        phone: "+91 9876543220",
        specialization: "Cardiology",
        experience: 15,
        qualification: "MBBS, MD Cardiology",
        department: "Cardiology",
        consultationFee: 800,
        availableHours: {
            monday: "9:00 AM - 5:00 PM",
            tuesday: "9:00 AM - 5:00 PM",
            wednesday: "9:00 AM - 5:00 PM",
            thursday: "9:00 AM - 5:00 PM",
            friday: "9:00 AM - 5:00 PM",
            saturday: "9:00 AM - 2:00 PM"
        },
        address: "Sanjeevni Hospital, Mumbai"
    },
    {
        name: "Dr. Kavita Joshi",
        email: "dr.kavita.joshi@hospital.com",
        role: "doctor",
        phone: "+91 9876543221",
        specialization: "Pediatrics",
        experience: 12,
        qualification: "MBBS, MD Pediatrics",
        department: "Pediatrics",
        consultationFee: 600,
        availableHours: {
            monday: "10:00 AM - 6:00 PM",
            tuesday: "10:00 AM - 6:00 PM",
            wednesday: "10:00 AM - 6:00 PM",
            thursday: "10:00 AM - 6:00 PM",
            friday: "10:00 AM - 6:00 PM",
            saturday: "10:00 AM - 2:00 PM"
        },
        address: "Sanjeevni Hospital, Delhi"
    },
    {
        name: "Dr. Suresh Gupta",
        email: "dr.suresh.gupta@hospital.com",
        role: "doctor",
        phone: "+91 9876543222",
        specialization: "Orthopedics",
        experience: 18,
        qualification: "MBBS, MS Orthopedics",
        department: "Orthopedics",
        consultationFee: 900,
        availableHours: {
            monday: "8:00 AM - 4:00 PM",
            tuesday: "8:00 AM - 4:00 PM",
            wednesday: "8:00 AM - 4:00 PM",
            thursday: "8:00 AM - 4:00 PM",
            friday: "8:00 AM - 4:00 PM",
            saturday: "8:00 AM - 1:00 PM"
        },
        address: "Sanjeevni Hospital, Bangalore"
    },
    {
        name: "Dr. Anjali Verma",
        email: "dr.anjali.verma@hospital.com",
        role: "doctor",
        phone: "+91 9876543223",
        specialization: "Dermatology",
        experience: 10,
        qualification: "MBBS, MD Dermatology",
        department: "Dermatology",
        consultationFee: 700,
        availableHours: {
            monday: "9:30 AM - 5:30 PM",
            tuesday: "9:30 AM - 5:30 PM",
            wednesday: "9:30 AM - 5:30 PM",
            thursday: "9:30 AM - 5:30 PM",
            friday: "9:30 AM - 5:30 PM",
            saturday: "9:30 AM - 2:30 PM"
        },
        address: "Sanjeevni Hospital, Hyderabad"
    },

    // Pharmacists
    {
        name: "Ravi Pharmacist",
        email: "ravi.pharmacist@hospital.com",
        role: "pharmacist",
        phone: "+91 9876543224",
        qualification: "B.Pharm",
        experience: 8,
        department: "Pharmacy",
        shift: "Morning",
        licenseNumber: "PH001234",
        address: "Sanjeevni Hospital Pharmacy, Mumbai"
    },
    {
        name: "Pooja Chemist",
        email: "pooja.chemist@hospital.com",
        role: "pharmacist",
        phone: "+91 9876543225",
        qualification: "M.Pharm",
        experience: 6,
        department: "Pharmacy",
        shift: "Evening",
        licenseNumber: "PH001235",
        address: "Sanjeevni Hospital Pharmacy, Delhi"
    }
];

// Sample Pharmacies Data
const samplePharmacies = [
    {
        name: "MedPlus Pharmacy",
        address: "123 Main Street, Andheri West, Mumbai, Maharashtra 400058",
        phone: "+91 9876543201",
        email: "medplus.andheri@medplus.com",
        location: {
            latitude: 19.1353,
            longitude: 72.8236
        },
        hours: "24/7",
        services: ["Home Delivery", "Online Consultation", "Medicine Reminder"],
        rating: 4.2,
        totalOrders: 1250,
        licenseNumber: "MH-MUM-2021-001",
        isActive: true
    },
    {
        name: "Apollo Pharmacy",
        address: "456 Park Road, Bandra East, Mumbai, Maharashtra 400051",
        phone: "+91 9876543202",
        email: "bandra@apollopharmacy.in",
        location: {
            latitude: 19.0596,
            longitude: 72.8403
        },
        hours: "8:00 AM - 10:00 PM",
        services: ["Home Delivery", "Health Checkup", "Lab Tests"],
        rating: 4.5,
        totalOrders: 1876,
        licenseNumber: "MH-MUM-2020-045",
        isActive: true
    },
    {
        name: "Wellness Pharmacy",
        address: "789 Health Avenue, Powai, Mumbai, Maharashtra 400076",
        phone: "+91 9876543203",
        email: "powai@wellnesspharmacy.com",
        location: {
            latitude: 19.1176,
            longitude: 72.9060
        },
        hours: "9:00 AM - 9:00 PM",
        services: ["Home Delivery", "Medicine Consultation", "Digital Prescriptions"],
        rating: 4.0,
        totalOrders: 892,
        licenseNumber: "MH-MUM-2021-089",
        isActive: true
    },
    {
        name: "City Care Pharmacy",
        address: "321 Central Plaza, Dadar, Mumbai, Maharashtra 400014",
        phone: "+91 9876543204",
        email: "dadar@citycarepharmacy.in",
        location: {
            latitude: 19.0178,
            longitude: 72.8478
        },
        hours: "7:00 AM - 11:00 PM",
        services: ["Express Delivery", "Senior Citizen Discount", "Insurance Claims"],
        rating: 4.3,
        totalOrders: 1456,
        licenseNumber: "MH-MUM-2019-156",
        isActive: true
    },
    {
        name: "Health First Pharmacy",
        address: "654 Marine Drive, Nariman Point, Mumbai, Maharashtra 400021",
        phone: "+91 9876543205",
        email: "marine@healthfirstpharmacy.com",
        location: {
            latitude: 18.9220,
            longitude: 72.8226
        },
        hours: "24/7",
        services: ["Home Delivery", "Corporate Tie-ups", "Bulk Orders"],
        rating: 4.4,
        totalOrders: 2103,
        licenseNumber: "MH-MUM-2021-234",
        isActive: true
    },
    {
        name: "Quick Meds Pharmacy",
        address: "987 Express Highway, Thane West, Thane, Maharashtra 400601",
        phone: "+91 9876543206",
        email: "thane@quickmedspharmacy.in",
        location: {
            latitude: 19.2183,
            longitude: 72.9781
        },
        hours: "6:00 AM - 12:00 AM",
        services: ["Express Delivery", "Medicine Reminder", "Health Monitoring"],
        rating: 4.1,
        totalOrders: 756,
        licenseNumber: "MH-THA-2021-067",
        isActive: true
    }
];

// Sample Medicines Data
const sampleMedicines = [
    {
        name: "Paracetamol 500mg",
        category: "painkillers",
        quantity: 500,
        price: 2.50,
        expiryDate: "2025-12-31",
        supplier: "ABC Pharmaceuticals",
        description: "Pain relief and fever reducer",
        manufacturer: "ABC Pharmaceuticals",
        batchNumber: "PAR001",
        dosageForm: "Tablet"
    },
    {
        name: "Amoxicillin 250mg",
        category: "antibiotics",
        quantity: 200,
        price: 15.00,
        expiryDate: "2025-08-15",
        supplier: "XYZ Pharma",
        description: "Antibiotic for bacterial infections",
        manufacturer: "XYZ Pharma",
        batchNumber: "AMX001",
        dosageForm: "Capsule"
    },
    {
        name: "Vitamin D3 1000IU",
        category: "vitamins",
        quantity: 300,
        price: 8.50,
        expiryDate: "2026-03-20",
        supplier: "Health Plus",
        description: "Vitamin D supplement",
        manufacturer: "Health Plus",
        batchNumber: "VD3001",
        dosageForm: "Tablet"
    },
    {
        name: "Omega-3 Fish Oil",
        category: "supplements",
        quantity: 150,
        price: 25.00,
        expiryDate: "2025-11-10",
        supplier: "NutriCare",
        description: "Omega-3 fatty acid supplement",
        manufacturer: "NutriCare",
        batchNumber: "OM3001",
        dosageForm: "Capsule"
    },
    {
        name: "Metformin 500mg",
        category: "prescription",
        quantity: 400,
        price: 12.00,
        expiryDate: "2025-09-25",
        supplier: "Diabetes Care Inc",
        description: "Type 2 diabetes medication",
        manufacturer: "Diabetes Care Inc",
        batchNumber: "MET001",
        dosageForm: "Tablet"
    },
    {
        name: "Ibuprofen 400mg",
        category: "painkillers",
        quantity: 250,
        price: 4.50,
        expiryDate: "2025-07-18",
        supplier: "Pain Relief Corp",
        description: "Anti-inflammatory pain reliever",
        manufacturer: "Pain Relief Corp",
        batchNumber: "IBU001",
        dosageForm: "Tablet"
    },
    {
        name: "Cetirizine 10mg",
        category: "prescription",
        quantity: 180,
        price: 6.00,
        expiryDate: "2025-10-12",
        supplier: "Allergy Solutions",
        description: "Antihistamine for allergies",
        manufacturer: "Allergy Solutions",
        batchNumber: "CET001",
        dosageForm: "Tablet"
    },
    {
        name: "Calcium Carbonate 500mg",
        category: "supplements",
        quantity: 320,
        price: 7.25,
        expiryDate: "2026-01-30",
        supplier: "Bone Health Ltd",
        description: "Calcium supplement for bone health",
        manufacturer: "Bone Health Ltd",
        batchNumber: "CAL001",
        dosageForm: "Tablet"
    },
    {
        name: "Azithromycin 250mg",
        category: "antibiotics",
        quantity: 100,
        price: 22.00,
        expiryDate: "2025-06-05",
        supplier: "Infection Control Pharma",
        description: "Broad-spectrum antibiotic",
        manufacturer: "Infection Control Pharma",
        batchNumber: "AZI001",
        dosageForm: "Tablet"
    },
    {
        name: "Multivitamin Complex",
        category: "vitamins",
        quantity: 220,
        price: 18.50,
        expiryDate: "2025-12-15",
        supplier: "VitaLife",
        description: "Complete multivitamin and mineral supplement",
        manufacturer: "VitaLife",
        batchNumber: "MUL001",
        dosageForm: "Tablet"
    },
    // Low stock medicines for testing
    {
        name: "Emergency Insulin",
        category: "prescription",
        quantity: 15,
        price: 45.00,
        expiryDate: "2025-04-20",
        supplier: "Diabetes Emergency",
        description: "Fast-acting insulin for diabetes",
        manufacturer: "Diabetes Emergency",
        batchNumber: "INS001",
        dosageForm: "Injection"
    },
    {
        name: "Epinephrine Auto-Injector",
        category: "prescription",
        quantity: 8,
        price: 85.00,
        expiryDate: "2025-03-15",
        supplier: "Emergency Care",
        description: "Emergency treatment for severe allergic reactions",
        manufacturer: "Emergency Care",
        batchNumber: "EPI001",
        dosageForm: "Auto-Injector"
    }
];

// Function to generate appointments
function generateSampleAppointments(patients, doctors) {
    const appointmentTypes = ['consultation', 'follow-up', 'routine-checkup', 'emergency'];
    const statuses = ['scheduled', 'completed', 'cancelled'];
    const appointments = [];

    // Generate future appointments
    for (let i = 0; i < 15; i++) {
        const patient = patients[Math.floor(Math.random() * patients.length)];
        const doctor = doctors[Math.floor(Math.random() * doctors.length)];
        const type = appointmentTypes[Math.floor(Math.random() * appointmentTypes.length)];
        const status = i < 10 ? 'scheduled' : statuses[Math.floor(Math.random() * statuses.length)];
        
        const futureDate = new Date();
        futureDate.setDate(futureDate.getDate() + Math.floor(Math.random() * 30) + 1);
        
        appointments.push({
            patientId: patient.id,
            patientName: patient.name,
            doctorId: doctor.id,
            doctorName: doctor.name,
            appointmentDate: futureDate.toISOString().split('T')[0],
            appointmentTime: `${9 + Math.floor(Math.random() * 8)}:${Math.random() > 0.5 ? '00' : '30'}`,
            type: type,
            status: status,
            department: doctor.specialization,
            reason: getReasonByType(type),
            notes: type === 'follow-up' ? 'Follow-up visit for previous consultation' : ''
        });
    }

    // Generate past appointments
    for (let i = 0; i < 10; i++) {
        const patient = patients[Math.floor(Math.random() * patients.length)];
        const doctor = doctors[Math.floor(Math.random() * doctors.length)];
        const type = appointmentTypes[Math.floor(Math.random() * appointmentTypes.length)];
        
        const pastDate = new Date();
        pastDate.setDate(pastDate.getDate() - Math.floor(Math.random() * 60) - 1);
        
        appointments.push({
            patientId: patient.id,
            patientName: patient.name,
            doctorId: doctor.id,
            doctorName: doctor.name,
            appointmentDate: pastDate.toISOString().split('T')[0],
            appointmentTime: `${9 + Math.floor(Math.random() * 8)}:${Math.random() > 0.5 ? '00' : '30'}`,
            type: type,
            status: 'completed',
            department: doctor.specialization,
            reason: getReasonByType(type),
            notes: 'Consultation completed successfully'
        });
    }

    return appointments;
}

function getReasonByType(type) {
    const reasons = {
        'consultation': 'General consultation',
        'follow-up': 'Follow-up appointment',
        'routine-checkup': 'Routine health checkup',
        'emergency': 'Emergency consultation'
    };
    return reasons[type] || 'General consultation';
}

// Function to generate prescriptions
function generateSamplePrescriptions(patients, doctors) {
    const prescriptions = [];
    const sampleMedications = [
        { name: "Paracetamol 500mg", dosage: "1 tablet twice daily", duration: "5 days" },
        { name: "Amoxicillin 250mg", dosage: "1 capsule three times daily", duration: "7 days" },
        { name: "Metformin 500mg", dosage: "1 tablet twice daily", duration: "30 days" },
        { name: "Ibuprofen 400mg", dosage: "1 tablet when needed", duration: "As required" },
        { name: "Cetirizine 10mg", dosage: "1 tablet once daily", duration: "10 days" }
    ];

    for (let i = 0; i < 20; i++) {
        const patient = patients[Math.floor(Math.random() * patients.length)];
        const doctor = doctors[Math.floor(Math.random() * doctors.length)];
        const numMedications = Math.floor(Math.random() * 3) + 1;
        const medications = [];

        for (let j = 0; j < numMedications; j++) {
            const med = sampleMedications[Math.floor(Math.random() * sampleMedications.length)];
            medications.push(med);
        }

        const prescriptionDate = new Date();
        prescriptionDate.setDate(prescriptionDate.getDate() - Math.floor(Math.random() * 30));

        prescriptions.push({
            patientId: patient.id,
            patientName: patient.name,
            doctorId: doctor.id,
            doctorName: doctor.name,
            medications: medications,
            diagnosis: getDiagnosisBySpecialization(doctor.specialization),
            prescriptionDate: prescriptionDate.toISOString().split('T')[0],
            instructions: "Take medications as prescribed. Consult doctor if symptoms persist.",
            status: Math.random() > 0.2 ? 'active' : 'completed'
        });
    }

    return prescriptions;
}

function getDiagnosisBySpecialization(specialization) {
    const diagnoses = {
        'Cardiology': ['Hypertension', 'Heart Disease', 'Chest Pain', 'Arrhythmia'],
        'Pediatrics': ['Common Cold', 'Fever', 'Vaccination', 'Growth Monitoring'],
        'Orthopedics': ['Arthritis', 'Joint Pain', 'Fracture', 'Back Pain'],
        'Dermatology': ['Skin Allergy', 'Acne', 'Eczema', 'Skin Infection']
    };
    
    const specialtyDiagnoses = diagnoses[specialization] || ['General Consultation'];
    return specialtyDiagnoses[Math.floor(Math.random() * specialtyDiagnoses.length)];
}

// Main seeding function
async function seedDatabase() {
    console.log('🌱 Starting database seeding...');
    
    try {
        // Clear existing data (optional)
        console.log('📝 Seeding users...');
        const createdUsers = [];
        
        for (const userData of sampleUsers) {
            try {
                const existingUser = await UserModel.getByEmail(userData.email);
                if (!existingUser) {
                    const user = await UserModel.create(userData);
                    createdUsers.push(user);
                    console.log(`✅ Created user: ${userData.name} (${userData.role})`);
                } else {
                    console.log(`⏭️  User already exists: ${userData.name}`);
                    createdUsers.push(existingUser);
                }
            } catch (error) {
                console.error(`❌ Error creating user ${userData.name}:`, error.message);
            }
        }

        // Seed medicines
        console.log('💊 Seeding medicines...');
        const createdMedicines = [];
        for (const medicineData of sampleMedicines) {
            try {
                const medicine = await MedicineModel.create(medicineData);
                createdMedicines.push(medicine);
                console.log(`✅ Created medicine: ${medicineData.name}`);
            } catch (error) {
                console.error(`❌ Error creating medicine ${medicineData.name}:`, error.message);
            }
        }

        // Seed pharmacies
        console.log('🏪 Seeding pharmacies...');
        const createdPharmacies = [];
        for (const pharmacyData of samplePharmacies) {
            try {
                const pharmacy = await PharmacyModel.create(pharmacyData);
                createdPharmacies.push(pharmacy);
                console.log(`✅ Created pharmacy: ${pharmacyData.name}`);
            } catch (error) {
                console.error(`❌ Error creating pharmacy ${pharmacyData.name}:`, error.message);
            }
        }

        // Seed pharmacy inventories
        console.log('📦 Seeding pharmacy inventories...');
        let inventoryCount = 0;
        for (const pharmacy of createdPharmacies) {
            // Each pharmacy gets a random selection of medicines
            const pharmacyMedicines = createdMedicines
                .sort(() => 0.5 - Math.random())
                .slice(0, Math.floor(Math.random() * 8) + 5); // 5-12 medicines per pharmacy
            
            for (const medicine of pharmacyMedicines) {
                try {
                    const inventoryData = {
                        pharmacyId: pharmacy.id,
                        medicineId: medicine.id,
                        name: medicine.name,
                        price: medicine.price + (Math.random() * 10 - 5), // Slight price variation
                        quantity: Math.floor(Math.random() * 100) + 20, // 20-120 quantity
                        expiryDate: medicine.expiryDate,
                        manufacturer: medicine.manufacturer
                    };
                    
                    await PharmacyInventoryModel.create(inventoryData);
                    inventoryCount++;
                } catch (error) {
                    console.error(`❌ Error creating inventory for ${medicine.name}:`, error.message);
                }
            }
        }
        console.log(`✅ Created ${inventoryCount} pharmacy inventory items`);

        // Seed sample medicine orders
        if (patients.length > 0 && createdPharmacies.length > 0) {
            console.log('📋 Seeding sample medicine orders...');
            const orderStatuses = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered'];
            
            for (let i = 0; i < 15; i++) {
                const patient = patients[Math.floor(Math.random() * patients.length)];
                const pharmacy = createdPharmacies[Math.floor(Math.random() * createdPharmacies.length)];
                const numItems = Math.floor(Math.random() * 3) + 1;
                
                // Get random medicines for this order
                const orderMedicines = createdMedicines
                    .sort(() => 0.5 - Math.random())
                    .slice(0, numItems);
                
                const items = orderMedicines.map(medicine => ({
                    medicineId: medicine.id,
                    medicineName: medicine.name,
                    price: medicine.price,
                    quantity: Math.floor(Math.random() * 3) + 1
                }));
                
                const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
                const deliveryCharges = [29, 49, 99][Math.floor(Math.random() * 3)];
                
                const orderData = {
                    patientId: patient.id,
                    patientName: patient.name,
                    pharmacyId: pharmacy.id,
                    pharmacyName: pharmacy.name,
                    items: items,
                    subtotal: subtotal,
                    deliveryCharges: deliveryCharges,
                    totalAmount: subtotal + deliveryCharges,
                    deliveryType: ['standard', 'fast', 'express'][Math.floor(Math.random() * 3)],
                    deliveryAddress: patient.address || '123 Sample Address, Mumbai',
                    status: orderStatuses[Math.floor(Math.random() * orderStatuses.length)]
                };
                
                try {
                    const order = await MedicineOrderModel.create(orderData);
                    console.log(`✅ Created order: ${order.orderNumber} for ${patient.name}`);
                } catch (error) {
                    console.error('❌ Error creating order:', error.message);
                }
            }
        }

        // Separate users by role
        const patients = createdUsers.filter(user => user.role === 'patient');
        const doctors = createdUsers.filter(user => user.role === 'doctor');

        if (patients.length > 0 && doctors.length > 0) {
            // Seed appointments
            console.log('📅 Seeding appointments...');
            const sampleAppointments = generateSampleAppointments(patients, doctors);
            for (const appointmentData of sampleAppointments) {
                try {
                    const appointment = await AppointmentModel.create(appointmentData);
                    console.log(`✅ Created appointment: ${appointmentData.patientName} with ${appointmentData.doctorName}`);
                } catch (error) {
                    console.error('❌ Error creating appointment:', error.message);
                }
            }

            // Seed prescriptions
            console.log('📋 Seeding prescriptions...');
            const samplePrescriptions = generateSamplePrescriptions(patients, doctors);
            for (const prescriptionData of samplePrescriptions) {
                try {
                    const prescription = await PrescriptionModel.create(prescriptionData);
                    console.log(`✅ Created prescription: ${prescriptionData.patientName} by ${prescriptionData.doctorName}`);
                } catch (error) {
                    console.error('❌ Error creating prescription:', error.message);
                }
            }
        }

        console.log('🎉 Database seeding completed successfully!');
        console.log(`📊 Summary:`);
        console.log(`   - Users: ${createdUsers.length}`);
        console.log(`   - Patients: ${patients.length}`);
        console.log(`   - Doctors: ${doctors.length}`);
        console.log(`   - Pharmacists: ${createdUsers.filter(u => u.role === 'pharmacist').length}`);
        console.log(`   - Medicines: ${sampleMedicines.length}`);
        console.log(`   - Pharmacies: ${samplePharmacies.length}`);
        console.log(`   - Pharmacy Inventory: ${inventoryCount || 0}`);
        console.log(`   - Appointments: ${patients.length > 0 && doctors.length > 0 ? 25 : 0}`);
        console.log(`   - Prescriptions: ${patients.length > 0 && doctors.length > 0 ? 20 : 0}`);
        console.log(`   - Medicine Orders: ${patients.length > 0 && createdPharmacies.length > 0 ? 15 : 0}`);
        
    } catch (error) {
        console.error('❌ Error during database seeding:', error);
    }
}

// Export the seeding function and data
module.exports = {
    seedDatabase,
    sampleUsers,
    sampleMedicines,
    generateSampleAppointments,
    generateSamplePrescriptions
};

// Run seeding if this file is executed directly
if (require.main === module) {
    seedDatabase().then(() => {
        console.log('Seeding process completed. You can now test your application with sample data.');
        process.exit(0);
    }).catch(error => {
        console.error('Seeding failed:', error);
        process.exit(1);
    });
}