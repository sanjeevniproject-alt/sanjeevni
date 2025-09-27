// Pharmacy Location Map with Leaflet.js
class PharmacyMap {
    constructor() {
        this.map = null;
        this.userLocation = null;
        this.userMarker = null;
        this.radiusCircle = null;
        this.pharmacyMarkers = [];
        this.currentRadius = 10; // km
        this.isInitialized = false;
        
        // Comprehensive Amritsar pharmacy locations (up to 50km radius)
        this.pharmacyLocations = [
            // Central Amritsar (0-5 km)
            {
                id: 'pharmacy_001',
                name: 'Apollo Pharmacy',
                address: 'Golden Temple Road, Heritage Avenue, Amritsar',
                phone: '+91 183-2555001',
                rating: 4.6,
                deliveryTime: '10-15 mins',
                deliveryFee: 15,
                isOpen: true,
                lat: 31.6340,
                lng: 74.8723,
                distance: 1.2
            },
            {
                id: 'pharmacy_002',
                name: 'MedPlus Pharmacy',
                address: 'Hall Bazaar, Near Golden Temple, Amritsar',
                phone: '+91 183-2220002',
                rating: 4.4,
                deliveryTime: '8-12 mins',
                deliveryFee: 10,
                isOpen: true,
                lat: 31.6205,
                lng: 74.8765,
                distance: 1.8
            },
            {
                id: 'pharmacy_003',
                name: 'Guardian Pharmacy',
                address: 'Lawrence Road, Near Mall Road, Amritsar',
                phone: '+91 183-2444003',
                rating: 4.3,
                deliveryTime: '12-18 mins',
                deliveryFee: 20,
                isOpen: true,
                lat: 31.6307,
                lng: 74.8567,
                distance: 2.5
            },
            {
                id: 'pharmacy_004',
                name: 'LifeCare Medical',
                address: 'Court Road, Katra Ahluwalia, Amritsar',
                phone: '+91 183-2666004',
                rating: 4.2,
                deliveryTime: '15-20 mins',
                deliveryFee: 15,
                isOpen: false,
                lat: 31.6178,
                lng: 74.8842,
                distance: 3.1
            },
            {
                id: 'pharmacy_005',
                name: 'Wellness Pharmacy',
                address: 'GT Road, Ranjit Avenue, Amritsar',
                phone: '+91 183-2777005',
                rating: 4.5,
                deliveryTime: '18-25 mins',
                deliveryFee: 25,
                isOpen: true,
                lat: 31.6448,
                lng: 74.8736,
                distance: 3.8
            },
            {
                id: 'pharmacy_006',
                name: '24x7 HealthCare',
                address: 'Majitha Road, Green Avenue, Amritsar',
                phone: '+91 183-2888006',
                rating: 4.1,
                deliveryTime: '20-30 mins',
                deliveryFee: 30,
                isOpen: true,
                lat: 31.6156,
                lng: 74.9023,
                distance: 4.2
            },

            // Outer Amritsar (5-15 km)
            {
                id: 'pharmacy_007',
                name: 'Metro Pharma',
                address: 'Batala Road, Chheharta, Amritsar',
                phone: '+91 183-2999007',
                rating: 4.0,
                deliveryTime: '25-35 mins',
                deliveryFee: 35,
                isOpen: true,
                lat: 31.6834,
                lng: 74.8456,
                distance: 6.8
            },
            {
                id: 'pharmacy_008',
                name: 'City Pharmacy',
                address: 'Tarn Taran Road, Verka, Amritsar',
                phone: '+91 183-2111008',
                rating: 3.9,
                deliveryTime: '30-40 mins',
                deliveryFee: 40,
                isOpen: true,
                lat: 31.5745,
                lng: 74.9234,
                distance: 8.5
            },
            {
                id: 'pharmacy_009',
                name: 'Health Plus',
                address: 'Jandiala Road, Rayya, Amritsar',
                phone: '+91 183-2222009',
                rating: 4.2,
                deliveryTime: '35-45 mins',
                deliveryFee: 45,
                isOpen: false,
                lat: 31.5456,
                lng: 74.8234,
                distance: 11.2
            },
            {
                id: 'pharmacy_010',
                name: 'Sunrise Medical',
                address: 'Lopoke Road, Amritsar',
                phone: '+91 183-2333010',
                rating: 3.8,
                deliveryTime: '40-50 mins',
                deliveryFee: 50,
                isOpen: true,
                lat: 31.7123,
                lng: 74.8923,
                distance: 12.8
            },
            {
                id: 'pharmacy_011',
                name: 'New Life Pharmacy',
                address: 'Ajnala Road, Ramdass, Amritsar',
                phone: '+91 183-2444011',
                rating: 4.1,
                deliveryTime: '45-55 mins',
                deliveryFee: 55,
                isOpen: true,
                lat: 31.7245,
                lng: 74.7823,
                distance: 14.5
            },

            // Surrounding Towns (15-30 km)
            {
                id: 'pharmacy_012',
                name: 'Tarn Taran Pharmacy',
                address: 'Main Market, Tarn Taran Sahib',
                phone: '+91 1852-222012',
                rating: 4.3,
                deliveryTime: '50-60 mins',
                deliveryFee: 60,
                isOpen: true,
                lat: 31.4515,
                lng: 74.9289,
                distance: 18.7
            },
            {
                id: 'pharmacy_013',
                name: 'Jandiala Medical Store',
                address: 'Guru Market, Jandiala Guru',
                phone: '+91 1858-333013',
                rating: 3.7,
                deliveryTime: '55-65 mins',
                deliveryFee: 65,
                isOpen: true,
                lat: 31.5634,
                lng: 74.7456,
                distance: 19.8
            },
            {
                id: 'pharmacy_014',
                name: 'Ramdass Health Center',
                address: 'Bus Stand Road, Ramdass',
                phone: '+91 183-2555014',
                rating: 3.9,
                deliveryTime: '60-70 mins',
                deliveryFee: 70,
                isOpen: false,
                lat: 31.7456,
                lng: 74.7234,
                distance: 21.2
            },
            {
                id: 'pharmacy_015',
                name: 'Majitha Medical',
                address: 'Main Chowk, Majitha',
                phone: '+91 1852-666015',
                rating: 4.0,
                deliveryTime: '65-75 mins',
                deliveryFee: 75,
                isOpen: true,
                lat: 31.7567,
                lng: 74.9567,
                distance: 23.4
            },
            {
                id: 'pharmacy_016',
                name: 'Rayya Pharmacy',
                address: 'Market Street, Rayya',
                phone: '+91 183-2777016',
                rating: 3.8,
                deliveryTime: '70-80 mins',
                deliveryFee: 80,
                isOpen: true,
                lat: 31.5123,
                lng: 74.7889,
                distance: 25.6
            },
            {
                id: 'pharmacy_017',
                name: 'Beas Medical Store',
                address: 'Railway Road, Beas',
                phone: '+91 1874-888017',
                rating: 4.2,
                deliveryTime: '75-85 mins',
                deliveryFee: 85,
                isOpen: true,
                lat: 31.8756,
                lng: 74.7623,
                distance: 27.8
            },
            {
                id: 'pharmacy_018',
                name: 'Goindwal Health Care',
                address: 'Gurdwara Road, Goindwal Sahib',
                phone: '+91 1852-999018',
                rating: 4.1,
                deliveryTime: '80-90 mins',
                deliveryFee: 90,
                isOpen: false,
                lat: 31.3234,
                lng: 75.1456,
                distance: 29.5
            },

            // Extended Areas (30-50 km)
            {
                id: 'pharmacy_019',
                name: 'Batala City Pharmacy',
                address: 'Main Market, Batala',
                phone: '+91 1871-111019',
                rating: 4.4,
                deliveryTime: '85-95 mins',
                deliveryFee: 95,
                isOpen: true,
                lat: 31.8234,
                lng: 75.2045,
                distance: 32.1
            },
            {
                id: 'pharmacy_020',
                name: 'Fatehgarh Medical',
                address: 'Clock Tower, Fatehgarh Churian',
                phone: '+91 1871-222020',
                rating: 3.9,
                deliveryTime: '90-100 mins',
                deliveryFee: 100,
                isOpen: true,
                lat: 31.8645,
                lng: 75.0123,
                distance: 34.7
            },
            {
                id: 'pharmacy_021',
                name: 'Khadur Sahib Pharmacy',
                address: 'Gurudwara Complex, Khadur Sahib',
                phone: '+91 1852-333021',
                rating: 4.0,
                deliveryTime: '95-105 mins',
                deliveryFee: 105,
                isOpen: true,
                lat: 31.2789,
                lng: 75.2567,
                distance: 36.9
            },
            {
                id: 'pharmacy_022',
                name: 'Kapurthala Road Medical',
                address: 'GT Road, Near Kapurthala',
                phone: '+91 1822-444022',
                rating: 3.8,
                deliveryTime: '100-110 mins',
                deliveryFee: 110,
                isOpen: false,
                lat: 31.3890,
                lng: 75.3823,
                distance: 38.2
            },
            {
                id: 'pharmacy_023',
                name: 'Gurdaspur Highway Pharmacy',
                address: 'National Highway, Near Gurdaspur',
                phone: '+91 1874-555023',
                rating: 4.1,
                deliveryTime: '105-115 mins',
                deliveryFee: 115,
                isOpen: true,
                lat: 32.0456,
                lng: 75.4012,
                distance: 41.5
            },
            {
                id: 'pharmacy_024',
                name: 'Dera Baba Nanak Medical',
                address: 'Main Road, Dera Baba Nanak',
                phone: '+91 1874-666024',
                rating: 3.7,
                deliveryTime: '110-120 mins',
                deliveryFee: 120,
                isOpen: true,
                lat: 32.1234,
                lng: 75.0345,
                distance: 43.8
            },
            {
                id: 'pharmacy_025',
                name: 'Pathankot Road Pharmacy',
                address: 'Pathankot Highway, Qadian',
                phone: '+91 1872-777025',
                rating: 4.2,
                deliveryTime: '115-125 mins',
                deliveryFee: 125,
                isOpen: true,
                lat: 31.8167,
                lng: 75.3789,
                distance: 45.3
            },
            {
                id: 'pharmacy_026',
                name: 'Jalandhar Road Medical',
                address: 'GT Road, Phillaur Junction',
                phone: '+91 1826-888026',
                rating: 3.9,
                deliveryTime: '120-130 mins',
                deliveryFee: 130,
                isOpen: false,
                lat: 31.0234,
                lng: 75.7890,
                distance: 47.6
            },
            {
                id: 'pharmacy_027',
                name: 'Border Area Pharmacy',
                address: 'Attari Border Road, Attari',
                phone: '+91 183-2999027',
                rating: 4.0,
                deliveryTime: '125-135 mins',
                deliveryFee: 135,
                isOpen: true,
                lat: 31.6245,
                lng: 74.4567,
                distance: 49.2
            }
        ];
    }

