// Simple Medicine Store - Original Functionality Restored

// Comprehensive Medicine Database - 20 Medicines
const SAMPLE_MEDICINES = [
    // 🩹 Pain Relief (3 medicines)
    {
        id: 'med_001',
        name: 'Paracetamol',
        brand: 'Crocin',
        strength: '500mg',
        type: 'Tablet',
        category: 'Pain Relief',
        price: 25,
        originalPrice: 30,
        discount: 17,
        rating: 4.2,
        reviews: 156,
        image: 'images/medicines/IMG-20250927-WA0001.jpg',
        inStock: true,
        prescription: false,
        description: 'Effective pain reliever and fever reducer for headaches, body pain, and fever',
        drugUsed: 'Paracetamol (Acetaminophen)',
        manufacturer: 'GlaxoSmithKline Pharmaceuticals Ltd',
        manufactureDate: '2024-08-15',
        expiryDate: '2026-08-14',
        batchNumber: 'CR240815A',
        uses: ['Fever reduction', 'Pain relief', 'Headache', 'Cold symptoms'],
        sideEffects: ['Nausea (rare)', 'Allergic reactions (rare)', 'Liver damage (overdose)'],
        dosage: 'Adults: 1-2 tablets every 4-6 hours. Maximum 8 tablets per day',
        composition: 'Each tablet contains Paracetamol 500mg',
        storage: 'Store in a cool, dry place below 25°C'
    },
    {
        id: 'med_002',
        name: 'Ibuprofen',
        brand: 'Brufen',
        strength: '400mg',
        type: 'Tablet',
        category: 'Pain Relief',
        price: 35,
        originalPrice: 40,
        discount: 12,
        rating: 4.3,
        reviews: 178,
        image: 'images/medicines/IMG-20250927-WA0002.jpg',
        inStock: true,
        prescription: false,
        description: 'Anti-inflammatory pain reliever for muscle pain, arthritis, and inflammation',
        drugUsed: 'Ibuprofen',
        manufacturer: 'Abbott Healthcare Pvt Ltd',
        manufactureDate: '2024-09-10',
        expiryDate: '2026-09-09',
        batchNumber: 'BRF240910B',
        uses: ['Pain relief', 'Inflammation', 'Arthritis', 'Muscle pain', 'Fever'],
        sideEffects: ['Stomach upset', 'Nausea', 'Dizziness', 'Drowsiness'],
        dosage: 'Adults: 1 tablet 3-4 times daily with food. Maximum 1200mg per day',
        composition: 'Each tablet contains Ibuprofen 400mg',
        storage: 'Store below 25°C, protect from moisture'
    },
    {
        id: 'med_003',
        name: 'Dolo',
        brand: 'Dolo',
        strength: '650mg',
        type: 'Tablet',
        category: 'Pain Relief',
        price: 32,
        originalPrice: 38,
        discount: 16,
        rating: 4.4,
        reviews: 201,
        image: 'images/medicines/IMG-20250927-WA0003.jpg',
        inStock: true,
        prescription: false,
        description: 'High-strength paracetamol for severe pain and high fever',
        drugUsed: 'Paracetamol',
        manufacturer: 'Micro Labs Limited',
        manufactureDate: '2024-07-20',
        expiryDate: '2026-07-19',
        batchNumber: 'DL240720C',
        uses: ['Severe pain', 'High fever', 'Post-operative pain', 'Dental pain'],
        sideEffects: ['Rare allergic reactions', 'Liver damage (overdose only)'],
        dosage: 'Adults: 1 tablet every 6-8 hours. Maximum 4 tablets per day',
        composition: 'Each tablet contains Paracetamol 650mg',
        storage: 'Store in a dry place below 30°C'
    },

    // 💊 Vitamins & Supplements (5 medicines)
    {
        id: 'med_004',
        name: 'Vitamin D3',
        brand: 'Calcirol',
        strength: '60000 IU',
        type: 'Sachet',
        category: 'Vitamins & Supplements',
        price: 180,
        originalPrice: 220,
        discount: 18,
        rating: 4.5,
        reviews: 89,
        image: 'images/medicines/IMG-20250927-WA0004.jpg',
        inStock: true,
        prescription: false,
        description: 'High-potency Vitamin D3 for bone health and immunity',
        drugUsed: 'Cholecalciferol (Vitamin D3)',
        manufacturer: 'Cadila Healthcare Ltd',
        manufactureDate: '2024-06-12',
        expiryDate: '2026-06-11',
        batchNumber: 'CAL240612D',
        uses: ['Vitamin D deficiency', 'Bone health', 'Immunity', 'Calcium absorption'],
        sideEffects: ['Rare: Hypercalcemia', 'Kidney stones (excessive use)'],
        dosage: 'Adults: 1 sachet weekly or as directed by physician',
        composition: 'Each sachet contains Cholecalciferol 60000 IU',
        storage: 'Store in a cool, dry place, protect from light'
    },
    {
        id: 'med_005',
        name: 'Calcium + Magnesium',
        brand: 'Shelcal',
        strength: '500mg',
        type: 'Tablet',
        category: 'Vitamins & Supplements',
        price: 145,
        originalPrice: 165,
        discount: 12,
        rating: 4.3,
        reviews: 134,
        image: 'images/medicines/IMG-20250927-WA0005.jpg',
        inStock: true,
        prescription: false,
        description: 'Calcium and Magnesium supplement for bone and muscle health',
        drugUsed: 'Calcium Carbonate + Magnesium Hydroxide',
        manufacturer: 'Torrent Pharmaceuticals Ltd',
        manufactureDate: '2024-08-05',
        expiryDate: '2026-08-04',
        batchNumber: 'SHL240805E',
        uses: ['Bone health', 'Osteoporosis prevention', 'Muscle function', 'Heart health'],
        sideEffects: ['Constipation', 'Stomach upset', 'Bloating'],
        dosage: 'Adults: 1-2 tablets daily with meals',
        composition: 'Calcium Carbonate 1250mg eq. to Calcium 500mg, Magnesium 100mg',
        storage: 'Store below 25°C in dry place'
    },
    {
        id: 'med_006',
        name: 'Vitamin C',
        brand: 'Limcee',
        strength: '500mg',
        type: 'Tablet',
        category: 'Vitamins & Supplements',
        price: 85,
        originalPrice: 95,
        discount: 11,
        rating: 4.2,
        reviews: 167,
        image: 'images/medicines/IMG-20250927-WA0006.jpg',
        inStock: true,
        prescription: false,
        description: 'High-strength Vitamin C for immunity and antioxidant protection',
        drugUsed: 'Ascorbic Acid (Vitamin C)',
        manufacturer: 'Abbott Healthcare Pvt Ltd',
        manufactureDate: '2024-09-01',
        expiryDate: '2026-08-31',
        batchNumber: 'LIM240901F',
        uses: ['Immunity boost', 'Antioxidant', 'Wound healing', 'Iron absorption'],
        sideEffects: ['Stomach upset (high doses)', 'Diarrhea (excessive use)'],
        dosage: 'Adults: 1 tablet daily or as directed',
        composition: 'Each tablet contains Ascorbic Acid 500mg',
        storage: 'Store in a cool, dry place below 25°C'
    },
    {
        id: 'med_007',
        name: 'Multivitamin',
        brand: 'Revital',
        strength: 'Multi',
        type: 'Capsule',
        category: 'Vitamins & Supplements',
        price: 320,
        originalPrice: 380,
        discount: 16,
        rating: 4.4,
        reviews: 298,
        image: 'images/medicines/IMG-20250927-WA0007.jpg',
        inStock: true,
        prescription: false,
        description: 'Complete multivitamin and mineral supplement for daily nutrition',
        drugUsed: 'Mixed Vitamins and Minerals',
        manufacturer: 'Ranbaxy Laboratories Ltd',
        manufactureDate: '2024-07-15',
        expiryDate: '2026-07-14',
        batchNumber: 'REV240715G',
        uses: ['General wellness', 'Energy', 'Immunity', 'Nutritional support'],
        sideEffects: ['Mild stomach upset', 'Nausea (empty stomach)'],
        dosage: 'Adults: 1 capsule daily after breakfast',
        composition: 'Vitamins A,C,D,E,B-complex, Minerals: Iron, Calcium, Zinc',
        storage: 'Store below 25°C, keep container tightly closed'
    },
    {
        id: 'med_008',
        name: 'Iron + Folic Acid',
        brand: 'IFA',
        strength: '100mg+500mcg',
        type: 'Tablet',
        category: 'Vitamins & Supplements',
        price: 45,
        originalPrice: 55,
        discount: 18,
        rating: 4.1,
        reviews: 78,
        image: 'images/medicines/IMG-20250927-WA0008.jpg',
        inStock: true,
        prescription: false,
        description: 'Iron and Folic Acid supplement for anemia prevention and treatment',
        drugUsed: 'Ferrous Sulfate + Folic Acid',
        manufacturer: 'Government of India (Generic)',
        manufactureDate: '2024-08-22',
        expiryDate: '2026-08-21',
        batchNumber: 'IFA240822H',
        uses: ['Iron deficiency anemia', 'Pregnancy', 'General weakness', 'Blood formation'],
        sideEffects: ['Stomach upset', 'Constipation', 'Dark stools', 'Nausea'],
        dosage: 'Adults: 1 tablet daily with water after meals',
        composition: 'Ferrous Sulfate 100mg, Folic Acid 500mcg',
        storage: 'Store in a dry place below 30°C'
    },

    // ❤ Cardiac Care (3 medicines)
    {
        id: 'med_009',
        name: 'Amlodipine',
        brand: 'Amlong',
        strength: '5mg',
        type: 'Tablet',
        category: 'Cardiac Care',
        price: 65,
        originalPrice: 75,
        discount: 13,
        rating: 4.3,
        reviews: 156,
        image: 'images/medicines/IMG-20250927-WA0009.jpg',
        inStock: true,
        prescription: true,
        description: 'Calcium channel blocker for high blood pressure and angina',
        drugUsed: 'Amlodipine Besylate',
        manufacturer: 'Micro Labs Limited',
        manufactureDate: '2024-06-30',
        expiryDate: '2026-06-29',
        batchNumber: 'AML240630I',
        uses: ['High blood pressure', 'Angina', 'Coronary artery disease'],
        sideEffects: ['Ankle swelling', 'Dizziness', 'Flushing', 'Fatigue'],
        dosage: 'Adults: 5-10mg once daily or as prescribed',
        composition: 'Each tablet contains Amlodipine Besylate eq. to Amlodipine 5mg',
        storage: 'Store below 30°C, protect from moisture'
    },
    {
        id: 'med_010',
        name: 'Aspirin',
        brand: 'Ecosprin',
        strength: '75mg',
        type: 'Tablet',
        category: 'Cardiac Care',
        price: 28,
        originalPrice: 35,
        discount: 20,
        rating: 4.5,
        reviews: 234,
        image: 'images/medicines/IMG-20250927-WA0010.jpg',
        inStock: true,
        prescription: true,
        description: 'Low-dose aspirin for heart attack and stroke prevention',
        drugUsed: 'Acetylsalicylic Acid (Aspirin)',
        manufacturer: 'USV Pvt Ltd',
        manufactureDate: '2024-09-15',
        expiryDate: '2026-09-14',
        batchNumber: 'ECO240915J',
        uses: ['Heart attack prevention', 'Stroke prevention', 'Blood clot prevention'],
        sideEffects: ['Stomach irritation', 'Bleeding risk', 'Nausea'],
        dosage: 'Adults: 1 tablet daily with food or as prescribed',
        composition: 'Each tablet contains Aspirin 75mg (enteric coated)',
        storage: 'Store in a dry place below 25°C'
    },
    {
        id: 'med_011',
        name: 'Losartan',
        brand: 'Cozaar',
        strength: '50mg',
        type: 'Tablet',
        category: 'Cardiac Care',
        price: 125,
        originalPrice: 145,
        discount: 14,
        rating: 4.2,
        reviews: 98,
        image: 'images/medicines/IMG-20250927-WA0001.jpg',
        inStock: true,
        prescription: true,
        description: 'ARB medication for high blood pressure and kidney protection',
        drugUsed: 'Losartan Potassium',
        manufacturer: 'MSD Pharmaceuticals Pvt Ltd',
        manufactureDate: '2024-07-08',
        expiryDate: '2026-07-07',
        batchNumber: 'COZ240708K',
        uses: ['High blood pressure', 'Diabetic nephropathy', 'Heart failure'],
        sideEffects: ['Dizziness', 'Fatigue', 'Cough (rare)', 'Hyperkalemia'],
        dosage: 'Adults: 25-100mg once daily or as prescribed',
        composition: 'Each tablet contains Losartan Potassium 50mg',
        storage: 'Store below 30°C in original container'
    },

    // 🩺 Diabetes Care (2 medicines)
    {
        id: 'med_012',
        name: 'Metformin',
        brand: 'Glycomet',
        strength: '500mg',
        type: 'Tablet',
        category: 'Diabetes Care',
        price: 85,
        originalPrice: 100,
        discount: 15,
        rating: 4.1,
        reviews: 167,
        image: 'images/medicines/IMG-20250927-WA0002.jpg',
        inStock: true,
        prescription: true,
        description: 'First-line medication for Type 2 diabetes management',
        drugUsed: 'Metformin Hydrochloride',
        manufacturer: 'USV Pvt Ltd',
        manufactureDate: '2024-08-18',
        expiryDate: '2026-08-17',
        batchNumber: 'GLY240818L',
        uses: ['Type 2 diabetes', 'PCOS', 'Insulin resistance', 'Prediabetes'],
        sideEffects: ['Nausea', 'Diarrhea', 'Stomach upset', 'Metallic taste'],
        dosage: 'Adults: 500mg twice daily with meals or as prescribed',
        composition: 'Each tablet contains Metformin HCl 500mg',
        storage: 'Store below 30°C, protect from moisture'
    },
    {
        id: 'med_013',
        name: 'Glimepiride',
        brand: 'Amaryl',
        strength: '1mg',
        type: 'Tablet',
        category: 'Diabetes Care',
        price: 110,
        originalPrice: 130,
        discount: 15,
        rating: 4.0,
        reviews: 89,
        image: 'images/medicines/IMG-20250927-WA0003.jpg',
        inStock: true,
        prescription: true,
        description: 'Sulfonylurea for Type 2 diabetes to stimulate insulin release',
        drugUsed: 'Glimepiride',
        manufacturer: 'Sanofi India Limited',
        manufactureDate: '2024-06-25',
        expiryDate: '2026-06-24',
        batchNumber: 'AMA240625M',
        uses: ['Type 2 diabetes', 'Blood sugar control', 'Insulin stimulation'],
        sideEffects: ['Hypoglycemia', 'Weight gain', 'Nausea', 'Dizziness'],
        dosage: 'Adults: 1-2mg once daily with breakfast or as prescribed',
        composition: 'Each tablet contains Glimepiride 1mg',
        storage: 'Store below 30°C, keep in original blister'
    },

    // 💉 Antibiotics (3 medicines)
    {
        id: 'med_014',
        name: 'Amoxicillin',
        brand: 'Novamox',
        strength: '500mg',
        type: 'Capsule',
        category: 'Antibiotics',
        price: 120,
        originalPrice: 150,
        discount: 20,
        rating: 4.0,
        reviews: 234,
        image: 'images/medicines/IMG-20250927-WA0004.jpg',
        inStock: true,
        prescription: true,
        description: 'Broad-spectrum penicillin antibiotic for bacterial infections',
        drugUsed: 'Amoxicillin Trihydrate',
        manufacturer: 'Cipla Ltd',
        manufactureDate: '2024-09-05',
        expiryDate: '2026-09-04',
        batchNumber: 'NOV240905N',
        uses: ['Respiratory tract infections', 'UTI', 'Skin infections', 'Dental infections'],
        sideEffects: ['Nausea', 'Diarrhea', 'Allergic reactions', 'Stomach upset'],
        dosage: 'Adults: 250-500mg three times daily or as prescribed',
        composition: 'Each capsule contains Amoxicillin Trihydrate eq. to Amoxicillin 500mg',
        storage: 'Store below 25°C in a dry place'
    },
    {
        id: 'med_015',
        name: 'Azithromycin',
        brand: 'Zithromax',
        strength: '250mg',
        type: 'Tablet',
        category: 'Antibiotics',
        price: 150,
        originalPrice: 180,
        discount: 17,
        rating: 4.2,
        reviews: 145,
        image: 'images/medicines/IMG-20250927-WA0005.jpg',
        inStock: false, // Out of Stock
        prescription: true,
        description: 'Macrolide antibiotic for respiratory and soft tissue infections',
        drugUsed: 'Azithromycin Dihydrate',
        manufacturer: 'Pfizer Limited',
        manufactureDate: '2024-05-12',
        expiryDate: '2026-05-11',
        batchNumber: 'ZIT240512O',
        uses: ['Respiratory infections', 'Skin infections', 'STDs', 'Whooping cough'],
        sideEffects: ['Nausea', 'Vomiting', 'Diarrhea', 'Stomach pain'],
        dosage: 'Adults: 500mg on day 1, then 250mg daily for 4 days',
        composition: 'Each tablet contains Azithromycin Dihydrate eq. to Azithromycin 250mg',
        storage: 'Store below 30°C, protect from light'
    },
    {
        id: 'med_016',
        name: 'Ciprofloxacin',
        brand: 'Cifran',
        strength: '500mg',
        type: 'Tablet',
        category: 'Antibiotics',
        price: 95,
        originalPrice: 115,
        discount: 17,
        rating: 3.9,
        reviews: 167,
        image: 'images/medicines/IMG-20250927-WA0006.jpg',
        inStock: true,
        prescription: true,
        description: 'Fluoroquinolone antibiotic for severe bacterial infections',
        drugUsed: 'Ciprofloxacin Hydrochloride',
        manufacturer: 'Ranbaxy Laboratories Ltd',
        manufactureDate: '2024-08-10',
        expiryDate: '2026-08-09',
        batchNumber: 'CIF240810P',
        uses: ['UTI', 'Respiratory infections', 'GI infections', 'Skin infections'],
        sideEffects: ['Nausea', 'Diarrhea', 'Dizziness', 'Tendon problems'],
        dosage: 'Adults: 250-500mg twice daily or as prescribed',
        composition: 'Each tablet contains Ciprofloxacin HCl eq. to Ciprofloxacin 500mg',
        storage: 'Store below 25°C, protect from moisture'
    },

    // 🌿 Wellness & General Health (4 medicines)
    {
        id: 'med_017',
        name: 'Cetirizine',
        brand: 'Zyrtec',
        strength: '10mg',
        type: 'Tablet',
        category: 'Wellness & General Health',
        price: 45,
        originalPrice: 55,
        discount: 18,
        rating: 4.4,
        reviews: 189,
        image: 'images/medicines/IMG-20250927-WA0007.jpg',
        inStock: true,
        prescription: false,
        description: 'Antihistamine for allergy relief and hay fever',
        drugUsed: 'Cetirizine Dihydrochloride',
        manufacturer: 'Johnson & Johnson',
        manufactureDate: '2024-07-28',
        expiryDate: '2026-07-27',
        batchNumber: 'ZYR240728Q',
        uses: ['Allergic rhinitis', 'Urticaria', 'Hay fever', 'Skin allergies'],
        sideEffects: ['Drowsiness', 'Dry mouth', 'Fatigue', 'Headache'],
        dosage: 'Adults: 1 tablet once daily or as directed',
        composition: 'Each tablet contains Cetirizine Dihydrochloride 10mg',
        storage: 'Store below 30°C in dry place'
    },
    {
        id: 'med_018',
        name: 'Omeprazole',
        brand: 'Omez',
        strength: '20mg',
        type: 'Capsule',
        category: 'Wellness & General Health',
        price: 95,
        originalPrice: 110,
        discount: 14,
        rating: 4.4,
        reviews: 223,
        image: 'images/medicines/IMG-20250927-WA0008.jpg',
        inStock: true,
        prescription: true,
        description: 'Proton pump inhibitor for acid reflux and peptic ulcers',
        drugUsed: 'Omeprazole',
        manufacturer: 'Dr. Reddy\'s Laboratories Ltd',
        manufactureDate: '2024-06-18',
        expiryDate: '2026-06-17',
        batchNumber: 'OME240618R',
        uses: ['GERD', 'Peptic ulcers', 'Acid reflux', 'Heartburn'],
        sideEffects: ['Headache', 'Nausea', 'Diarrhea', 'Stomach pain'],
        dosage: 'Adults: 1 capsule daily before breakfast or as prescribed',
        composition: 'Each capsule contains Omeprazole 20mg (enteric coated pellets)',
        storage: 'Store below 25°C, protect from moisture'
    },
    {
        id: 'med_019',
        name: 'Probiotics',
        brand: 'Bifilac',
        strength: 'Multi-strain',
        type: 'Capsule',
        category: 'Wellness & General Health',
        price: 185,
        originalPrice: 210,
        discount: 12,
        rating: 4.3,
        reviews: 134,
        image: 'images/medicines/IMG-20250927-WA0009.jpg',
        inStock: true,
        prescription: false,
        description: 'Multi-strain probiotic for digestive health and immunity',
        drugUsed: 'Lactobacillus + Bifidobacterium strains',
        manufacturer: 'Tablets (India) Limited',
        manufactureDate: '2024-08-25',
        expiryDate: '2026-02-25',
        batchNumber: 'BIF240825S',
        uses: ['Digestive health', 'Immunity', 'Diarrhea prevention', 'Gut health'],
        sideEffects: ['Mild bloating (initial)', 'Gas (temporary)'],
        dosage: 'Adults: 1-2 capsules daily with meals or as directed',
        composition: 'Lactobacillus acidophilus, Bifidobacterium longum, Streptococcus thermophilus',
        storage: 'Store in refrigerator (2-8°C) for best results'
    },
    {
        id: 'med_020',
        name: 'Pantoprazole',
        brand: 'Pan',
        strength: '40mg',
        type: 'Tablet',
        category: 'Wellness & General Health',
        price: 105,
        originalPrice: 125,
        discount: 16,
        rating: 4.2,
        reviews: 156,
        image: 'images/medicines/IMG-20250927-WA0010.jpg',
        inStock: true,
        prescription: true,
        description: 'Proton pump inhibitor for severe acid reflux and ulcer treatment',
        drugUsed: 'Pantoprazole Sodium',
        manufacturer: 'Aristo Pharmaceuticals Pvt Ltd',
        manufactureDate: '2024-09-12',
        expiryDate: '2026-09-11',
        batchNumber: 'PAN240912T',
        uses: ['Severe GERD', 'Peptic ulcers', 'Zollinger-Ellison syndrome', 'Erosive esophagitis'],
        sideEffects: ['Headache', 'Diarrhea', 'Nausea', 'Stomach pain'],
        dosage: 'Adults: 1 tablet daily before breakfast or as prescribed',
        composition: 'Each tablet contains Pantoprazole Sodium eq. to Pantoprazole 40mg',
        storage: 'Store below 30°C, protect from moisture and light'
    }
];

