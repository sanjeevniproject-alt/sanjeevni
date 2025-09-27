// Patient Dashboard JavaScript
let currentUserId = null;
let userRole = 'patient';
let userLocation = null;

document.addEventListener('DOMContentLoaded', function() {
    console.log('Patient dashboard initializing...');
    
    // Initialize all functionality
    initializeNavigation();
    initializeMobileMenu();
    initializeUserProfile();
    initializeNotifications();
    initializeQuickActions();
    initializeAppointmentBooking();
    loadUserData();
    loadDashboardData();
    requestLocationPermission();
    
    // Initialize medicine store
    initializeMedicineStore();
    
    console.log('Patient dashboard initialized successfully');
});

// Initialize Medicine Store
function initializeMedicineStore() {
    if (typeof medicineStore !== 'undefined' && medicineStore.init && !medicineStore.isInitialized) {
        // Create a mock user for the medicine store
        const mockUser = {
            uid: localStorage.getItem('currentUserId') || 'patient_001',
            displayName: localStorage.getItem('userName') || 'Patient User',
            email: localStorage.getItem('userEmail') || 'patient@example.com'
        };
        
        try {
            medicineStore.init(mockUser);
            console.log('Medicine store initialized successfully');
        } catch (error) {
            console.error('Failed to initialize medicine store:', error);
        }
    }
}

// Navigation functionality
function initializeNavigation() {
    // Desktop navigation
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.section');
    
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetSection = item.getAttribute('data-section');
            switchSection(targetSection);
            
            // Update active nav item
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
        });
    });
    
    // Mobile navigation
    const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
    mobileNavItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetSection = item.getAttribute('data-section');
            switchSection(targetSection);
            
            // Update active nav item
            mobileNavItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            // Close mobile sidebar
            closeMobileSidebar();
        });
    });
    
    // View all buttons
    const viewAllBtns = document.querySelectorAll('.view-all-btn');
    viewAllBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetSection = btn.getAttribute('data-section');
            if (targetSection) {
                switchSection(targetSection);
                
                // Update active nav states
                navItems.forEach(nav => nav.classList.remove('active'));
                mobileNavItems.forEach(nav => nav.classList.remove('active'));
                
                const targetNav = document.querySelector(`[data-section="${targetSection}"]`);
                if (targetNav) {
                    targetNav.classList.add('active');
                }
            }
        });
    });
}

// Switch between sections
function switchSection(sectionId) {
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        
        // Initialize specific section functionality
        if (sectionId === 'medicine-store') {
            // Initialize Medicine Store when section is accessed
            setTimeout(() => {
                if (typeof medicineStore !== 'undefined' && medicineStore.init && !medicineStore.isInitialized) {
                    // Create a mock user for the medicine store
                    const mockUser = {
                        uid: localStorage.getItem('currentUserId') || 'patient_001',
                        displayName: localStorage.getItem('userName') || 'Patient User',
                        email: localStorage.getItem('userEmail') || 'patient@example.com'
                    };
                    medicineStore.init(mockUser);
                }
            }, 100);
        }
    }
}

// Update navigation active states
function updateNavigationState(sectionId) {
    // Update desktop navigation
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-section') === sectionId) {
            item.classList.add('active');
        }
    });
    
    // Update mobile navigation
    const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
    mobileNavItems.forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-section') === sectionId) {
            item.classList.add('active');
        }
    });
}

// Mobile menu functionality
function initializeMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileSidebar = document.getElementById('mobile-sidebar');
    
    if (mobileMenuBtn && mobileSidebar) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileSidebar.classList.toggle('show');
            document.body.style.overflow = mobileSidebar.classList.contains('show') ? 'hidden' : 'auto';
        });
        
        // Close sidebar when clicking outside
        document.addEventListener('click', (e) => {
            if (!mobileSidebar.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                closeMobileSidebar();
            }
        });
        
        // Close sidebar on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && mobileSidebar.classList.contains('show')) {
                closeMobileSidebar();
            }
        });
    }
}

function closeMobileSidebar() {
    const mobileSidebar = document.getElementById('mobile-sidebar');
    if (mobileSidebar) {
        mobileSidebar.classList.remove('show');
        document.body.style.overflow = 'auto';
    }
}

// User profile functionality
function initializeUserProfile() {
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
}

function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear any stored user data
        localStorage.removeItem('user');
        localStorage.removeItem('userRole');
        
        // Show loading state
        showNotification('Logging out...', 'info');
        
        // Simulate logout delay
        setTimeout(() => {
            // Redirect to home page
            window.location.href = 'index.html';
        }, 1000);
    }
}