    // Initialize the map
    async init() {
        console.log('Initializing pharmacy map...');
        
        try {
            // Get user location
            await this.getUserLocation();
            
            // Initialize Leaflet map
            this.initializeMap();
            
            // Add markers
            this.addUserLocationMarker();
            this.addRadiusCircle();
            this.addPharmacyMarkers();
            
            // Update UI
            this.updateLocationStatus();
            this.updatePharmacyCount();
            
            this.isInitialized = true;
            console.log('Pharmacy map initialized successfully');
            
        } catch (error) {
            console.error('Error initializing pharmacy map:', error);
            this.showMapError(error.message);
        }
    }

    // Get user's current location
    getUserLocation() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                // Fallback to Amritsar coordinates (Golden Temple area)
                this.userLocation = { lat: 31.6340, lng: 74.8723 };
                resolve(this.userLocation);
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    this.userLocation = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    };
                    console.log('User location obtained:', this.userLocation);
                    resolve(this.userLocation);
                },
                (error) => {
                    console.log('Geolocation error, using default location:', error);
                    // Fallback to Amritsar coordinates (Golden Temple area)
                    this.userLocation = { lat: 31.6340, lng: 74.8723 };
                    resolve(this.userLocation);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 300000 // 5 minutes
                }
            );
        });
    }

    // Initialize Leaflet map
    initializeMap() {
        const mapContainer = document.getElementById('pharmacy-map');
        if (!mapContainer) {
            throw new Error('Map container not found');
        }

        // Clear any existing map
        if (this.map) {
            this.map.remove();
        }

        // Create new map
        this.map = L.map('pharmacy-map').setView([this.userLocation.lat, this.userLocation.lng], 13);

        // Add tile layer (OpenStreetMap)
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(this.map);

        console.log('Leaflet map initialized');
    }

    // Add user location marker
    addUserLocationMarker() {
        if (!this.map || !this.userLocation) return;

        // Custom user location icon
        const userIcon = L.divIcon({
            className: 'user-location-marker',
            html: '<div class="user-marker-inner"></div>',
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        });

        this.userMarker = L.marker([this.userLocation.lat, this.userLocation.lng], { 
            icon: userIcon 
        }).addTo(this.map);

        this.userMarker.bindPopup(`
            <div class="user-popup">
                <h4><i class="fas fa-user-circle"></i> Your Location</h4>
                <p>📍 Lat: ${this.userLocation.lat.toFixed(4)}, Lng: ${this.userLocation.lng.toFixed(4)}</p>
                <p>🔍 Search radius: ${this.currentRadius} km</p>
            </div>
        `);

        console.log('User location marker added');
    }

    // Add radius circle
    addRadiusCircle() {
        if (!this.map || !this.userLocation) return;

        // Remove existing circle
        if (this.radiusCircle) {
            this.map.removeLayer(this.radiusCircle);
        }

        // Add new circle
        this.radiusCircle = L.circle([this.userLocation.lat, this.userLocation.lng], {
            color: '#4FC3F7',
            fillColor: '#4FC3F7',
            fillOpacity: 0.1,
            radius: this.currentRadius * 1000, // Convert km to meters
            weight: 2
        }).addTo(this.map);

        console.log(`Radius circle added: ${this.currentRadius} km`);
    }

    // Add pharmacy markers
    addPharmacyMarkers() {
        if (!this.map) return;

        // Clear existing markers
        this.pharmacyMarkers.forEach(marker => {
            this.map.removeLayer(marker);
        });
        this.pharmacyMarkers = [];

        // Filter pharmacies within radius
        const pharmaciesInRadius = this.pharmacyLocations.filter(pharmacy => {
            return pharmacy.distance <= this.currentRadius;
        });

        // Add markers for pharmacies in radius
        pharmaciesInRadius.forEach(pharmacy => {
            const isOpen = pharmacy.isOpen;
            const icon = L.divIcon({
                className: `pharmacy-marker ${isOpen ? 'open' : 'closed'}`,
                html: `<i class="fas fa-plus-circle"></i>`,
                iconSize: [24, 24],
                iconAnchor: [12, 12]
            });

            const marker = L.marker([pharmacy.lat, pharmacy.lng], { icon }).addTo(this.map);
            
            marker.bindPopup(`
                <div class="pharmacy-popup">
                    <h4>
                        <i class="fas fa-pharmacy"></i> ${pharmacy.name}
                        <span class="status ${isOpen ? 'open' : 'closed'}">${isOpen ? 'Open' : 'Closed'}</span>
                    </h4>
                    <div class="pharmacy-details">
                        <p><i class="fas fa-map-marker-alt"></i> ${pharmacy.address}</p>
                        <p><i class="fas fa-phone"></i> ${pharmacy.phone}</p>
                        <p><i class="fas fa-star"></i> Rating: ${pharmacy.rating}/5</p>
                        <p><i class="fas fa-truck"></i> Delivery: ${pharmacy.deliveryTime} • ₹${pharmacy.deliveryFee}</p>
                        <p><i class="fas fa-route"></i> Distance: ${pharmacy.distance} km</p>
                    </div>
                    <div class="popup-actions">
                        <button class="btn-primary btn-sm" onclick="selectPharmacy('${pharmacy.id}')" ${!isOpen ? 'disabled' : ''}>
                            ${isOpen ? 'Order Now' : 'Closed'}
                        </button>
                        <button class="btn-outline btn-sm" onclick="callPharmacy('${pharmacy.phone}')">
                            <i class="fas fa-phone"></i> Call
                        </button>
                    </div>
                </div>
            `);

            this.pharmacyMarkers.push(marker);
        });

        console.log(`Added ${pharmaciesInRadius.length} pharmacy markers`);
    }

    // Update radius
    updateRadius(newRadius) {
        this.currentRadius = newRadius;
        console.log(`Updating map radius to ${newRadius} km`);
        
        if (this.isInitialized) {
            this.addRadiusCircle();
            this.addPharmacyMarkers();
            this.updatePharmacyCount();
            
            // Update user marker popup
            if (this.userMarker) {
                this.userMarker.setPopupContent(`
                    <div class="user-popup">
                        <h4><i class="fas fa-user-circle"></i> Your Location</h4>
                        <p>📍 Lat: ${this.userLocation.lat.toFixed(4)}, Lng: ${this.userLocation.lng.toFixed(4)}</p>
                        <p>🔍 Search radius: ${this.currentRadius} km</p>
                    </div>
                `);
            }
        }
    }

    // Center map on user location
    centerOnLocation() {
        if (this.map && this.userLocation) {
            this.map.setView([this.userLocation.lat, this.userLocation.lng], 13);
            
            // Open user marker popup
            if (this.userMarker) {
                this.userMarker.openPopup();
            }
        }
    }

    // Refresh map
    async refresh() {
        console.log('Refreshing pharmacy map...');
        
        if (this.isInitialized) {
            // Re-initialize everything
            await this.init();
        }
    }

    // Update location status display
    updateLocationStatus() {
        const statusElement = document.getElementById('location-status');
        if (statusElement && this.userLocation) {
            statusElement.innerHTML = `📍 Location: ${this.userLocation.lat.toFixed(4)}, ${this.userLocation.lng.toFixed(4)}`;
        }
    }

    // Update pharmacy count display
    updatePharmacyCount() {
        const countElement = document.getElementById('pharmacy-count');
        if (countElement) {
            const pharmaciesInRadius = this.pharmacyLocations.filter(pharmacy => 
                pharmacy.distance <= this.currentRadius
            );
            const openCount = pharmaciesInRadius.filter(p => p.isOpen).length;
            countElement.innerHTML = `🏥 Found ${pharmaciesInRadius.length} pharmacies (${openCount} open) within ${this.currentRadius} km`;
        }
    }

    // Show map error
    showMapError(message) {
        const mapContainer = document.getElementById('pharmacy-map');
        if (mapContainer) {
            mapContainer.innerHTML = `
                <div class="map-loading">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h4>Map Error</h4>
                    <p>${message}</p>
                    <button class="btn-primary" onclick="refreshPharmacyMap()">
                        <i class="fas fa-sync-alt"></i> Retry
                    </button>
                </div>
            `;
        }
    }
}