// Sample pharmacy data
const SAMPLE_PHARMACIES = [
    {
        id: 'pharmacy_001',
        name: 'Apollo Pharmacy',
        address: 'SCO 2475-76, Sector 22C, Chandigarh',
        phone: '+91 172-2662475',
        rating: 4.5,
        deliveryTime: '15-20 mins',
        deliveryFee: 20,
        isOpen: true
    },
    {
        id: 'pharmacy_002',
        name: 'Guardian Pharmacy',
        address: 'SCO 147-148, Sector 34A, Chandigarh',
        phone: '+91 172-2634147',
        rating: 4.3,
        deliveryTime: '20-25 mins',
        deliveryFee: 25,
        isOpen: true
    },
    {
        id: 'pharmacy_003',
        name: 'MedPlus Pharmacy',
        address: 'SCO 45-46, Sector 15D, Chandigarh',
        phone: '+91 172-2615045',
        rating: 4.6,
        deliveryTime: '10-15 mins',
        deliveryFee: 15,
        isOpen: false
    }
];

// Simple Medicine Store Object
const SimpleMedicineStore = {
    // Data
    medicines: SAMPLE_MEDICINES,
    pharmacies: SAMPLE_PHARMACIES,
    cart: [],
    orders: [],
    currentFilter: 'all',
    
    // Initialize the medicine store
    init() {
        console.log('Initializing Simple Medicine Store...');
        this.loadPopularMedicines();
        this.loadNearbyPharmacies();
        this.loadActiveOrders();
        this.setupEventListeners();
        this.updateCartDisplay();
        console.log('Simple Medicine Store initialized successfully');
    },
    
    // Load popular medicines
    loadPopularMedicines() {
        const container = document.getElementById('popular-medicines-grid');
        if (!container) {
            console.log('Popular medicines container not found');
            return;
        }
        
        console.log(`Loading ${this.medicines.length} medicines into container...`);
        
        const html = this.medicines.map(medicine => `
            <div class="medicine-card" data-medicine-id="${medicine.id}">
                <div class="medicine-image">
                    <img src="${medicine.image}" alt="${medicine.name}" onerror="this.src='https://via.placeholder.com/150/E0E0E0/757575?text=Medicine'">
                    ${medicine.prescription ? '<span class="rx-badge">℞</span>' : '<span class="otc-badge">OTC</span>'}
                    ${medicine.discount ? `<span class="discount-badge">${medicine.discount}% OFF</span>` : ''}
                </div>
                <div class="medicine-info">
                    <h4 class="medicine-name">${medicine.name}</h4>
                    <p class="medicine-brand">${medicine.brand} • ${medicine.strength}</p>
                    <div class="medicine-rating">
                        <div class="stars">
                            ${this.renderStars(medicine.rating)}
                        </div>
                        <span class="rating-text">${medicine.rating} (${medicine.reviews})</span>
                    </div>
                    <div class="medicine-price">
                        <span class="current-price">₹${medicine.price}</span>
                        ${medicine.originalPrice ? `<span class="original-price">₹${medicine.originalPrice}</span>` : ''}
                    </div>
                    <div class="medicine-actions">
                        <button class="btn-primary btn-sm" onclick="SimpleMedicineStore.addToCart('${medicine.id}')">
                            <i class="fas fa-cart-plus"></i> Add to Cart
                        </button>
                        <button class="btn-outline btn-sm" onclick="SimpleMedicineStore.viewMedicine('${medicine.id}')">
                            <i class="fas fa-eye"></i> View
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
        
        console.log(`Generated HTML for ${this.medicines.length} medicine cards`);
        console.log('Setting container HTML...');
        container.innerHTML = html;
        console.log('Popular medicines loaded successfully');
    },
    
    // Load nearby pharmacies
    loadNearbyPharmacies() {
        const container = document.getElementById('nearby-pharmacies-grid');
        if (!container) return;
        
        const html = this.pharmacies.map(pharmacy => `
            <div class="pharmacy-card" data-pharmacy-id="${pharmacy.id}">
                <div class="pharmacy-header">
                    <div class="pharmacy-info">
                        <h4 class="pharmacy-name">${pharmacy.name}</h4>
                        <div class="pharmacy-rating">
                            <div class="stars">
                                ${this.renderStars(pharmacy.rating)}
                            </div>
                            <span class="rating-text">${pharmacy.rating}</span>
                        </div>
                    </div>
                    <div class="pharmacy-status ${pharmacy.isOpen ? 'open' : 'closed'}">
                        <i class="fas fa-circle"></i>
                        <span>${pharmacy.isOpen ? 'Open' : 'Closed'}</span>
                    </div>
                </div>
                <div class="pharmacy-details">
                    <p class="pharmacy-address">
                        <i class="fas fa-map-marker-alt"></i>
                        ${pharmacy.address}
                    </p>
                    <p class="pharmacy-delivery">
                        <i class="fas fa-truck"></i>
                        Delivery: ${pharmacy.deliveryTime} • ₹${pharmacy.deliveryFee}
                    </p>
                    <p class="pharmacy-phone">
                        <i class="fas fa-phone"></i>
                        ${pharmacy.phone}
                    </p>
                </div>
                <div class="pharmacy-actions">
                    <button class="btn-primary btn-sm" onclick="SimpleMedicineStore.selectPharmacy('${pharmacy.id}')" ${!pharmacy.isOpen ? 'disabled' : ''}>
                        <i class="fas fa-store"></i>
                        ${pharmacy.isOpen ? 'Order Now' : 'Closed'}
                    </button>
                    <button class="btn-outline btn-sm" onclick="SimpleMedicineStore.callPharmacy('${pharmacy.phone}')">
                        <i class="fas fa-phone"></i> Call
                    </button>
                </div>
            </div>
        `).join('');
        
        container.innerHTML = html;
    },
    
    // Load active orders (sample)
    loadActiveOrders() {
        const container = document.getElementById('active-orders-grid');
        if (!container) return;
        
        if (this.orders.length === 0) {
            container.innerHTML = `
                <div class="empty-orders">
                    <i class="fas fa-box-open"></i>
                    <h4>No active orders</h4>
                    <p>Start shopping to see your orders here</p>
                </div>
            `;
            return;
        }
        
        const html = this.orders.slice(0, 3).map(order => `
            <div class="order-card">
                <div class="order-header">
                    <span class="order-id">#${order.id}</span>
                    <span class="order-status status-${order.status}">${order.status}</span>
                </div>
                <div class="order-details">
                    <p>${order.items.length} item(s) • ₹${order.total}</p>
                    <p class="order-pharmacy">${order.pharmacy}</p>
                </div>
                <button class="btn-outline btn-sm" onclick="SimpleMedicineStore.trackOrder('${order.id}')">
                    Track Order
                </button>
            </div>
        `).join('');
        
        container.innerHTML = html;
    },
    
    // Setup event listeners
    setupEventListeners() {
        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const filter = e.target.getAttribute('data-filter');
                this.filterMedicines(filter);
            });
        });
        
        // Category cards
        document.querySelectorAll('.category-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const category = e.target.closest('.category-card').querySelector('h4').textContent.toLowerCase();
                this.filterByCategory(category);
            });
        });
    },
    
    // Filter medicines
    filterMedicines(filter) {
        // Update active filter button
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
        
        this.currentFilter = filter;
        let filteredMedicines = this.medicines;
        
        if (filter === 'prescription') {
            filteredMedicines = this.medicines.filter(med => med.prescription);
        } else if (filter === 'otc') {
            filteredMedicines = this.medicines.filter(med => !med.prescription);
        } else if (filter === 'wellness') {
            filteredMedicines = this.medicines.filter(med => 
                med.category === 'Vitamins & Supplements' || 
                med.category === 'Wellness & General Health' ||
                med.category === 'Vitamins' || 
                med.category === 'Wellness'
            );
        }
        
        this.renderFilteredMedicines(filteredMedicines);
    },
    
    // Filter by category
    filterByCategory(category) {
        let filteredMedicines = this.medicines;
        
        // Enhanced category mapping for all 6 categories
        if (category.includes('pain')) {
            filteredMedicines = this.medicines.filter(med => med.category === 'Pain Relief');
        } else if (category.includes('vitamin')) {
            filteredMedicines = this.medicines.filter(med => 
                med.category === 'Vitamins & Supplements' || med.category === 'Vitamins'
            );
        } else if (category.includes('diabetes')) {
            filteredMedicines = this.medicines.filter(med => 
                med.category === 'Diabetes Care' || med.category === 'Diabetes'
            );
        } else if (category.includes('heart') || category.includes('cardiac')) {
            filteredMedicines = this.medicines.filter(med => med.category === 'Cardiac Care');
        } else if (category.includes('antibiotic')) {
            filteredMedicines = this.medicines.filter(med => med.category === 'Antibiotics');
        } else if (category.includes('wellness') || category.includes('general')) {
            filteredMedicines = this.medicines.filter(med => 
                med.category === 'Wellness & General Health' || med.category === 'Wellness'
            );
        }
        
        console.log(`Filtered ${filteredMedicines.length} medicines for category: ${category}`);
        this.renderFilteredMedicines(filteredMedicines);
    },
    
    // Render filtered medicines
    renderFilteredMedicines(medicines) {
        const container = document.getElementById('popular-medicines-grid');
        if (!container) return;
        
        if (medicines.length === 0) {
            container.innerHTML = `
                <div class="no-medicines">
                    <i class="fas fa-pills"></i>
                    <h4>No medicines found</h4>
                    <p>Try adjusting your filter or search terms</p>
                </div>
            `;
            return;
        }
        
        const html = medicines.map(medicine => `
            <div class="medicine-card" data-medicine-id="${medicine.id}">
                <div class="medicine-image">
                    <img src="${medicine.image}" alt="${medicine.name}" onerror="this.src='https://via.placeholder.com/150/E0E0E0/757575?text=Medicine'">
                    ${medicine.prescription ? '<span class="rx-badge">℞</span>' : '<span class="otc-badge">OTC</span>'}
                    ${medicine.discount ? `<span class="discount-badge">${medicine.discount}% OFF</span>` : ''}
                </div>
                <div class="medicine-info">
                    <h4 class="medicine-name">${medicine.name}</h4>
                    <p class="medicine-brand">${medicine.brand} • ${medicine.strength}</p>
                    <div class="medicine-rating">
                        <div class="stars">
                            ${this.renderStars(medicine.rating)}
                        </div>
                        <span class="rating-text">${medicine.rating} (${medicine.reviews})</span>
                    </div>
                    <div class="medicine-price">
                        <span class="current-price">₹${medicine.price}</span>
                        ${medicine.originalPrice ? `<span class="original-price">₹${medicine.originalPrice}</span>` : ''}
                    </div>
                    <div class="medicine-actions">
                        <button class="btn-primary btn-sm" onclick="SimpleMedicineStore.addToCart('${medicine.id}')">
                            <i class="fas fa-cart-plus"></i> Add to Cart
                        </button>
                        <button class="btn-outline btn-sm" onclick="SimpleMedicineStore.viewMedicine('${medicine.id}')">
                            <i class="fas fa-eye"></i> View
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
        
        container.innerHTML = html;
    },
    
    // Add to cart
    addToCart(medicineId) {
        const medicine = this.medicines.find(m => m.id === medicineId);
        if (!medicine) return;
        
        const existingItem = this.cart.find(item => item.id === medicineId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({
                id: medicine.id,
                name: medicine.name,
                brand: medicine.brand,
                price: medicine.price,
                image: medicine.image,
                quantity: 1
            });
        }
        
        this.updateCartDisplay();
        this.showNotification(`${medicine.name} added to cart!`, 'success');
    },
    
    // Update cart display
    updateCartDisplay() {
        const cartBadge = document.querySelector('.cart-badge');
        const cartCount = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        
        if (cartBadge) {
            cartBadge.textContent = cartCount;
            cartBadge.style.display = cartCount > 0 ? 'block' : 'none';
        }
    },
    
    // View medicine details
    viewMedicine(medicineId) {
        const medicine = this.medicines.find(m => m.id === medicineId);
        if (!medicine) return;
        
        const modal = `
            <div class="modal-overlay" onclick="SimpleMedicineStore.closeModal()">
                <div class="modal-content" onclick="event.stopPropagation()">
                    <div class="modal-header">
                        <h3>${medicine.name}</h3>
                        <button class="modal-close" onclick="SimpleMedicineStore.closeModal()">×</button>
                    </div>
                    <div class="modal-body">
                        <div class="medicine-detail">
                            <img src="${medicine.image}" alt="${medicine.name}" class="medicine-detail-image">
                            <div class="medicine-detail-info">
                                <h4>${medicine.name}</h4>
                                <p class="brand">${medicine.brand} • ${medicine.strength} ${medicine.type}</p>
                                <div class="rating">
                                    ${this.renderStars(medicine.rating)} ${medicine.rating} (${medicine.reviews} reviews)
                                </div>
                                <div class="price">
                                    <span class="current-price">₹${medicine.price}</span>
                                    ${medicine.originalPrice ? `<span class="original-price">₹${medicine.originalPrice}</span>` : ''}
                                </div>
                                <p class="description">${medicine.description}</p>
                                ${medicine.prescription ? '<p class="prescription-note">⚠️ Prescription required</p>' : ''}
                            </div>
                        </div>
                        <div class="modal-actions">
                            <button class="btn-primary" onclick="SimpleMedicineStore.addToCart('${medicine.id}')">
                                Add to Cart
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modal);
    },
    
    // Close modal
    closeModal() {
        const modal = document.querySelector('.modal-overlay');
        if (modal) {
            modal.remove();
        }
    },
    
    // Show cart
    showCart() {
        if (this.cart.length === 0) {
            this.showNotification('Your cart is empty!', 'info');
            return;
        }
        
        const cartTotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        const modal = `
            <div class="modal-overlay" onclick="SimpleMedicineStore.closeModal()">
                <div class="modal-content large" onclick="event.stopPropagation()">
                    <div class="modal-header">
                        <h3>Shopping Cart (${this.cart.length} items)</h3>
                        <button class="modal-close" onclick="SimpleMedicineStore.closeModal()">×</button>
                    </div>
                    <div class="modal-body">
                        <div class="cart-items">
                            ${this.cart.map(item => `
                                <div class="cart-item">
                                    <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                                    <div class="cart-item-details">
                                        <h4>${item.name}</h4>
                                        <p>${item.brand}</p>
                                        <div class="quantity-controls">
                                            <button onclick="SimpleMedicineStore.updateQuantity('${item.id}', ${item.quantity - 1})">-</button>
                                            <span>${item.quantity}</span>
                                            <button onclick="SimpleMedicineStore.updateQuantity('${item.id}', ${item.quantity + 1})">+</button>
                                        </div>
                                    </div>
                                    <div class="cart-item-price">
                                        <span class="item-total">₹${item.price * item.quantity}</span>
                                        <button class="remove-btn" onclick="SimpleMedicineStore.removeFromCart('${item.id}')">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                        <div class="cart-summary">
                            <div class="summary-row">
                                <span>Subtotal:</span>
                                <span>₹${cartTotal}</span>
                            </div>
                            <div class="summary-row">
                                <span>Delivery:</span>
                                <span>₹20</span>
                            </div>
                            <div class="summary-row total">
                                <span>Total:</span>
                                <span>₹${cartTotal + 20}</span>
                            </div>
                        </div>
                        <div class="modal-actions">
                            <button class="btn-secondary" onclick="SimpleMedicineStore.closeModal()">Continue Shopping</button>
                            <button class="btn-primary" onclick="SimpleMedicineStore.checkout()">Checkout</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modal);
    },
    
    // Update quantity
    updateQuantity(medicineId, newQuantity) {
        if (newQuantity <= 0) {
            this.removeFromCart(medicineId);
            return;
        }
        
        const item = this.cart.find(item => item.id === medicineId);
        if (item) {
            item.quantity = newQuantity;
            this.updateCartDisplay();
            // Refresh cart modal if open
            const modal = document.querySelector('.modal-overlay');
            if (modal) {
                this.closeModal();
                this.showCart();
            }
        }
    },
    
    // Remove from cart
    removeFromCart(medicineId) {
        this.cart = this.cart.filter(item => item.id !== medicineId);
        this.updateCartDisplay();
        
        // Refresh cart modal if open
        const modal = document.querySelector('.modal-overlay');
        if (modal) {
            this.closeModal();
            if (this.cart.length > 0) {
                this.showCart();
            } else {
                this.showNotification('Cart is now empty', 'info');
            }
        }
    },
    
    // Checkout
    checkout() {
        if (this.cart.length === 0) {
            this.showNotification('Cart is empty!', 'error');
            return;
        }
        
        // Find pharmacy for the first item (assuming all items are from same pharmacy)
        const firstMedicineId = this.cart[0].id;
        const firstMedicine = this.medicines.find(m => m.id === firstMedicineId);
        const pharmacyId = firstMedicine ? 'pharmacy_001' : 'pharmacy_001'; // Default to Apollo
        
        // Create order data for pharmacy network
        const orderData = {
            patientId: localStorage.getItem('currentUserId') || 'patient_001',
            patientName: localStorage.getItem('userName') || 'Patient User',
            patientPhone: localStorage.getItem('userPhone') || '+91 98765-43210',
            patientAddress: 'Green Avenue, Amritsar, Punjab', // Default address
            pharmacyId: pharmacyId,
            items: this.cart.map(item => ({
                medicineId: item.id,
                name: item.name,
                brand: item.brand,
                price: item.price,
                quantity: item.quantity,
                total: item.price * item.quantity
            })),
            subtotal: this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
            deliveryFee: 20,
            total: this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) + 20,
            paymentMethod: 'Cash on Delivery',
            deliveryType: 'home_delivery'
        };
        
        try {
            // Create order in Firebase pharmacy network (this will notify pharmacist and delivery across all devices)
            if (typeof firebasePharmacyNetwork !== 'undefined') {
                console.log('🔥 Creating order in Firebase...');
                const networkOrder = await firebasePharmacyNetwork.createOrder(orderData);
                
                // Create local order for patient dashboard
                const localOrder = {
                    id: networkOrder.id,
                    items: [...this.cart],
                    total: orderData.total,
                    status: 'pending',
                    pharmacy: 'Apollo Pharmacy',
                    date: new Date().toLocaleString(),
                    trackingId: networkOrder.id
                };
                
                this.orders.unshift(localOrder);
                this.cart = [];
                this.updateCartDisplay();
                this.closeModal();
                
                this.showNotification(`Order placed successfully! Order ID: #${networkOrder.id.slice(-8)}`, 'success');
                this.showNotification('🔔 Pharmacist notified across all devices!', 'success');
                this.showNotification('🚚 Delivery persons will be alerted!', 'info');
                this.loadActiveOrders();
                
                console.log('✅ Order created in Firebase:', networkOrder);
            } else if (typeof pharmacyNetwork !== 'undefined') {
                // Fallback to local pharmacy network
                console.log('⚠️ Using local pharmacy network (Firebase not available)');
                const networkOrder = pharmacyNetwork.createOrder(orderData);
                
                // Create local order for patient dashboard
                const localOrder = {
                    id: networkOrder.id,
                    items: [...this.cart],
                    total: orderData.total,
                    status: 'pending',
                    pharmacy: 'Apollo Pharmacy',
                    date: new Date().toLocaleString(),
                    trackingId: networkOrder.id
                };
                
                this.orders.unshift(localOrder);
                this.cart = [];
                this.updateCartDisplay();
                this.closeModal();
                
                this.showNotification(`Order placed successfully! Order ID: #${networkOrder.id.slice(-8)}`, 'success');
                this.showNotification('Pharmacist notified!', 'info');
                this.loadActiveOrders();
                
                console.log('Order created in local pharmacy network:', networkOrder);
            } else {
                // Fallback if no network available
                console.warn('⚠️ No pharmacy network available - creating local order only');
                const order = {
                    id: 'ORD' + Date.now(),
                    items: [...this.cart],
                    total: orderData.total,
                    status: 'pending',
                    pharmacy: 'Apollo Pharmacy',
                    date: new Date().toLocaleString()
                };
                
                this.orders.unshift(order);
                this.cart = [];
                this.updateCartDisplay();
                this.closeModal();
                
                this.showNotification(`Order saved locally! Order ID: #${order.id}`, 'warning');
                this.showNotification('⚠️ Network unavailable - order will sync when online', 'warning');
                this.loadActiveOrders();
            }
        } catch (error) {
            console.error('Error creating order:', error);
            this.showNotification('Failed to place order. Please try again.', 'error');
        }
    },
    
    // Other utility functions
    selectPharmacy(pharmacyId) {
        const pharmacy = this.pharmacies.find(p => p.id === pharmacyId);
        if (pharmacy) {
            this.showNotification(`Selected ${pharmacy.name}`, 'success');
        }
    },
    
    callPharmacy(phone) {
        window.open(`tel:${phone}`);
    },
    
    trackOrder(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (order) {
            this.showNotification(`Order #${orderId} - Status: ${order.status}`, 'info');
        }
    },
    
    // Search medicines
    searchMedicines(query) {
        if (!query) {
            query = document.getElementById('medicine-search-input')?.value || '';
        }
        
        if (query.trim() === '') {
            this.loadPopularMedicines();
            return;
        }
        
        const results = this.medicines.filter(medicine => 
            medicine.name.toLowerCase().includes(query.toLowerCase()) ||
            medicine.brand.toLowerCase().includes(query.toLowerCase()) ||
            medicine.category.toLowerCase().includes(query.toLowerCase())
        );
        
        this.renderFilteredMedicines(results);
        this.showNotification(`Found ${results.length} results for "${query}"`, 'info');
    },
    
    // Render stars
    renderStars(rating) {
        const fullStars = Math.floor(rating);
        const halfStar = rating % 1 >= 0.5;
        let stars = '';
        
        for (let i = 0; i < fullStars; i++) {
            stars += '<i class="fas fa-star"></i>';
        }
        
        if (halfStar) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        }
        
        const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
        for (let i = 0; i < emptyStars; i++) {
            stars += '<i class="far fa-star"></i>';
        }
        
        return stars;
    },
    
    // Show notification
    showNotification(message, type = 'info') {
        // Simple notification
        const notification = document.createElement('div');
        notification.className = `simple-notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
};

// Global functions for onclick handlers
window.searchMedicines = () => SimpleMedicineStore.searchMedicines();
window.filterByCategory = (category) => SimpleMedicineStore.filterByCategory(category);

// Initialize when DOM is loaded or immediately if already loaded
function initializeSimpleMedicineStore() {
    // Only initialize if we're on the patient dashboard and medicine store section exists
    if (document.getElementById('popular-medicines-grid')) {
        console.log('Initializing SimpleMedicineStore...');
        SimpleMedicineStore.init();
        console.log('SimpleMedicineStore initialized successfully');
    } else {
        console.log('Medicine store container not found, retrying in 500ms...');
        setTimeout(initializeSimpleMedicineStore, 500);
    }
}

// Check if DOM is already loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeSimpleMedicineStore);
} else {
    // DOM is already loaded
    setTimeout(initializeSimpleMedicineStore, 100);
}

// Add a global initialization function that can be called manually
window.initializeMedicineStore = function() {
    console.log('Manual initialization triggered...');
    if (document.getElementById('popular-medicines-grid')) {
        SimpleMedicineStore.init();
        console.log('Medicine store initialized manually');
    } else {
        console.log('Container not found for manual initialization');
    }
};

// Make it globally accessible
window.SimpleMedicineStore = SimpleMedicineStore;