// Load user data
function loadUserData() {
    // Simulate loading user data
    const userName = localStorage.getItem('userName') || 'Patient User';
    const userNameElements = document.querySelectorAll('.user-name, #user-name');
    
    userNameElements.forEach(element => {
        if (!element.hasAttribute('data-translate')) {
            element.textContent = userName;
        }
    });
    
    // Update user avatar
    const userAvatars = document.querySelectorAll('.user-avatar');
    userAvatars.forEach(avatar => {
        avatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=2196F3&color=fff`;
    });
}

// Notifications functionality
function initializeNotifications() {
    const notificationBtns = document.querySelectorAll('.notification-btn');
    notificationBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            showNotification('Notifications feature coming soon!', 'info');
        });
    });
}

// Quick actions functionality
function initializeQuickActions() {
    const actionBtns = document.querySelectorAll('[data-action]');
    
    actionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.getAttribute('data-action');
            handleQuickAction(action);
        });
    });
}

function handleQuickAction(action) {
    switch (action) {
        case 'book-appointment':
            openAppointmentModal();
            break;
        case 'video-call':
            showNotification('Video consultation feature coming soon!', 'info');
            break;
        case 'upload-report':
            showNotification('Report upload feature coming soon!', 'info');
            break;
        case 'order-medicine':
            switchSection('medicine-store');
            // Update navigation states
            updateNavigationState('medicine-store');
            break;
        case 'emergency':
            if (confirm('This will contact emergency services. Are you sure?')) {
                showNotification('Emergency services contacted!', 'success');
            }
            break;
        default:
            showNotification('Feature coming soon!', 'info');
    }
}

// Location Services
function requestLocationPermission() {
    if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                userLocation = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                };
                console.log('Location obtained:', userLocation);
                loadNearbyPharmacies();
            },
            (error) => {
                console.warn('Location permission denied or unavailable:', error);
                // Use default location (Mumbai) for demo
                userLocation = {
                    latitude: 19.0760,
                    longitude: 72.8777
                };
                loadNearbyPharmacies();
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 300000 // 5 minutes
            }
        );
    } else {
        console.warn('Geolocation not supported');
        // Use default location
        userLocation = {
            latitude: 19.0760,
            longitude: 72.8777
        };
        loadNearbyPharmacies();
    }
}

// Load nearby pharmacies
async function loadNearbyPharmacies() {
    if (!userLocation) return;
    
    try {
        const response = await fetch(`/api/pharmacies/nearby?latitude=${userLocation.latitude}&longitude=${userLocation.longitude}&radius=10`);
        const result = await response.json();
        
        if (result.success) {
            displayNearbyPharmacies(result.data);
        }
    } catch (error) {
        console.error('Error loading nearby pharmacies:', error);
        // Use sample data for demo
        displayNearbyPharmacies(getSamplePharmacies());
    }
}

// Display nearby pharmacies
function displayNearbyPharmacies(pharmacies) {
    const container = document.querySelector('#nearby-pharmacies-list') || document.querySelector('.pharmacies-nearby');
    if (!container) return;
    
    if (pharmacies.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-store"></i>
                <p>No nearby pharmacies found</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = pharmacies.slice(0, 3).map(pharmacy => `
        <div class="pharmacy-card">
            <div class="pharmacy-header">
                <h4>${pharmacy.name}</h4>
                <div class="pharmacy-rating">
                    <span class="rating-stars">${getStarRating(pharmacy.rating || 4.0)}</span>
                    <span class="rating-value">${pharmacy.rating || 4.0}</span>
                </div>
            </div>
            <div class="pharmacy-details">
                <div class="detail">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${pharmacy.address}</span>
                </div>
                <div class="detail">
                    <i class="fas fa-route"></i>
                    <span>${pharmacy.distance || 'N/A'} km away</span>
                </div>
                <div class="detail">
                    <i class="fas fa-clock"></i>
                    <span>Open ${pharmacy.hours || '24/7'}</span>
                </div>
                <div class="detail">
                    <i class="fas fa-phone"></i>
                    <span>${pharmacy.phone}</span>
                </div>
            </div>
            <div class="pharmacy-actions">
                <button class="btn-primary btn-sm" onclick="orderFromPharmacy('${pharmacy.id}', '${pharmacy.name}')">
                    <i class="fas fa-shopping-cart"></i> Order Now
                </button>
                <button class="btn-outline btn-sm" onclick="viewPharmacyDetails('${pharmacy.id}')">
                    <i class="fas fa-info-circle"></i> Details
                </button>
            </div>
        </div>
    `).join('');
}

// Generate star rating HTML
function getStarRating(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
    
    let starsHtml = '';
    
    for (let i = 0; i < fullStars; i++) {
        starsHtml += '<i class="fas fa-star"></i>';
    }
    
    if (halfStar) {
        starsHtml += '<i class="fas fa-star-half-alt"></i>';
    }
    
    for (let i = 0; i < emptyStars; i++) {
        starsHtml += '<i class="far fa-star"></i>';
    }
    
    return starsHtml;
}

// Load dashboard data from API
async function loadDashboardData() {
    if (!currentUserId) {
        currentUserId = 'patient-' + Date.now(); // Fallback for demo
    }
    
    try {
        await Promise.all([
            loadUpcomingAppointments(),
            loadRecentPrescriptions(),
            loadPatientStats()
        ]);
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showNotification('Failed to load some dashboard data', 'warning');
    }
}

// Load upcoming appointments
async function loadUpcomingAppointments() {
    try {
        const response = await fetch(`/api/appointments/upcoming/${currentUserId}?userType=patient`);
        const result = await response.json();
        
        if (result.success) {
            displayUpcomingAppointments(result.data);
        } else {
            console.error('Failed to load appointments:', result.message);
        }
    } catch (error) {
        console.error('Error loading appointments:', error);
        // Show sample data for demo
        displayUpcomingAppointments(getSampleAppointments());
    }
}

// Load recent prescriptions
async function loadRecentPrescriptions() {
    try {
        const response = await fetch(`/api/prescriptions/active/${currentUserId}`);
        const result = await response.json();
        
        if (result.success) {
            displayRecentPrescriptions(result.data);
        } else {
            console.error('Failed to load prescriptions:', result.message);
        }
    } catch (error) {
        console.error('Error loading prescriptions:', error);
        // Show sample data for demo
        displayRecentPrescriptions(getSamplePrescriptions());
    }
}

// Load patient statistics
async function loadPatientStats() {
    try {
        const [appointmentsRes, prescriptionsRes] = await Promise.all([
            fetch(`/api/appointments/user/${currentUserId}?userType=patient`),
            fetch(`/api/prescriptions/patient/${currentUserId}`)
        ]);
        
        const appointments = await appointmentsRes.json();
        const prescriptions = await prescriptionsRes.json();
        
        updatePatientStats({
            totalAppointments: appointments.success ? appointments.count : 0,
            activePrescriptions: prescriptions.success ? prescriptions.data.filter(p => p.status === 'active').length : 0,
            upcomingAppointments: appointments.success ? appointments.data.filter(a => a.status === 'scheduled' && new Date(a.appointmentDate) >= new Date()).length : 0
        });
    } catch (error) {
        console.error('Error loading stats:', error);
        updatePatientStats({ totalAppointments: 0, activePrescriptions: 0, upcomingAppointments: 0 });
    }
}

// Display upcoming appointments
function displayUpcomingAppointments(appointments) {
    const container = document.querySelector('#upcoming-appointments-list') || document.querySelector('.appointments-preview');
    if (!container) return;
    
    if (appointments.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-calendar-plus"></i>
                <p>No upcoming appointments</p>
                <button class="btn-primary" onclick="openAppointmentModal()">Book Appointment</button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = appointments.slice(0, 3).map(appointment => `
        <div class="appointment-card">
            <div class="appointment-header">
                <h4>${appointment.doctorName}</h4>
                <span class="appointment-status status-${appointment.status}">${appointment.status}</span>
            </div>
            <div class="appointment-details">
                <div class="detail">
                    <i class="fas fa-calendar"></i>
                    <span>${formatDate(appointment.appointmentDate)}</span>
                </div>
                <div class="detail">
                    <i class="fas fa-clock"></i>
                    <span>${appointment.appointmentTime}</span>
                </div>
                <div class="detail">
                    <i class="fas fa-stethoscope"></i>
                    <span>${appointment.department || appointment.type}</span>
                </div>
            </div>
            <div class="appointment-actions">
                <button class="btn-outline btn-sm" onclick="viewAppointment('${appointment.id}')">
                    <i class="fas fa-eye"></i> View
                </button>
                <button class="btn-outline btn-sm" onclick="cancelAppointment('${appointment.id}')">
                    <i class="fas fa-times"></i> Cancel
                </button>
            </div>
        </div>
    `).join('');
}

// Display recent prescriptions
function displayRecentPrescriptions(prescriptions) {
    const container = document.querySelector('#recent-prescriptions-list') || document.querySelector('.prescriptions-preview');
    if (!container) return;
    
    if (prescriptions.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-prescription"></i>
                <p>No active prescriptions</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = prescriptions.slice(0, 3).map(prescription => `
        <div class="prescription-card">
            <div class="prescription-header">
                <h4>Dr. ${prescription.doctorName}</h4>
                <span class="prescription-date">${formatDate(prescription.prescriptionDate)}</span>
            </div>
            <div class="prescription-details">
                <p class="diagnosis">${prescription.diagnosis}</p>
                <div class="medications">
                    ${prescription.medications.slice(0, 2).map(med => `
                        <div class="medication-item">
                            <span class="med-name">${med.name}</span>
                            <span class="med-dosage">${med.dosage}</span>
                        </div>
                    `).join('')}
                    ${prescription.medications.length > 2 ? `<p class="more-meds">+${prescription.medications.length - 2} more</p>` : ''}
                </div>
            </div>
            <div class="prescription-actions">
                <button class="btn-outline btn-sm" onclick="viewPrescription('${prescription.id}')">
                    <i class="fas fa-eye"></i> View Full
                </button>
            </div>
        </div>
    `).join('');
}

// Update patient statistics
function updatePatientStats(stats) {
    const totalAppointmentsEl = document.querySelector('#total-appointments');
    const activePrescriptionsEl = document.querySelector('#active-prescriptions');
    const upcomingAppointmentsEl = document.querySelector('#upcoming-appointments');
    
    if (totalAppointmentsEl) totalAppointmentsEl.textContent = stats.totalAppointments;
    if (activePrescriptionsEl) activePrescriptionsEl.textContent = stats.activePrescriptions;
    if (upcomingAppointmentsEl) upcomingAppointmentsEl.textContent = stats.upcomingAppointments;
}

// Notification system
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--bg-primary);
        border: 1px solid var(--border-color);
        border-left: 4px solid ${getNotificationColor(type)};
        border-radius: var(--border-radius);
        box-shadow: var(--shadow-medium);
        padding: var(--spacing-md);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--spacing-md);
        z-index: 10000;
        max-width: 400px;
        animation: slideInRight 0.3s ease-out;
    `;
    
    // Add to document
    document.body.appendChild(notification);
    
    // Handle close button
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.remove();
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (document.body.contains(notification)) {
            notification.style.animation = 'slideOutRight 0.3s ease-in forwards';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

function getNotificationIcon(type) {
    switch (type) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-exclamation-circle';
        case 'warning': return 'fa-exclamation-triangle';
        default: return 'fa-info-circle';
    }
}

function getNotificationColor(type) {
    switch (type) {
        case 'success': return 'var(--success-color)';
        case 'error': return 'var(--error-color)';
        case 'warning': return 'var(--warning-color)';
        default: return 'var(--info-color)';
    }
}

// Add notification animations to document
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: var(--spacing-sm);
        color: var(--text-primary);
        font-size: var(--font-size-sm);
    }
    
    .notification-close {
        background: none;
        border: none;
        color: var(--text-light);
        cursor: pointer;
        padding: var(--spacing-xs);
        border-radius: 50%;
        transition: var(--transition-fast);
    }
    
    .notification-close:hover {
        background: var(--bg-secondary);
        color: var(--text-primary);
    }
`;
document.head.appendChild(style);

// Appointment booking functionality
function initializeAppointmentBooking() {
    const bookButtons = document.querySelectorAll('[data-action="book-appointment"]');
    bookButtons.forEach(btn => {
        btn.addEventListener('click', openAppointmentModal);
    });
}

function openAppointmentModal() {
    const modal = document.getElementById('appointment-modal') || createAppointmentModal();
    modal.style.display = 'flex';
    loadDoctors();
}

function createAppointmentModal() {
    const modal = document.createElement('div');
    modal.id = 'appointment-modal';
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2><i class="fas fa-calendar-plus"></i> Book Appointment</h2>
                <button class="modal-close" onclick="closeAppointmentModal()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <form id="appointment-form" class="modal-body">
                <div class="form-grid">
                    <div class="form-group">
                        <label for="doctor-select">Select Doctor *</label>
                        <select id="doctor-select" name="doctorId" required>
                            <option value="">Loading doctors...</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="appointment-type">Appointment Type *</label>
                        <select id="appointment-type" name="type" required>
                            <option value="">Select type</option>
                            <option value="consultation">General Consultation</option>
                            <option value="follow-up">Follow-up</option>
                            <option value="routine-checkup">Routine Checkup</option>
                            <option value="emergency">Emergency</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="appointment-date">Preferred Date *</label>
                        <input type="date" id="appointment-date" name="appointmentDate" required>
                    </div>
                    <div class="form-group">
                        <label for="appointment-time">Preferred Time *</label>
                        <select id="appointment-time" name="appointmentTime" required>
                            <option value="">Select time</option>
                            <option value="09:00">9:00 AM</option>
                            <option value="09:30">9:30 AM</option>
                            <option value="10:00">10:00 AM</option>
                            <option value="10:30">10:30 AM</option>
                            <option value="11:00">11:00 AM</option>
                            <option value="11:30">11:30 AM</option>
                            <option value="14:00">2:00 PM</option>
                            <option value="14:30">2:30 PM</option>
                            <option value="15:00">3:00 PM</option>
                            <option value="15:30">3:30 PM</option>
                            <option value="16:00">4:00 PM</option>
                            <option value="16:30">4:30 PM</option>
                        </select>
                    </div>
                    <div class="form-group full-width">
                        <label for="appointment-reason">Reason for Visit</label>
                        <textarea id="appointment-reason" name="reason" rows="3" 
                                  placeholder="Please describe your symptoms or reason for the appointment"></textarea>
                    </div>
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn-secondary" onclick="closeAppointmentModal()">Cancel</button>
                    <button type="submit" class="btn-primary">
                        <i class="fas fa-calendar-check"></i> Book Appointment
                    </button>
                </div>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Add event listener to form
    const form = modal.querySelector('#appointment-form');
    form.addEventListener('submit', handleAppointmentSubmit);
    
    // Set minimum date to tomorrow
    const dateInput = modal.querySelector('#appointment-date');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    dateInput.min = tomorrow.toISOString().split('T')[0];
    
    return modal;
}

function closeAppointmentModal() {
    const modal = document.getElementById('appointment-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

async function loadDoctors() {
    try {
        const response = await fetch('/api/users?role=doctor');
        const result = await response.json();
        
        const select = document.getElementById('doctor-select');
        if (result.success) {
            select.innerHTML = '<option value="">Select a doctor</option>' +
                result.data.map(doctor => 
                    `<option value="${doctor.id}">${doctor.name} - ${doctor.specialization} (₹${doctor.consultationFee || 500})</option>`
                ).join('');
        } else {
            select.innerHTML = '<option value="">No doctors available</option>';
        }
    } catch (error) {
        console.error('Error loading doctors:', error);
        const select = document.getElementById('doctor-select');
        select.innerHTML = getSampleDoctors();
    }
}

async function handleAppointmentSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const appointmentData = {
        patientId: currentUserId,
        doctorId: formData.get('doctorId'),
        appointmentDate: formData.get('appointmentDate'),
        appointmentTime: formData.get('appointmentTime'),
        type: formData.get('type'),
        reason: formData.get('reason') || 'General consultation'
    };
    
    // Validation
    if (!appointmentData.doctorId || !appointmentData.appointmentDate || 
        !appointmentData.appointmentTime || !appointmentData.type) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    try {
        const response = await fetch('/api/appointments', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(appointmentData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('Appointment booked successfully!', 'success');
            closeAppointmentModal();
            loadUpcomingAppointments(); // Refresh appointments list
        } else {
            showNotification(result.message || 'Failed to book appointment', 'error');
        }
    } catch (error) {
        console.error('Error booking appointment:', error);
        showNotification('Failed to book appointment. Please try again.', 'error');
    }
}

// View appointment details
function viewAppointment(appointmentId) {
    showNotification('View appointment details - Feature coming soon!', 'info');
}

// Cancel appointment
async function cancelAppointment(appointmentId) {
    if (!confirm('Are you sure you want to cancel this appointment?')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/appointments/${appointmentId}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: 'cancelled' })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('Appointment cancelled successfully', 'success');
            loadUpcomingAppointments(); // Refresh appointments list
        } else {
            showNotification(result.message || 'Failed to cancel appointment', 'error');
        }
    } catch (error) {
        console.error('Error cancelling appointment:', error);
        showNotification('Failed to cancel appointment. Please try again.', 'error');
    }
}

// View prescription details
function viewPrescription(prescriptionId) {
    showNotification('View prescription details - Feature coming soon!', 'info');
}

// Utility functions
function formatDate(dateString) {
    if (!dateString) return 'Not specified';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Sample data for offline mode
function getSampleAppointments() {
    return [
        {
            id: 'app1',
            doctorName: 'Dr. Arun Mehta',
            appointmentDate: '2025-01-15',
            appointmentTime: '10:00',
            department: 'Cardiology',
            type: 'consultation',
            status: 'scheduled'
        },
        {
            id: 'app2',
            doctorName: 'Dr. Kavita Joshi',
            appointmentDate: '2025-01-18',
            appointmentTime: '14:30',
            department: 'Pediatrics',
            type: 'follow-up',
            status: 'scheduled'
        }
    ];
}

function getSamplePrescriptions() {
    return [
        {
            id: 'presc1',
            doctorName: 'Arun Mehta',
            prescriptionDate: '2025-01-10',
            diagnosis: 'Hypertension',
            medications: [
                { name: 'Amlodipine 5mg', dosage: '1 tablet once daily' },
                { name: 'Metoprolol 50mg', dosage: '1 tablet twice daily' }
            ],
            status: 'active'
        }
    ];
}

function getSampleDoctors() {
    return `
        <option value="">Select a doctor</option>
        <option value="doc1">Dr. Arun Mehta - Cardiology (₹800)</option>
        <option value="doc2">Dr. Kavita Joshi - Pediatrics (₹600)</option>
        <option value="doc3">Dr. Suresh Gupta - Orthopedics (₹900)</option>
        <option value="doc4">Dr. Anjali Verma - Dermatology (₹700)</option>
    `;
}


// Medicine Store functionality
const MedicineStore = {
    userLocation: null,
    searchLocation: null,
    searchRadius: 5, // Default 5km
    cart: [],
    nearbyPharmacies: [],
    allPharmacies: [], // Store all pharmacies for distance filtering
    medicines: [],
    orders: [],
    deliveryCharges: 0,
    map: null,
    radiusCircle: null,
    pharmacyMarkers: [],
    locationMarker: null,
    mapVisible: false,
    
    // Initialize Medicine Store
    init() {
        this.getUserLocation();
        this.loadPopularMedicines();
        this.loadNearbyPharmacies();
        this.loadUserOrders();
        this.bindEvents();
    },
    
    // Get user's current location
    async getUserLocation() {
        // Update UI to show we're trying to get location
        this.updateLocationDisplay('Detecting your location...');
        
        if (!navigator.geolocation) {
            console.warn('Geolocation not supported by this browser');
            this.handleLocationError('Geolocation not supported by your browser');
            return;
        }
        
        // Check if we're running on HTTPS or localhost (required for geolocation)
        const isSecure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1' || location.hostname.includes('localhost');
        
        if (!isSecure) {
            console.warn('Geolocation requires HTTPS or localhost. Current protocol:', location.protocol);
            console.warn('Current hostname:', location.hostname);
            this.handleLocationError('Location requires secure connection (HTTPS)');
            return;
        }
        
        try {
            // Request location with better options
            const options = {
                enableHighAccuracy: false, // Don't require GPS, use network location
                timeout: 15000, // 15 second timeout (increased)
                maximumAge: 600000 // Accept cached location up to 10 minutes old
            };
            
            console.log('Requesting geolocation with options:', options);
            
            const position = await new Promise((resolve, reject) => {
                const timeoutId = setTimeout(() => {
                    reject(new Error('Location request timed out after 15 seconds'));
                }, 15000);
                
                navigator.geolocation.getCurrentPosition(
                    (pos) => {
                        clearTimeout(timeoutId);
                        resolve(pos);
                    },
                    (err) => {
                        clearTimeout(timeoutId);
                        reject(err);
                    },
                    options
                );
            });
            
            this.userLocation = {
                lat: position.coords.latitude,
                lng: position.coords.longitude,
                accuracy: position.coords.accuracy
            };
            
            console.log('Location detected successfully:', this.userLocation);
            
            // Set search location to user location
            this.searchLocation = this.userLocation;
            
            // Reverse geocode to get address
            await this.reverseGeocode(this.userLocation.lat, this.userLocation.lng);
            
            // Load pharmacies based on actual location
            console.log('Loading pharmacies for detected user location:', this.userLocation);
            await this.loadPharmaciesInRadius();
            
            // Update map if visible
            if (this.mapVisible && this.map) {
                this.updateMapLocation(this.userLocation.lat, this.userLocation.lng);
            }
            
        } catch (error) {
            console.error('Location detection error:', error);
            this.handleLocationError(this.getLocationErrorMessage(error));
        }
    },
    
    // Handle location detection errors
    handleLocationError(message) {
        console.error('Location error:', message);
        
        // Use default location (Chandigarh city center)
        this.userLocation = { lat: 30.7333, lng: 76.7794 };
        this.searchLocation = this.userLocation;
        
        // Update UI
        this.updateLocationDisplay(`${message}. Using Chandigarh, India`);
        
        // Show notification
        if (typeof showNotification === 'function') {
            showNotification(`Location detection failed: ${message}`, 'warning');
        }
        
        // Load pharmacies with default location
        console.log('Loading pharmacies for default location after error:', this.userLocation);
        this.loadPharmaciesInRadius();
    },
    
    // Get human-readable error message
    getLocationErrorMessage(error) {
        switch (error.code) {
            case error.PERMISSION_DENIED:
                return 'Location access denied by user';
            case error.POSITION_UNAVAILABLE:
                return 'Location information unavailable';
            case error.TIMEOUT:
                return 'Location request timed out';
            default:
                return `Unknown location error: ${error.message}`;
        }
    },
    
    // Reverse geocode to get readable address
    async reverseGeocode(lat, lng) {
        try {
            // In a real application, you would use a geocoding service
            // For demo, we'll create a mock address based on coordinates
            const mockAddress = `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
            this.updateLocationDisplay(mockAddress);
            
            // You can integrate with Google Maps Geocoding API or other services here
            // Example: 
            // const response = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=YOUR_API_KEY`);
            
        } catch (error) {
            console.warn('Reverse geocoding failed:', error);
            this.updateLocationDisplay(`📍 Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
        }
    },
    
    // Load nearby pharmacies
    async loadNearbyPharmacies() {
        try {
            // Simulate API call
            const pharmacies = [
                {
                    id: 'ph1',
                    name: 'Apollo Pharmacy',
                    rating: 4.5,
                    distance: '0.5 km',
                    deliveryTime: '15-20 mins',
                    address: 'Sector 22, Chandigarh',
                    phone: '+91-9876543210',
                    isOpen: true
                },
                {
                    id: 'ph2',
                    name: 'Guardian Pharmacy',
                    rating: 4.2,
                    distance: '1.2 km',
                    deliveryTime: '20-30 mins',
                    address: 'Sector 17, Chandigarh',
                    phone: '+91-9876543211',
                    isOpen: true
                },
                {
                    id: 'ph3',
                    name: 'MedPlus',
                    rating: 4.3,
                    distance: '0.8 km',
                    deliveryTime: '18-25 mins',
                    address: 'Sector 34, Chandigarh',
                    phone: '+91-9876543212',
                    isOpen: false
                }
            ];
            
            this.nearbyPharmacies = pharmacies;
            this.renderNearbyPharmacies();
        } catch (error) {
            console.error('Error loading pharmacies:', error);
        }
    },
    
    // Render nearby pharmacies
    renderNearbyPharmacies() {
        const container = document.getElementById('nearby-pharmacies-grid');
        if (!container) return;
        
        const html = this.nearbyPharmacies.map(pharmacy => `
            <div class="pharmacy-card">
                <div class="pharmacy-header">
                    <div class="pharmacy-icon">
                        <i class="fas fa-clinic-medical"></i>
                    </div>
                    <div class="pharmacy-info">
                        <h4>${pharmacy.name}</h4>
                        <div class="pharmacy-meta">
                            <div class="pharmacy-rating">
                                <span>⭐</span>
                                <span>${pharmacy.rating}</span>
                                <span style="color: #9ca3af;">(250+ reviews)</span>
                            </div>
                            <div class="pharmacy-category">
                                <span class="category-badge">${pharmacy.category || 'Pharmacy'}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="pharmacy-details">
                    <div class="pharmacy-detail">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>${pharmacy.distance} • ${pharmacy.address}</span>
                    </div>
                    <div class="pharmacy-detail">
                        <i class="fas fa-clock"></i>
                        <span>Delivery: ${pharmacy.deliveryTime}</span>
                    </div>
                    <div class="pharmacy-detail">
                        <i class="fas fa-truck"></i>
                        <span>Charges: ${this.getDeliveryChargeText(pharmacy.distanceKm)}</span>
                    </div>
                    <div class="pharmacy-detail">
                        <i class="fas fa-phone"></i>
                        <span>${pharmacy.phone}</span>
                    </div>
                    <div class="pharmacy-detail">
                        <i class="fas fa-${pharmacy.isOpen ? 'check-circle' : 'times-circle'}"></i>
                        <span style="color: ${pharmacy.isOpen ? '#10b981' : '#ef4444'};">  
                            ${pharmacy.isOpen ? 'Open Now' : 'Closed'}
                        </span>
                    </div>
                    ${pharmacy.services && pharmacy.services.length > 0 ? `
                        <div class="pharmacy-services">
                            <i class="fas fa-concierge-bell"></i>
                            <div class="services-list">
                                ${pharmacy.services.map(service => `<span class="service-tag">${service}</span>`).join('')}
                            </div>
                        </div>
                    ` : ''}
                </div>
                <div class="pharmacy-actions">
                    <button class="btn-outline" onclick="MedicineStore.viewPharmacyMedicines('${pharmacy.id}')">
                        View Medicines
                    </button>
                    <button class="btn-primary-small" onclick="MedicineStore.callPharmacy('${pharmacy.phone}')">
                        <i class="fas fa-phone"></i> Call
                    </button>
                </div>
            </div>
        `).join('');
        
        container.innerHTML = html;
    },
    
    // Load popular medicines
    async loadPopularMedicines() {
        try {
            const medicines = [
                {
                    id: 'med1',
                    name: 'Paracetamol 500mg',
                    brand: 'Crocin',
                    type: 'OTC',
                    category: 'pain-relief',
                    currentPrice: 25,
                    originalPrice: 30,
                    inStock: true,
                    requiresPrescription: false,
                    dosage: '500mg',
                    form: 'Tablet',
                    packSize: '10 tablets',
                    imageUrl: 'images/medicines/IMG-20250927-WA0001.jpg'
                },
                {
                    id: 'med2',
                    name: 'Vitamin D3',
                    brand: 'Calcirol',
                    type: 'Supplement',
                    category: 'vitamins',
                    currentPrice: 180,
                    originalPrice: 200,
                    inStock: true,
                    requiresPrescription: false,
                    dosage: '60000 IU',
                    form: 'Capsule',
                    packSize: '4 capsules',
                    imageUrl: 'images/medicines/IMG-20250927-WA0001.jpg'
                },
                {
                    id: 'med3',
                    name: 'Metformin 500mg',
                    brand: 'Glycomet',
                    type: 'Prescription',
                    category: 'diabetes',
                    currentPrice: 45,
                    originalPrice: 50,
                    inStock: true,
                    requiresPrescription: true,
                    dosage: '500mg',
                    form: 'Tablet',
                    packSize: '20 tablets',
                    imageUrl: 'images/medicines/IMG-20250927-WA0002.jpg'
                },
                {
                    id: 'med4',
                    name: 'Calcium + Magnesium',
                    brand: 'Shelcal',
                    type: 'Supplement',
                    category: 'vitamins',
                    currentPrice: 120,
                    originalPrice: 140,
                    inStock: true,
                    requiresPrescription: false,
                    dosage: '500mg + 250mg',
                    form: 'Tablet',
                    packSize: '15 tablets',
                    imageUrl: 'images/medicines/IMG-20250927-WA0002.jpg'
                },
                {
                    id: 'med5',
                    name: 'Ibuprofen 400mg',
                    brand: 'Brufen',
                    type: 'OTC',
                    category: 'pain-relief',
                    currentPrice: 35,
                    originalPrice: 40,
                    inStock: true,
                    requiresPrescription: false,
                    dosage: '400mg',
                    form: 'Tablet',
                    packSize: '20 tablets',
                    imageUrl: 'images/medicines/IMG-20250927-WA0003.jpg'
                },
                {
                    id: 'med6',
                    name: 'Amlodipine 5mg',
                    brand: 'Amlong',
                    type: 'Prescription',
                    category: 'cardiac',
                    currentPrice: 55,
                    originalPrice: 65,
                    inStock: true,
                    requiresPrescription: true,
                    dosage: '5mg',
                    form: 'Tablet',
                    packSize: '10 tablets',
                    imageUrl: 'images/medicines/IMG-20250927-WA0003.jpg'
                },
                {
                    id: 'med7',
                    name: 'Amoxicillin 500mg',
                    brand: 'Novamox',
                    type: 'Prescription',
                    category: 'antibiotics',
                    currentPrice: 85,
                    originalPrice: 95,
                    inStock: true,
                    requiresPrescription: true,
                    dosage: '500mg',
                    form: 'Capsule',
                    packSize: '10 capsules',
                    imageUrl: 'images/medicines/IMG-20250927-WA0004.jpg'
                },
                {
                    id: 'med8',
                    name: 'Cetirizine 10mg',
                    brand: 'Zyrtec',
                    type: 'OTC',
                    category: 'wellness',
                    currentPrice: 15,
                    originalPrice: 20,
                    inStock: true,
                    requiresPrescription: false,
                    dosage: '10mg',
                    form: 'Tablet',
                    packSize: '10 tablets',
                    imageUrl: 'images/medicines/IMG-20250927-WA0004.jpg'
                },
                {
                    id: 'med9',
                    name: 'Omeprazole 20mg',
                    brand: 'Omez',
                    type: 'OTC',
                    category: 'wellness',
                    currentPrice: 40,
                    originalPrice: 50,
                    inStock: true,
                    requiresPrescription: false,
                    dosage: '20mg',
                    form: 'Capsule',
                    packSize: '15 capsules',
                    imageUrl: 'images/medicines/IMG-20250927-WA0005.jpg'
                },
                {
                    id: 'med10',
                    name: 'Aspirin 75mg',
                    brand: 'Ecosprin',
                    type: 'OTC',
                    category: 'cardiac',
                    currentPrice: 12,
                    originalPrice: 15,
                    inStock: true,
                    requiresPrescription: false,
                    dosage: '75mg',
                    form: 'Tablet',
                    packSize: '14 tablets',
                    imageUrl: 'images/medicines/IMG-20250927-WA0005.jpg'
                },
                {
                    id: 'med11',
                    name: 'Vitamin C 500mg',
                    brand: 'Limcee',
                    type: 'Supplement',
                    category: 'vitamins',
                    currentPrice: 28,
                    originalPrice: 35,
                    inStock: true,
                    requiresPrescription: false,
                    dosage: '500mg',
                    form: 'Tablet',
                    packSize: '15 tablets',
                    imageUrl: 'images/medicines/IMG-20250927-WA0006.jpg'
                },
                {
                    id: 'med12',
                    name: 'Glimepiride 1mg',
                    brand: 'Amaryl',
                    type: 'Prescription',
                    category: 'diabetes',
                    currentPrice: 95,
                    originalPrice: 110,
                    inStock: true,
                    requiresPrescription: true,
                    dosage: '1mg',
                    form: 'Tablet',
                    packSize: '15 tablets',
                    imageUrl: 'images/medicines/IMG-20250927-WA0006.jpg'
                },
                {
                    id: 'med13',
                    name: 'Azithromycin 250mg',
                    brand: 'Zithromax',
                    type: 'Prescription',
                    category: 'antibiotics',
                    currentPrice: 125,
                    originalPrice: 145,
                    inStock: false,
                    requiresPrescription: true,
                    dosage: '250mg',
                    form: 'Tablet',
                    packSize: '6 tablets',
                    imageUrl: 'images/medicines/IMG-20250927-WA0007.jpg'
                },
                {
                    id: 'med14',
                    name: 'Multivitamin',
                    brand: 'Revital',
                    type: 'Supplement',
                    category: 'vitamins',
                    currentPrice: 350,
                    originalPrice: 400,
                    inStock: true,
                    requiresPrescription: false,
                    dosage: 'Multi',
                    form: 'Capsule',
                    packSize: '30 capsules',
                    imageUrl: 'images/medicines/IMG-20250927-WA0007.jpg'
                },
                {
                    id: 'med15',
                    name: 'Losartan 50mg',
                    brand: 'Cozaar',
                    type: 'Prescription',
                    category: 'cardiac',
                    currentPrice: 75,
                    originalPrice: 85,
                    inStock: true,
                    requiresPrescription: true,
                    dosage: '50mg',
                    form: 'Tablet',
                    packSize: '14 tablets',
                    imageUrl: 'images/medicines/IMG-20250927-WA0008.jpg'
                },
                {
                    id: 'med16',
                    name: 'Dolo 650mg',
                    brand: 'Dolo',
                    type: 'OTC',
                    category: 'pain-relief',
                    currentPrice: 30,
                    originalPrice: 35,
                    inStock: true,
                    requiresPrescription: false,
                    dosage: '650mg',
                    form: 'Tablet',
                    packSize: '15 tablets',
                    imageUrl: 'images/medicines/IMG-20250927-WA0008.jpg'
                },
                {
                    id: 'med17',
                    name: 'Probiotics',
                    brand: 'Bifilac',
                    type: 'Supplement',
                    category: 'wellness',
                    currentPrice: 145,
                    originalPrice: 170,
                    inStock: true,
                    requiresPrescription: false,
                    dosage: '1 Billion CFU',
                    form: 'Capsule',
                    packSize: '20 capsules',
                    imageUrl: 'images/medicines/IMG-20250927-WA0009.jpg'
                },
                {
                    id: 'med18',
                    name: 'Ciprofloxacin 500mg',
                    brand: 'Cifran',
                    type: 'Prescription',
                    category: 'antibiotics',
                    currentPrice: 65,
                    originalPrice: 75,
                    inStock: true,
                    requiresPrescription: true,
                    dosage: '500mg',
                    form: 'Tablet',
                    packSize: '10 tablets',
                    imageUrl: 'images/medicines/IMG-20250927-WA0009.jpg'
                },
                {
                    id: 'med19',
                    name: 'Iron + Folic Acid',
                    brand: 'IFA',
                    type: 'Supplement',
                    category: 'vitamins',
                    currentPrice: 42,
                    originalPrice: 50,
                    inStock: true,
                    requiresPrescription: false,
                    dosage: '60mg + 400mcg',
                    form: 'Tablet',
                    packSize: '30 tablets',
                    imageUrl: 'images/medicines/IMG-20250927-WA0010.jpg'
                },
                {
                    id: 'med20',
                    name: 'Pantoprazole 40mg',
                    brand: 'Pan',
                    type: 'OTC',
                    category: 'wellness',
                    currentPrice: 55,
                    originalPrice: 65,
                    inStock: true,
                    requiresPrescription: false,
                    dosage: '40mg',
                    form: 'Tablet',
                    packSize: '15 tablets',
                    imageUrl: 'images/medicines/IMG-20250927-WA0010.jpg'
                }
            ];
            
            this.medicines = medicines;
            this.renderPopularMedicines();
        } catch (error) {
            console.error('Error loading medicines:', error);
        }
    },
    
    // Render popular medicines
    renderPopularMedicines() {
        const container = document.getElementById('popular-medicines-grid');
        if (!container) return;
        
        const html = this.medicines.map(medicine => `
            <div class="medicine-card">
                ${medicine.requiresPrescription ? '<div class="prescription-required">Rx Required</div>' : ''}
                <div class="medicine-image">
                    ${medicine.imageUrl ? 
                        `<img src="${medicine.imageUrl}" alt="${medicine.name}" class="medicine-photo">` : 
                        `<div class="medicine-placeholder">
                            <i class="fas fa-pills"></i>
                            <span>Photo</span>
                        </div>`
                    }
                </div>
                <div class="medicine-header">
                    <div class="medicine-info">
                        <h4>${medicine.name}</h4>
                        <div class="medicine-brand">${medicine.brand}</div>
                        <div class="medicine-type">${medicine.type}</div>
                    </div>
                    <div class="medicine-price">
                        <div class="current-price">₹${medicine.currentPrice}</div>
                        ${medicine.originalPrice > medicine.currentPrice ? 
                            `<span class="original-price">₹${medicine.originalPrice}</span>` : ''}
                    </div>
                </div>
                <div class="medicine-details">
                    <div class="medicine-detail">
                        <span class="label">Dosage:</span>
                        <span class="value">${medicine.dosage}</span>
                    </div>
                    <div class="medicine-detail">
                        <span class="label">Form:</span>
                        <span class="value">${medicine.form}</span>
                    </div>
                    <div class="medicine-detail">
                        <span class="label">Pack Size:</span>
                        <span class="value">${medicine.packSize}</span>
                    </div>
                    <div class="medicine-detail">
                        <span class="label">Stock:</span>
                        <span class="value" style="color: ${medicine.inStock ? '#10b981' : '#ef4444'};">  
                            ${medicine.inStock ? 'In Stock' : 'Out of Stock'}
                        </span>
                    </div>
                </div>
                <button class="add-to-cart-btn" 
                        ${!medicine.inStock ? 'disabled' : ''} 
                        onclick="MedicineStore.addToCart('${medicine.id}')">
                    <i class="fas fa-shopping-cart"></i> 
                    ${medicine.inStock ? 'Add to Cart' : 'Out of Stock'}
                </button>
            </div>
        `).join('');
        
        container.innerHTML = html;
    },
    
    // Load prescription medicines
    loadPrescriptionMedicines() {
        // This would typically come from the prescriptions API
        const prescriptionMedicines = [];
        const container = document.getElementById('prescription-medicines-list');
        if (!container) return;
        
        if (prescriptionMedicines.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-prescription-bottle"></i>
                    <h4>No Active Prescriptions</h4>
                    <p>Visit a doctor to get prescriptions that you can order directly from here.</p>
                </div>
            `;
        }
    },
    
    // Load user orders
    loadUserOrders() {
        const orders = [
            {
                id: 'ORD001',
                date: '2024-01-15',
                status: 'shipped',
                pharmacy: 'Apollo Pharmacy',
                items: [
                    { name: 'Paracetamol 500mg', quantity: 2, price: 50 },
                    { name: 'Vitamin D3', quantity: 1, price: 180 }
                ],
                total: 230,
                deliveryTime: '15-20 mins'
            },
            {
                id: 'ORD002',
                date: '2024-01-12',
                status: 'delivered',
                pharmacy: 'Guardian Pharmacy',
                items: [
                    { name: 'Calcium Tablets', quantity: 1, price: 120 }
                ],
                total: 120,
                deliveryTime: '30 mins'
            }
        ];
        
        this.orders = orders;
        this.renderActiveOrders();
    },
    
    // Render active orders
    renderActiveOrders() {
        const container = document.getElementById('active-orders-grid');
        if (!container) return;
        
        const activeOrders = this.orders.filter(order => order.status !== 'delivered').slice(0, 2);
        
        if (activeOrders.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-box-open"></i>
                    <h4>No Active Orders</h4>
                    <p>Your recent orders will appear here once you place them.</p>
                </div>
            `;
            return;
        }
        
        const html = activeOrders.map(order => `
            <div class="order-card">
                <div class="order-header">
                    <div>
                        <div class="order-id">#${order.id}</div>
                        <div class="order-date">${new Date(order.date).toLocaleDateString()}</div>
                    </div>
                    <div class="order-status status-${order.status}">${order.status}</div>
                </div>
                <div class="order-items">
                    ${order.items.map(item => `
                        <div class="order-item">
                            <span>${item.name} x${item.quantity}</span>
                            <span>₹${item.price}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="order-total">
                    <span>Total</span>
                    <span>₹${order.total}</span>
                </div>
                <div style="margin-top: 12px; font-size: 0.9rem; color: #6b7280;">
                    <i class="fas fa-store"></i> ${order.pharmacy}
                </div>
                <button class="track-order-btn" onclick="MedicineStore.trackOrder('${order.id}')">
                    <i class="fas fa-truck"></i> Track Order
                </button>
            </div>
        `).join('');
        
        container.innerHTML = html;
    },
    
    // Search medicines
    searchMedicines() {
        const searchInput = document.getElementById('medicine-search-input');
        if (!searchInput) return;
        
        const query = searchInput.value.toLowerCase();
        if (query.length < 2) return;
        
        // Simulate search API call
        const filteredMedicines = this.medicines.filter(medicine => 
            medicine.name.toLowerCase().includes(query) ||
            medicine.brand.toLowerCase().includes(query)
        );
        
        this.renderSearchResults(filteredMedicines);
    },
    
    // Filter by category
    filterByCategory(category) {
        let filteredMedicines = [];
        
        if (category === 'all') {
            filteredMedicines = this.medicines;
        } else {
            filteredMedicines = this.medicines.filter(m => m.category === category);
        }
        
        this.renderSearchResults(filteredMedicines);
    },
    
    // Render search results
    renderSearchResults(medicines) {
        const container = document.getElementById('popular-medicines-grid');
        if (!container) return;
        
        if (medicines.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <h4>No medicines found</h4>
                    <p>Try searching with different keywords or browse categories.</p>
                </div>
            `;
            return;
        }
        
        // Use the same rendering logic as popular medicines
        const html = medicines.map(medicine => `
            <div class="medicine-card">
                ${medicine.requiresPrescription ? '<div class="prescription-required">Rx Required</div>' : ''}
                <div class="medicine-image">
                    ${medicine.imageUrl ? 
                        `<img src="${medicine.imageUrl}" alt="${medicine.name}" class="medicine-photo">` : 
                        `<div class="medicine-placeholder">
                            <i class="fas fa-pills"></i>
                            <span>Photo</span>
                        </div>`
                    }
                </div>
                <div class="medicine-header">
                    <div class="medicine-info">
                        <h4>${medicine.name}</h4>
                        <div class="medicine-brand">${medicine.brand}</div>
                        <div class="medicine-type">${medicine.type}</div>
                    </div>
                    <div class="medicine-price">
                        <div class="current-price">₹${medicine.currentPrice}</div>
                        ${medicine.originalPrice > medicine.currentPrice ? 
                            `<span class="original-price">₹${medicine.originalPrice}</span>` : ''}
                    </div>
                </div>
                <div class="medicine-details">
                    <div class="medicine-detail">
                        <span class="label">Dosage:</span>
                        <span class="value">${medicine.dosage}</span>
                    </div>
                    <div class="medicine-detail">
                        <span class="label">Form:</span>
                        <span class="value">${medicine.form}</span>
                    </div>
                    <div class="medicine-detail">
                        <span class="label">Pack Size:</span>
                        <span class="value">${medicine.packSize}</span>
                    </div>
                    <div class="medicine-detail">
                        <span class="label">Stock:</span>
                        <span class="value" style="color: ${medicine.inStock ? '#10b981' : '#ef4444'};">  
                            ${medicine.inStock ? 'In Stock' : 'Out of Stock'}
                        </span>
                    </div>
                </div>
                <button class="add-to-cart-btn" 
                        ${!medicine.inStock ? 'disabled' : ''} 
                        onclick="MedicineStore.addToCart('${medicine.id}')">
                    <i class="fas fa-shopping-cart"></i> 
                    ${medicine.inStock ? 'Add to Cart' : 'Out of Stock'}
                </button>
            </div>
        `).join('');
        
        container.innerHTML = html;
    },
    
    // Add to cart
    addToCart(medicineId) {
        const medicine = this.medicines.find(m => m.id === medicineId);
        if (!medicine || !medicine.inStock) return;
        
        const existingItem = this.cart.find(item => item.medicineId === medicineId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({
                medicineId: medicineId,
                name: medicine.name,
                brand: medicine.brand,
                price: medicine.currentPrice,
                quantity: 1,
                requiresPrescription: medicine.requiresPrescription
            });
        }
        
        this.showCartNotification(`${medicine.name} added to cart!`);
        this.updateCartDisplay();
    },
    
    // Show cart notification
    showCartNotification(message) {
        showNotification(message, 'success');
    },
    
    // Update cart display
    updateCartDisplay() {
        this.renderCartItems();
        this.updateCartCount();
        this.updateCartSummary();
    },
    
    // Render cart items
    renderCartItems() {
        const container = document.getElementById('cart-items');
        if (!container) return;
        
        if (this.cart.length === 0) {
            container.innerHTML = `
                <div class="cart-empty">
                    <i class="fas fa-shopping-cart"></i>
                    <h4>Your cart is empty</h4>
                    <p>Add some medicines to get started!</p>
                </div>
            `;
            document.getElementById('cart-summary').style.display = 'none';
            return;
        }
        
        const html = this.cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-image">
                    <i class="fas fa-pills"></i>
                </div>
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-brand">${item.brand}</div>
                    <div class="cart-item-price">₹${item.price}</div>
                </div>
                <div class="cart-item-actions">
                    <div class="quantity-controls">
                        <button class="quantity-btn" onclick="MedicineStore.updateQuantity('${item.medicineId}', -1)">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="quantity-display">${item.quantity}</span>
                        <button class="quantity-btn" onclick="MedicineStore.updateQuantity('${item.medicineId}', 1)">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <button class="remove-item-btn" onclick="MedicineStore.removeFromCart('${item.medicineId}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
        
        container.innerHTML = html;
        document.getElementById('cart-summary').style.display = 'block';
    },
    
    // Update cart count
    updateCartCount() {
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        const countElements = document.querySelectorAll('#cart-count');
        const floatBtn = document.getElementById('cart-float-btn');
        
        countElements.forEach(el => {
            el.textContent = totalItems;
        });
        
        if (totalItems > 0) {
            floatBtn.style.display = 'flex';
        } else {
            floatBtn.style.display = 'none';
        }
    },
    
    // Update cart summary
    updateCartSummary() {
        const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        // Calculate delivery charges based on selected pharmacy or search radius and order total
        let deliveryCharges = 0;
        
        // Use the nearest pharmacy distance or search radius for calculation
        const distanceForDelivery = this.nearbyPharmacies.length > 0 ? 
            parseFloat(this.nearbyPharmacies[0].distanceKm) || this.searchRadius :
            this.searchRadius;
        
        deliveryCharges = this.calculateDeliveryCharge(distanceForDelivery, subtotal);
        
        const total = subtotal + deliveryCharges;
        
        const subtotalEl = document.getElementById('cart-subtotal');
        const deliveryEl = document.getElementById('cart-delivery');
        const totalEl = document.getElementById('cart-total');
        
        if (subtotalEl) subtotalEl.textContent = `₹${subtotal}`;
        if (deliveryEl) {
            if (deliveryCharges > 0) {
                deliveryEl.textContent = `₹${deliveryCharges}`;
                deliveryEl.parentElement.style.display = 'flex';
                
                // Show free delivery info if order is close to ₹200 within 5km
                if (distanceForDelivery <= 5 && subtotal < 200 && subtotal > 150) {
                    const remaining = 200 - subtotal;
                    if (typeof showNotification === 'function' && !this.lastFreeDeliveryNotification || 
                        this.lastFreeDeliveryNotification !== subtotal) {
                        showNotification(`Add ₹${remaining} more for FREE delivery!`, 'info');
                        this.lastFreeDeliveryNotification = subtotal;
                    }
                }
            } else {
                if (distanceForDelivery <= 5 && subtotal >= 200) {
                    deliveryEl.textContent = 'FREE (Order ₹200+)';
                } else {
                    deliveryEl.textContent = 'FREE';
                }
                deliveryEl.parentElement.style.display = 'flex';
            }
        }
        if (totalEl) totalEl.textContent = `₹${total}`;
        
        // Update checkout total if modal is open
        const checkoutTotalEl = document.getElementById('checkout-total');
        if (checkoutTotalEl) {
            checkoutTotalEl.textContent = `₹${total}`;
        }
    },
    
    // Update quantity
    updateQuantity(medicineId, change) {
        const item = this.cart.find(item => item.medicineId === medicineId);
        if (!item) return;
        
        item.quantity += change;
        
        if (item.quantity <= 0) {
            this.removeFromCart(medicineId);
        } else {
            this.updateCartDisplay();
        }
    },
    
    // Remove from cart
    removeFromCart(medicineId) {
        this.cart = this.cart.filter(item => item.medicineId !== medicineId);
        this.updateCartDisplay();
        this.showCartNotification('Item removed from cart');
    },
    
    // Clear cart
    clearCart() {
        if (confirm('Are you sure you want to clear your cart?')) {
            this.cart = [];
            this.updateCartDisplay();
            this.showCartNotification('Cart cleared');
        }
    },
    
    // View pharmacy medicines
    viewPharmacyMedicines(pharmacyId) {
        const pharmacy = this.nearbyPharmacies.find(p => p.id === pharmacyId);
        if (!pharmacy) return;
        
        showNotification(`Opening ${pharmacy.name} medicine catalog...`, 'info');
    },
    
    // Call pharmacy
    callPharmacy(phoneNumber) {
        if (confirm(`Call ${phoneNumber}?`)) {
            window.open(`tel:${phoneNumber}`);
        }
    },
    
    // Track order
    trackOrder(orderId) {
        showNotification(`Tracking order ${orderId}...`, 'info');
    },
    
    // View all orders
    viewAllOrders() {
        showNotification('Opening full order history...', 'info');
    },
    
    // Bind events
    bindEvents() {
        // Search input
        const searchInput = document.getElementById('medicine-search-input');
        if (searchInput) {
            searchInput.addEventListener('keyup', (e) => {
                if (e.key === 'Enter') {
                    this.searchMedicines();
                }
            });
        }
        
        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Update active state
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                
                // Filter medicines
                const filter = e.target.getAttribute('data-filter');
                if (filter === 'all') {
                    this.renderPopularMedicines();
                } else {
                    this.filterByType(filter);
                }
            });
        });
    },
    
    // Filter by type
    filterByType(type) {
        let filteredMedicines = [];
        
        switch (type) {
            case 'prescription':
                filteredMedicines = this.medicines.filter(m => m.requiresPrescription);
                break;
            case 'otc':
                filteredMedicines = this.medicines.filter(m => !m.requiresPrescription && m.type === 'OTC');
                break;
            case 'wellness':
                filteredMedicines = this.medicines.filter(m => m.type === 'Supplement');
                break;
            default:
                filteredMedicines = this.medicines;
        }
        
        this.renderSearchResults(filteredMedicines);
    },
    
    // Location search functionality
    async searchLocation() {
        const locationInput = document.getElementById('location-search-input');
        if (!locationInput) {
            console.error('Location input not found');
            return;
        }
        
        const query = locationInput.value.trim();
        if (query.length < 2) {
            showNotification('Please enter at least 2 characters for location search', 'warning');
            return;
        }
        
        try {
            showNotification('Searching location...', 'info');
            
            // Predefined locations for major cities
            const predefinedLocations = {
                'chandigarh': { lat: 30.7333, lng: 76.7794 },
                'amritsar': { lat: 31.6340, lng: 74.8723 },
                'ludhiana': { lat: 30.9010, lng: 75.8573 },
                'mohali': { lat: 30.7046, lng: 76.7179 },
                'panchkula': { lat: 30.6942, lng: 76.8606 },
                'jalandhar': { lat: 31.3260, lng: 75.5762 },
                'bathinda': { lat: 30.2110, lng: 74.9455 }
            };
            
            const queryLower = query.toLowerCase();
            let searchLocationResult = null;
            
            // Check if query matches predefined locations
            for (const [city, coords] of Object.entries(predefinedLocations)) {
                if (queryLower.includes(city) || city.includes(queryLower)) {
                    searchLocationResult = {
                        lat: coords.lat,
                        lng: coords.lng,
                        address: city.charAt(0).toUpperCase() + city.slice(1) + ', Punjab'
                    };
                    break;
                }
            }
            
            // If no predefined location found, use default with slight variation
            if (!searchLocationResult) {
                searchLocationResult = {
                    lat: 30.7333 + (Math.random() - 0.5) * 0.05, // Smaller random variation
                    lng: 76.7794 + (Math.random() - 0.5) * 0.05,
                    address: query + ', Punjab'
                };
            }
            
            // Update search location
            this.searchLocation = searchLocationResult;
            
            console.log('Location search result:', this.searchLocation);
            
            // Update UI
            this.updateLocationDisplay(searchLocationResult.address);
            
            // Load pharmacies for the new location
            await this.loadPharmaciesInRadius();
            
            // Update map if visible
            if (this.mapVisible && this.map) {
                this.updateMapLocation(searchLocationResult.lat, searchLocationResult.lng);
            }
            
            showNotification(`Location found: ${searchLocationResult.address}`, 'success');
            
        } catch (error) {
            console.error('Error searching location:', error);
            showNotification('Error searching location. Please try again.', 'error');
        }
    },
    
    // Use current location (triggered by button click)
    async useCurrentLocation() {
        try {
            showNotification('Getting your current location...', 'info');
            
            // Clear any existing search location to force fresh detection
            this.searchLocation = null;
            
            // Clear location input field to show we're using current location
            const locationInput = document.getElementById('location-search-input');
            if (locationInput) {
                locationInput.value = '';
                locationInput.placeholder = 'Detecting your current location...';
            }
            
            // Get fresh location
            await this.getUserLocation();
            
            // Set search location to user location
            this.searchLocation = this.userLocation;
            
            // Ensure pharmacies are loaded for the new location
            if (this.userLocation) {
                console.log('Triggering pharmacy search for detected location:', this.userLocation);
                await this.loadPharmaciesInRadius();
                
                // Update map if visible
                if (this.mapVisible && this.map) {
                    this.updateMapLocation(this.userLocation.lat, this.userLocation.lng);
                }
                
                // Reset location input placeholder
                const locationInput = document.getElementById('location-search-input');
                if (locationInput) {
                    locationInput.placeholder = 'Enter your address or location...';
                }
                
                showNotification('Location detected successfully!', 'success');
            } else {
                throw new Error('Location detection failed');
            }
            
        } catch (error) {
            console.error('Error using current location:', error);
            
            // Reset location input placeholder on error
            const locationInput = document.getElementById('location-search-input');
            if (locationInput) {
                locationInput.placeholder = 'Enter your address or location...';
            }
            
            showNotification('Failed to get current location', 'error');
        }
    },
    
    // Update search radius
    updateSearchRadius(radius) {
        this.searchRadius = parseInt(radius);
        this.updateDeliveryCharges();
        this.loadPharmaciesInRadius();
        
        // Update map if visible
        if (this.mapVisible && this.map) {
            const currentLocation = this.searchLocation || this.userLocation;
            if (currentLocation) {
                this.updateMapLocation(currentLocation.lat, currentLocation.lng);
            }
        }
    },
    
    // Calculate delivery charges based on distance
    calculateDeliveryCharge(distanceKm, orderTotal = 0) {
        // Free delivery for orders ₹200+ within 5km
        if (distanceKm <= 5 && orderTotal >= 200) {
            return 0;
        }
        // Otherwise, ₹4 per km from 0km
        return Math.ceil(distanceKm * 4);
    },
    
    // Update delivery charges
    updateDeliveryCharges() {
        this.deliveryCharges = this.calculateDeliveryCharge(this.searchRadius);
        this.updateCartSummary();
    },
    
    // Calculate distance between two coordinates (Haversine formula)
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Radius of the Earth in kilometers
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const distance = R * c; // Distance in kilometers
        return distance;
    },
    
    // Load pharmacies within specified radius
    async loadPharmaciesInRadius() {
        const baseLocation = this.searchLocation || this.userLocation;
        if (!baseLocation || !baseLocation.lat || !baseLocation.lng) {
            console.warn('No valid location available for pharmacy search');
            // Use default location if no location available
            const defaultLocation = { lat: 30.7333, lng: 76.7794 }; // Chandigarh
            this.searchLocation = defaultLocation;
            this.updateLocationDisplay('Default: Chandigarh, Punjab');
        }
        
        // Get the correct base location after any defaults are applied
        const finalLocation = this.searchLocation || this.userLocation;
        
        try {
            // Extended pharmacy list with real local coordinates
            const allPharmacies = [
                {
                    id: 'ph1', name: 'Apollo Pharmacy', rating: 4.5,
                    address: 'SCO 2475-76, Sector 22C, Chandigarh', phone: '+91-172-5088800',
                    isOpen: true, lat: 30.7267, lng: 76.7790,
                    category: 'Chain Pharmacy', services: ['Home Delivery', '24/7 Support']
                },
                {
                    id: 'ph2', name: 'LifeCare Pharmacy', rating: 4.2,
                    address: 'SCO 147-148, Sector 34A, Chandigarh', phone: '+91-172-2661234',
                    isOpen: true, lat: 30.7156, lng: 76.7694,
                    category: 'Local Pharmacy', services: ['Quick Delivery', 'Medicine Consultation']
                },
                {
                    id: 'ph3', name: 'Guardian Pharmacy', rating: 4.3,
                    address: 'Shop No. 12, Sector 17B, Chandigarh', phone: '+91-172-2703456',
                    isOpen: false, lat: 30.7391, lng: 76.7849,
                    category: 'Chain Pharmacy', services: ['Online Ordering', 'Health Checkups']
                },
                {
                    id: 'ph4', name: 'MedPlus Pharmacy', rating: 4.1,
                    address: 'SCO 45-46, Sector 15D, Chandigarh', phone: '+91-172-2540789',
                    isOpen: true, lat: 30.7420, lng: 76.7610,
                    category: 'Chain Pharmacy', services: ['Digital Prescriptions', 'Home Delivery']
                },
                {
                    id: 'ph5', name: 'Wellness Forever', rating: 4.4,
                    address: 'SCO 234, Sector 8C, Chandigarh', phone: '+91-172-4567890',
                    isOpen: true, lat: 30.7523, lng: 76.8011,
                    category: 'Health Store', services: ['Wellness Products', 'Nutrition Supplements']
                },
                {
                    id: 'ph6', name: 'Fortis Pharmacy', rating: 4.6,
                    address: 'Phase 7, Industrial Area, Mohali', phone: '+91-172-3456789',
                    isOpen: true, lat: 30.7046, lng: 76.6974,
                    category: 'Hospital Pharmacy', services: ['Prescription Medicines', 'Surgical Items']
                },
                {
                    id: 'ph7', name: 'Remedy Pharmacy', rating: 4.3,
                    address: 'Sector 5, Panchkula', phone: '+91-172-2567890',
                    isOpen: true, lat: 30.6942, lng: 76.8606,
                    category: 'Local Pharmacy', services: ['Generic Medicines', 'Ayurvedic Products']
                },
                {
                    id: 'ph8', name: 'Health Mart', rating: 4.2,
                    address: 'SCO 89-90, Sector 50, Chandigarh', phone: '+91-172-6789012',
                    isOpen: true, lat: 30.7100, lng: 76.8100,
                    category: 'Modern Pharmacy', services: ['Digital Health Records', 'Telemedicine Support']
                },
                {
                    id: 'ph9', name: 'Care Pharmacy', rating: 4.0,
                    address: 'Booth No. 45, Sector 46, Chandigarh', phone: '+91-172-7890123',
                    isOpen: true, lat: 30.7223, lng: 76.7345,
                    category: 'Neighborhood Pharmacy', services: ['Emergency Medicines', 'Senior Discounts']
                },
                {
                    id: 'ph10', name: 'Express Pharmacy', rating: 4.4,
                    address: 'SCO 156, Sector 37, Chandigarh', phone: '+91-172-8901234',
                    isOpen: false, lat: 30.7389, lng: 76.7234,
                    category: 'Quick Service', services: ['Express Delivery', 'Medicine Reminders']
                },
                {
                    id: 'ph11', name: 'Prime Pharmacy', rating: 4.1,
                    address: 'Phase 3B2, Mohali', phone: '+91-172-9012345',
                    isOpen: true, lat: 30.6734, lng: 76.7156,
                    category: 'Community Pharmacy', services: ['Health Screening', 'Vaccination Services']
                },
                {
                    id: 'ph12', name: 'Unity Pharmacy', rating: 4.3,
                    address: 'Sector 12A, Panchkula', phone: '+91-172-0123456',
                    isOpen: true, lat: 30.6856, lng: 76.8523,
                    category: 'Family Pharmacy', services: ['Child Care Products', 'Elderly Care']
                },
                // Amritsar Pharmacies
                {
                    id: 'ph13', name: 'Apollo Pharmacy Amritsar', rating: 4.4,
                    address: 'Lawrence Road, Near Golden Temple, Amritsar', phone: '+91-183-2234567',
                    isOpen: true, lat: 31.6340, lng: 74.8723,
                    category: 'Chain Pharmacy', services: ['24/7 Service', 'Home Delivery', 'Digital Prescriptions']
                },
                {
                    id: 'ph14', name: 'LifeCare Medical Store', rating: 4.2,
                    address: 'Hall Bazaar, Amritsar', phone: '+91-183-2456789',
                    isOpen: true, lat: 31.6307, lng: 74.8567,
                    category: 'Local Pharmacy', services: ['Quick Service', 'Medicine Consultation', 'Senior Discounts']
                },
                {
                    id: 'ph15', name: 'Guardian Pharmacy Amritsar', rating: 4.5,
                    address: 'Mall Road, Near District Courts, Amritsar', phone: '+91-183-2567890',
                    isOpen: true, lat: 31.6267, lng: 74.8620,
                    category: 'Chain Pharmacy', services: ['Online Ordering', 'Health Checkups', 'Vaccination Services']
                },
                {
                    id: 'ph16', name: 'Remedy Plus Pharmacy', rating: 4.1,
                    address: 'Katra Jaimal Singh, Amritsar', phone: '+91-183-2678901',
                    isOpen: true, lat: 31.6380, lng: 74.8650,
                    category: 'Modern Pharmacy', services: ['Digital Health Records', 'Telemedicine Support']
                },
                {
                    id: 'ph17', name: 'MedPlus Amritsar', rating: 4.3,
                    address: 'Ranjit Avenue, Amritsar', phone: '+91-183-2789012',
                    isOpen: false, lat: 31.6420, lng: 74.8789,
                    category: 'Chain Pharmacy', services: ['Express Delivery', 'Medicine Reminders']
                },
                {
                    id: 'ph18', name: 'Golden City Pharmacy', rating: 4.0,
                    address: 'GT Road, Near Bus Stand, Amritsar', phone: '+91-183-2890123',
                    isOpen: true, lat: 31.6280, lng: 74.8456,
                    category: 'Highway Pharmacy', services: ['24/7 Emergency', 'Travel Medicine Kit']
                },
                {
                    id: 'ph19', name: 'Wellness Forever Amritsar', rating: 4.6,
                    address: 'Alpha One Mall, Amritsar', phone: '+91-183-2901234',
                    isOpen: true, lat: 31.6456, lng: 74.8890,
                    category: 'Health Store', services: ['Wellness Products', 'Nutrition Supplements', 'Beauty Care']
                },
                {
                    id: 'ph20', name: 'Care Point Pharmacy', rating: 4.2,
                    address: 'Majitha Road, Amritsar', phone: '+91-183-3012345',
                    isOpen: true, lat: 31.6123, lng: 74.8345,
                    category: 'Community Pharmacy', services: ['Family Healthcare', 'Diabetes Care', 'Blood Pressure Check']
                },
                {
                    id: 'ph21', name: 'Fortis Pharmacy Amritsar', rating: 4.7,
                    address: 'Near Fortis Escorts Hospital, Majitha-Verka Bypass, Amritsar', phone: '+91-183-3123456',
                    isOpen: true, lat: 31.6234, lng: 74.8234,
                    category: 'Hospital Pharmacy', services: ['Prescription Medicines', 'Surgical Items', 'Medical Equipment']
                },
                {
                    id: 'ph22', name: 'Shree Ram Medical Store', rating: 4.1,
                    address: 'Putlighar, Amritsar', phone: '+91-183-3234567',
                    isOpen: true, lat: 31.6345, lng: 74.8567,
                    category: 'Traditional Pharmacy', services: ['Ayurvedic Medicines', 'Homeopathic Products', 'Generic Medicines']
                },
                // Extended Distance Pharmacies (15-35km from main cities)
                {
                    id: 'ph23', name: 'Village Health Pharmacy', rating: 3.8,
                    address: 'Kharar, Punjab', phone: '+91-172-4567890',
                    isOpen: true, lat: 30.7518, lng: 76.6469, // ~15km from Chandigarh
                    category: 'Rural Pharmacy', services: ['Basic Medicines', 'Emergency Care']
                },
                {
                    id: 'ph24', name: 'Mandi Pharmacy', rating: 3.9,
                    address: 'Zirakpur, Punjab', phone: '+91-172-5678901',
                    isOpen: true, lat: 30.6422, lng: 76.8177, // ~15km from Chandigarh
                    category: 'Local Pharmacy', services: ['Generic Medicines', 'Health Consultation']
                },
                {
                    id: 'ph25', name: 'Highway Medical Store', rating: 4.0,
                    address: 'Rajpura, Punjab', phone: '+91-175-2345678',
                    isOpen: true, lat: 30.4816, lng: 76.5944, // ~20km from Chandigarh
                    category: 'Highway Pharmacy', services: ['24/7 Emergency', 'Travel Medicine']
                },
                {
                    id: 'ph26', name: 'Town Pharmacy', rating: 3.7,
                    address: 'Morinda, Punjab', phone: '+91-175-3456789',
                    isOpen: false, lat: 30.7869, lng: 76.4989, // ~20km from Chandigarh
                    category: 'Town Pharmacy', services: ['Prescription Medicines', 'Child Care']
                },
                {
                    id: 'ph27', name: 'District Pharmacy', rating: 4.1,
                    address: 'Sirhind, Punjab', phone: '+91-175-4567890',
                    isOpen: true, lat: 30.6434, lng: 76.3818, // ~30km from Chandigarh
                    category: 'District Pharmacy', services: ['Government Schemes', 'Bulk Orders']
                },
                {
                    id: 'ph28', name: 'Rural Care Pharmacy', rating: 3.6,
                    address: 'Samana, Punjab', phone: '+91-175-5678901',
                    isOpen: true, lat: 30.1489, lng: 76.1928, // ~35km from Chandigarh
                    category: 'Rural Care', services: ['Mobile Pharmacy', 'Village Outreach']
                },
                {
                    id: 'ph29', name: 'Border Pharmacy', rating: 3.9,
                    address: 'Tarn Taran, Punjab', phone: '+91-183-4567890',
                    isOpen: true, lat: 31.4517, lng: 74.9255, // ~15km from Amritsar
                    category: 'Border Town Pharmacy', services: ['Cross-border Medicine', 'Tourist Care']
                },
                {
                    id: 'ph30', name: 'Countryside Pharmacy', rating: 3.8,
                    address: 'Jandiala Guru, Punjab', phone: '+91-183-5678901',
                    isOpen: true, lat: 31.5633, lng: 75.0267, // ~15km from Amritsar
                    category: 'Countryside Pharmacy', services: ['Agricultural Medicine', 'Veterinary Care']
                },
                {
                    id: 'ph31', name: 'Heritage Pharmacy', rating: 4.0,
                    address: 'Goindwal Sahib, Punjab', phone: '+91-183-6789012',
                    isOpen: false, lat: 31.3219, lng: 75.1608, // ~20km from Amritsar
                    category: 'Heritage Town Pharmacy', services: ['Traditional Medicine', 'Pilgrim Care']
                },
                {
                    id: 'ph32', name: 'River Town Pharmacy', rating: 3.7,
                    address: 'Beas, Punjab', phone: '+91-183-7890123',
                    isOpen: true, lat: 31.8810, lng: 75.7070, // ~35km from Amritsar
                    category: 'River Town Pharmacy', services: ['Flood Relief Medicine', 'Community Health']
                }
            ];
            
            // Calculate distances and filter by radius
            const pharmaciesWithDistance = allPharmacies.map(pharmacy => {
                const distance = this.calculateDistance(
                    finalLocation.lat, finalLocation.lng,
                    pharmacy.lat, pharmacy.lng
                );
                
                return {
                    ...pharmacy,
                    distanceKm: distance,
                    distance: `${distance.toFixed(1)} km`,
                    deliveryTime: this.calculateDeliveryTime(distance),
                    deliveryCharge: this.calculateDeliveryCharge(distance, 0) // Will be recalculated with actual order total
                };
            }).filter(pharmacy => pharmacy.distanceKm <= this.searchRadius)
              .sort((a, b) => a.distanceKm - b.distanceKm);
            
            this.nearbyPharmacies = pharmaciesWithDistance;
            this.allPharmacies = allPharmacies;
            
            this.renderNearbyPharmacies();
            this.updatePharmacySearchSummary(pharmaciesWithDistance.length);
            
            // Update map if visible
            if (this.mapVisible && this.map) {
                this.updatePharmacyMarkers();
            }
            
        } catch (error) {
            console.error('Error loading pharmacies:', error);
            showNotification('Error loading nearby pharmacies', 'error');
        }
    },
    
    // Calculate delivery time based on distance
    calculateDeliveryTime(distanceKm) {
        const baseTime = 15; // Base delivery time in minutes
        const additionalTime = Math.ceil(distanceKm * 2); // 2 minutes per km
        const minTime = baseTime + additionalTime;
        const maxTime = minTime + 10;
        return `${minTime}-${maxTime} mins`;
    },
    
    // Update location display
    updateLocationDisplay(locationText) {
        const currentLocationEl = document.getElementById('current-location-text');
        if (currentLocationEl) {
            currentLocationEl.textContent = `📍 ${locationText}`;
        }
        
        const userLocationEl = document.getElementById('user-location-display');
        if (userLocationEl) {
            userLocationEl.textContent = locationText;
        }
    },
    
    // Update pharmacy search summary
    updatePharmacySearchSummary(count) {
        const summaryEl = document.getElementById('pharmacy-count-text');
        const expandBtn = document.getElementById('expand-search-btn');
        
        if (summaryEl) {
            summaryEl.textContent = `Found ${count} pharmacies within ${this.searchRadius}km`;
        }
        
        // Show expand button if less than 3 pharmacies found and radius < 50
        if (expandBtn) {
            if (count < 3 && this.searchRadius < 50) {
                expandBtn.style.display = 'inline-flex';
            } else {
                expandBtn.style.display = 'none';
            }
        }
    },
    
    // Expand search radius when medicines not found
    expandSearch() {
        const radiusSelect = document.getElementById('search-radius');
        if (radiusSelect) {
            // Automatically expand to next level or maximum 50km
            const currentRadius = parseInt(radiusSelect.value);
            let newRadius = 50;
            
            if (currentRadius < 20) newRadius = 20;
            else if (currentRadius < 30) newRadius = 30;
            else if (currentRadius < 50) newRadius = 50;
            
            radiusSelect.value = newRadius;
            this.updateSearchRadius(newRadius);
            
            showNotification(`Search expanded to ${newRadius}km radius`, 'info');
        }
    },
    
    // Toggle map visibility
    toggleMap() {
        const mapWrapper = document.getElementById('map-wrapper');
        const toggleBtn = document.getElementById('map-toggle-btn');
        const toggleText = document.getElementById('map-toggle-text');
        const toggleIcon = toggleBtn.querySelector('i');
        
        if (!mapWrapper) return;
        
        this.mapVisible = !this.mapVisible;
        
        if (this.mapVisible) {
            mapWrapper.style.display = 'block';
            toggleText.textContent = 'Hide Map';
            toggleIcon.className = 'fas fa-eye-slash';
            
            // Initialize map if not already done
            if (!this.map) {
                this.initializeMap();
            } else {
                // Invalidate size to fix display issues
                setTimeout(() => {
                    this.map.invalidateSize();
                }, 100);
            }
        } else {
            mapWrapper.style.display = 'none';
            toggleText.textContent = 'Show Map';
            toggleIcon.className = 'fas fa-map';
        }
    },
    
    // Initialize the map
    initializeMap() {
        // Check if Leaflet is available
        if (typeof L === 'undefined') {
            console.error('Leaflet library not loaded');
            showNotification('Map library not available', 'error');
            return;
        }
        
        const mapContainer = document.getElementById('pharmacy-map');
        if (!mapContainer) {
            console.error('Map container not found');
            return;
        }
        
        try {
            // Default location (Chandigarh) if user location not available
            const defaultLocation = this.userLocation || this.searchLocation || { lat: 30.7333, lng: 76.7794 };
            
            // Create map
            this.map = L.map('pharmacy-map').setView([defaultLocation.lat, defaultLocation.lng], 12);
            
            // Add tile layer (OpenStreetMap)
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }).addTo(this.map);
            
            // Add location marker and radius circle
            this.updateMapLocation(defaultLocation.lat, defaultLocation.lng);
            
            // Add pharmacy markers
            this.updatePharmacyMarkers();
            
            console.log('Map initialized successfully');
            
        } catch (error) {
            console.error('Error initializing map:', error);
            showNotification('Failed to initialize map', 'error');
        }
    },
    
    // Update map center location and radius circle
    updateMapLocation(lat, lng) {
        if (!this.map) return;
        
        try {
            // Remove existing location marker and circle
            if (this.locationMarker) {
                this.map.removeLayer(this.locationMarker);
            }
            if (this.radiusCircle) {
                this.map.removeLayer(this.radiusCircle);
            }
            
            // Add new location marker (blue)
            this.locationMarker = L.marker([lat, lng], {
                icon: L.divIcon({
                    className: 'location-marker',
                    html: '<div style="background: #2196F3; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.3);"></div>',
                    iconSize: [20, 20],
                    iconAnchor: [10, 10]
                })
            }).addTo(this.map);
            
            // Add popup to location marker
            this.locationMarker.bindPopup(`
                <div class="marker-popup">
                    <h5>📍 Your Location</h5>
                    <div class="popup-details">
                        <div class="popup-detail">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>Search Center</span>
                        </div>
                    </div>
                </div>
            `);
            
            // Add radius circle
            const radiusInMeters = this.searchRadius * 1000;
            this.radiusCircle = L.circle([lat, lng], {
                color: '#2196F3',
                fillColor: '#2196F3',
                fillOpacity: 0.1,
                radius: radiusInMeters,
                weight: 2
            }).addTo(this.map);
            
            // Update map view to fit the circle
            const bounds = this.radiusCircle.getBounds();
            this.map.fitBounds(bounds, { padding: [20, 20] });
            
            // Update legend
            const radiusText = document.getElementById('map-radius-text');
            if (radiusText) {
                radiusText.textContent = `${this.searchRadius}km`;
            }
            
        } catch (error) {
            console.error('Error updating map location:', error);
        }
    },
    
    // Update pharmacy markers on map
    updatePharmacyMarkers() {
        if (!this.map) return;
        
        try {
            // Clear existing markers
            this.pharmacyMarkers.forEach(marker => {
                this.map.removeLayer(marker);
            });
            this.pharmacyMarkers = [];
            
            // Add markers for each pharmacy
            this.nearbyPharmacies.forEach(pharmacy => {
                if (pharmacy.lat && pharmacy.lng) {
                    const markerColor = pharmacy.isOpen ? '#4CAF50' : '#F44336';
                    
                    const marker = L.marker([pharmacy.lat, pharmacy.lng], {
                        icon: L.divIcon({
                            className: 'pharmacy-marker',
                            html: `<div style="background: ${markerColor}; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
                            iconSize: [16, 16],
                            iconAnchor: [8, 8]
                        })
                    }).addTo(this.map);
                    
                    // Add popup with pharmacy details
                    marker.bindPopup(`
                        <div class="marker-popup">
                            <h5>${pharmacy.name}</h5>
                            <div class="popup-category">
                                <span class="popup-category-badge">${pharmacy.category || 'Pharmacy'}</span>
                            </div>
                            <div class="popup-details">
                                <div class="popup-detail">
                                    <i class="fas fa-star"></i>
                                    <span>${pharmacy.rating} ⭐ Rating</span>
                                </div>
                                <div class="popup-detail">
                                    <i class="fas fa-map-marker-alt"></i>
                                    <span>${pharmacy.distance} • ${pharmacy.address}</span>
                                </div>
                                <div class="popup-detail">
                                    <i class="fas fa-clock"></i>
                                    <span>${pharmacy.deliveryTime} delivery</span>
                                </div>
                                <div class="popup-detail">
                                    <i class="fas fa-truck"></i>
                                    <span>Delivery: ${this.getDeliveryChargeText(pharmacy.distanceKm)}</span>
                                </div>
                                <div class="popup-detail">
                                    <i class="fas fa-${pharmacy.isOpen ? 'check-circle' : 'times-circle'}"></i>
                                    <span style="color: ${pharmacy.isOpen ? '#4CAF50' : '#F44336'};">${pharmacy.isOpen ? 'Open Now' : 'Closed'}</span>
                                </div>
                                ${pharmacy.services && pharmacy.services.length > 0 ? `
                                    <div class="popup-detail">
                                        <i class="fas fa-concierge-bell"></i>
                                        <span>${pharmacy.services.slice(0, 2).join(', ')}${pharmacy.services.length > 2 ? '...' : ''}</span>
                                    </div>
                                ` : ''}
                            </div>
                            <div class="popup-actions">
                                <button class="popup-btn primary" onclick="MedicineStore.viewPharmacyMedicines('${pharmacy.id}')">
                                    <i class="fas fa-pills"></i> View Medicines
                                </button>
                                <button class="popup-btn secondary" onclick="MedicineStore.callPharmacy('${pharmacy.phone}')">
                                    <i class="fas fa-phone"></i> Call
                                </button>
                            </div>
                        </div>
                    `);
                    
                    this.pharmacyMarkers.push(marker);
                }
            });
            
        } catch (error) {
            console.error('Error updating pharmacy markers:', error);
        }
    },
    
    // Get delivery charge text for display
    getDeliveryChargeText(distanceKm) {
        const currentOrderTotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const charge = this.calculateDeliveryCharge(distanceKm, currentOrderTotal);
        
        if (charge === 0) {
            if (distanceKm <= 5 && currentOrderTotal >= 200) {
                return 'FREE (₹200+ order)';
            } else {
                return 'FREE';
            }
        } else {
            if (distanceKm <= 5 && currentOrderTotal < 200) {
                return `₹${charge} (FREE for ₹200+ orders)`;
            } else {
                return `₹${charge}`;
            }
        }
    }
};