// Global pharmacy map instance
let pharmacyMap = null;

// Global functions for UI controls
window.updateMapRadius = function() {
    const radiusSelect = document.getElementById('search-radius');
    if (radiusSelect && pharmacyMap) {
        const newRadius = parseInt(radiusSelect.value);
        pharmacyMap.updateRadius(newRadius);
    }
};

window.refreshPharmacyMap = function() {
    if (pharmacyMap) {
        pharmacyMap.refresh();
    } else {
        initializePharmacyMap();
    }
};

window.centerOnLocation = function() {
    if (pharmacyMap) {
        pharmacyMap.centerOnLocation();
    }
};

window.selectPharmacy = function(pharmacyId) {
    console.log('Selected pharmacy:', pharmacyId);
    if (typeof SimpleMedicineStore !== 'undefined') {
        SimpleMedicineStore.selectPharmacy(pharmacyId);
    } else {
        alert('Pharmacy selected: ' + pharmacyId);
    }
};

window.callPharmacy = function(phone) {
    window.open(`tel:${phone}`);
};

window.toggleMapFullscreen = function() {
    const mapContainer = document.getElementById('pharmacy-map');
    const mapSection = document.querySelector('.pharmacy-map-section');
    const fullscreenBtn = document.querySelector('button[onclick="toggleMapFullscreen()"]');
    
    if (!mapContainer || !mapSection) return;
    
    if (mapSection.classList.contains('fullscreen-map')) {
        // Exit fullscreen
        mapSection.classList.remove('fullscreen-map');
        if (fullscreenBtn) {
            fullscreenBtn.innerHTML = '<i class="fas fa-expand"></i> Fullscreen';
        }
    } else {
        // Enter fullscreen
        mapSection.classList.add('fullscreen-map');
        if (fullscreenBtn) {
            fullscreenBtn.innerHTML = '<i class="fas fa-compress"></i> Exit Fullscreen';
        }
    }
    
    // Refresh map after size change
    setTimeout(() => {
        if (pharmacyMap && pharmacyMap.map) {
            pharmacyMap.map.invalidateSize();
        }
    }, 100);
};

// Initialize pharmacy map
function initializePharmacyMap() {
    // Only initialize if map container exists and Leaflet is loaded
    if (document.getElementById('pharmacy-map') && typeof L !== 'undefined') {
        console.log('Initializing pharmacy map...');
        
        // Show loading state
        const mapContainer = document.getElementById('pharmacy-map');
        mapContainer.innerHTML = `
            <div class="map-loading">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading map...</p>
            </div>
        `;
        
        pharmacyMap = new PharmacyMap();
        pharmacyMap.init();
    } else if (document.getElementById('pharmacy-map')) {
        // Retry after a short delay if Leaflet hasn't loaded yet
        setTimeout(initializePharmacyMap, 1000);
    }
}

// Auto-initialize when DOM is ready and we're on medicine store section
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('pharmacy-map')) {
        // Delay initialization to ensure Leaflet is loaded
        setTimeout(initializePharmacyMap, 2000);
    }
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PharmacyMap, initializePharmacyMap };
}