// Global functions for HTML onclick handlers
window.searchMedicines = () => MedicineStore.searchMedicines();
window.filterByCategory = (category) => MedicineStore.filterByCategory(category);
window.MedicineStore = MedicineStore;

// Cart functions
window.toggleCart = function() {
    const cartSidebar = document.getElementById('cart-sidebar');
    cartSidebar.classList.toggle('active');
};

window.clearCart = function() {
    MedicineStore.clearCart();
};

window.proceedToCheckout = function() {
    if (MedicineStore.cart.length === 0) {
        showNotification('Your cart is empty!', 'warning');
        return;
    }
    
    // Hide cart sidebar
    document.getElementById('cart-sidebar').classList.remove('active');
    
    // Show checkout modal
    const checkoutModal = document.getElementById('checkout-modal');
    checkoutModal.style.display = 'flex';
    
    // Populate checkout items
    populateCheckoutItems();
    updateCheckoutTotal();
};

window.closeCheckoutModal = function() {
    document.getElementById('checkout-modal').style.display = 'none';
};

window.placeOrder = function() {
    const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
    
    // Create order
    const order = {
        id: 'ORD' + Date.now(),
        date: new Date().toISOString(),
        status: 'confirmed',
        pharmacy: 'Apollo Pharmacy',
        items: MedicineStore.cart.map(item => ({
            name: item.name,
            brand: item.brand,
            quantity: item.quantity,
            price: item.price * item.quantity
        })),
        total: MedicineStore.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) + 25,
        paymentMethod: paymentMethod,
        deliveryTime: '15-20 mins'
    };
    
    // Add to orders
    MedicineStore.orders.unshift(order);
    
    // Clear cart
    MedicineStore.cart = [];
    MedicineStore.updateCartDisplay();
    
    // Close modal
    closeCheckoutModal();
    
    // Show success message
    showNotification(`Order placed successfully! Order ID: #${order.id}`, 'success');
    
    // Update active orders display
    MedicineStore.renderActiveOrders();
};

function populateCheckoutItems() {
    const container = document.getElementById('checkout-items');
    if (!container) return;
    
    const html = MedicineStore.cart.map(item => `
        <div class="checkout-item">
            <div class="checkout-item-info">
                <div class="checkout-item-name">${item.name}</div>
                <div class="checkout-item-details">${item.brand} • Qty: ${item.quantity}</div>
            </div>
            <div class="checkout-item-price">₹${item.price * item.quantity}</div>
        </div>
    `).join('');
    
    container.innerHTML = html;
}

function updateCheckoutTotal() {
    const subtotal = MedicineStore.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal + 25; // Adding delivery charges
    
    const totalEl = document.getElementById('checkout-total');
    if (totalEl) {
        totalEl.textContent = `₹${total}`;
    }
}

// Export functions for global use
window.patientDashboard = {
    switchSection,
    showNotification,
    handleLogout,
    openAppointmentModal,
    closeAppointmentModal,
    viewAppointment,
    cancelAppointment,
    viewPrescription,
    openMedicineOrderModal,
    closeMedicineOrderModal,
    orderFromPharmacy,
    viewPharmacyDetails,
    trackOrder,
    cancelOrder,
    MedicineStore
};
