// Doctor Dashboard JavaScript
let currentUserId = null;
let userRole = 'doctor';

document.addEventListener('DOMContentLoaded', function() {
    console.log('Doctor dashboard initializing...');
    
    // Initialize all functionality
    initializeNavigation();
    initializeMobileMenu();
    initializeUserProfile();
    initializeNotifications();
    initializeQuickActions();
    initializeBookAppointment();
    initializePrescriptionManagement();
    loadUserData();
    loadDoctorDashboardData();
    
    console.log('Doctor dashboard initialized successfully');
});

// Navigation functionality (same as patient dashboard)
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
    }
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
    // Simulate loading user data for doctor
    const userName = localStorage.getItem('userName') || 'Dr. Smith';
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

// Quick actions functionality (doctor-specific)
function initializeQuickActions() {
    const actionBtns = document.querySelectorAll('.action-btn');
    
    actionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.getAttribute('data-action');
            handleQuickAction(action);
        });
    });
}

function handleQuickAction(action) {
    switch (action) {
        case 'start-consultation':
            showNotification('Starting video consultation...', 'info');
            break;
        case 'write-prescription':
            openPrescriptionModal();
            break;
        case 'patient-records':
            switchSection('patients');
            break;
        case 'schedule-appointment':
        case 'book-appointment':
            openAppointmentModal();
            break;
        default:
            showNotification('Feature coming soon!', 'info');
    }
}

// Load doctor dashboard data from API
async function loadDoctorDashboardData() {
    if (!currentUserId) {
        currentUserId = 'doctor-' + Date.now(); // Fallback for demo
    }
    
    try {
        await Promise.all([
            loadTodaysAppointments(),
            loadPatientList(),
            loadDoctorStats(),
            loadRecentPrescriptions()
        ]);
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showNotification('Failed to load some dashboard data', 'warning');
    }
}

// Load today's appointments
async function loadTodaysAppointments() {
    try {
        const response = await fetch(`/api/appointments/user/${currentUserId}?userType=doctor`);
        const result = await response.json();
        
        if (result.success) {
            const today = new Date().toISOString().split('T')[0];
            const todaysAppointments = result.data.filter(appointment => 
                appointment.appointmentDate === today && appointment.status === 'scheduled'
            );
            displayTodaysAppointments(todaysAppointments);
        } else {
            console.error('Failed to load appointments:', result.message);
        }
    } catch (error) {
        console.error('Error loading appointments:', error);
        // Show sample data for demo
        displayTodaysAppointments(getSampleDoctorAppointments());
    }
}

// Load patient list
async function loadPatientList() {
    try {
        const response = await fetch('/api/users?role=patient');
        const result = await response.json();
        
        if (result.success) {
            displayPatientList(result.data);
        } else {
            console.error('Failed to load patients:', result.message);
        }
    } catch (error) {
        console.error('Error loading patients:', error);
        // Show sample data for demo
        displayPatientList(getSamplePatients());
    }
}

// Load doctor statistics
async function loadDoctorStats() {
    try {
        const [appointmentsRes, prescriptionsRes] = await Promise.all([
            fetch(`/api/appointments/user/${currentUserId}?userType=doctor`),
            fetch(`/api/prescriptions/doctor/${currentUserId}`)
        ]);
        
        const appointments = await appointmentsRes.json();
        const prescriptions = await prescriptionsRes.json();
        
        const today = new Date().toISOString().split('T')[0];
        
        updateDoctorStats({
            totalPatients: appointments.success ? new Set(appointments.data.map(a => a.patientId)).size : 0,
            todaysAppointments: appointments.success ? appointments.data.filter(a => a.appointmentDate === today && a.status === 'scheduled').length : 0,
            totalPrescriptions: prescriptions.success ? prescriptions.count : 0,
            completedAppointments: appointments.success ? appointments.data.filter(a => a.status === 'completed').length : 0
        });
    } catch (error) {
        console.error('Error loading stats:', error);
        updateDoctorStats({ totalPatients: 0, todaysAppointments: 0, totalPrescriptions: 0, completedAppointments: 0 });
    }
}

// Load recent prescriptions written by doctor
async function loadRecentPrescriptions() {
    try {
        const response = await fetch(`/api/prescriptions/doctor/${currentUserId}`);
        const result = await response.json();
        
        if (result.success) {
            displayRecentPrescriptions(result.data.slice(0, 5));
        } else {
            console.error('Failed to load prescriptions:', result.message);
        }
    } catch (error) {
        console.error('Error loading prescriptions:', error);
        displayRecentPrescriptions(getSampleDoctorPrescriptions());
    }
}

// Display today's appointments
function displayTodaysAppointments(appointments) {
    const container = document.querySelector('#todays-appointments-list') || document.querySelector('.appointments-today');
    if (!container) return;
    
    if (appointments.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-calendar-day"></i>
                <p>No appointments for today</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = appointments.map(appointment => `
        <div class="appointment-card">
            <div class="appointment-header">
                <h4>${appointment.patientName}</h4>
                <span class="appointment-time">${appointment.appointmentTime}</span>
            </div>
            <div class="appointment-details">
                <div class="detail">
                    <i class="fas fa-stethoscope"></i>
                    <span>${appointment.type || 'Consultation'}</span>
                </div>
                ${appointment.reason ? `
                    <div class="detail">
                        <i class="fas fa-notes-medical"></i>
                        <span>${appointment.reason}</span>
                    </div>
                ` : ''}
            </div>
            <div class="appointment-actions">
                <button class="btn-primary btn-sm" onclick="startConsultation('${appointment.id}')">
                    <i class="fas fa-video"></i> Start
                </button>
                <button class="btn-outline btn-sm" onclick="viewPatient('${appointment.patientId}')">
                    <i class="fas fa-user"></i> Patient
                </button>
                <button class="btn-outline btn-sm" onclick="rescheduleAppointment('${appointment.id}')">
                    <i class="fas fa-calendar-alt"></i> Reschedule
                </button>
            </div>
        </div>
    `).join('');
}

// Display patient list
function displayPatientList(patients) {
    const container = document.querySelector('#patients-list') || document.querySelector('.patients-table tbody');
    if (!container) return;
    
    if (patients.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <p>No patients found</p>
            </div>
        `;
        return;
    }
    
    // If it's a table body, create table rows
    if (container.tagName === 'TBODY') {
        container.innerHTML = patients.map(patient => `
            <tr>
                <td>
                    <div class="patient-info">
                        <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(patient.name)}&background=2196F3&color=fff" 
                             alt="${patient.name}" class="patient-avatar">
                        <div>
                            <div class="patient-name">${patient.name}</div>
                            <div class="patient-email">${patient.email}</div>
                        </div>
                    </div>
                </td>
                <td>${patient.age || 'N/A'}</td>
                <td>${patient.gender || 'N/A'}</td>
                <td>${patient.bloodGroup || 'N/A'}</td>
                <td>${patient.phone || 'N/A'}</td>
                <td>
                    <div class="patient-actions">
                        <button class="btn-outline btn-sm" onclick="viewPatientDetails('${patient.id}')">
                            <i class="fas fa-eye"></i> View
                        </button>
                        <button class="btn-outline btn-sm" onclick="createPrescription('${patient.id}', '${patient.name}')">
                            <i class="fas fa-prescription"></i> Prescribe
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    } else {
        // Otherwise, create cards
        container.innerHTML = patients.map(patient => `
            <div class="patient-card">
                <div class="patient-header">
                    <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(patient.name)}&background=2196F3&color=fff" 
                         alt="${patient.name}" class="patient-avatar">
                    <div class="patient-info">
                        <h4>${patient.name}</h4>
                        <p>${patient.email}</p>
                    </div>
                </div>
                <div class="patient-details">
                    <div class="detail">
                        <span class="label">Age:</span>
                        <span class="value">${patient.age || 'N/A'}</span>
                    </div>
                    <div class="detail">
                        <span class="label">Gender:</span>
                        <span class="value">${patient.gender || 'N/A'}</span>
                    </div>
                    <div class="detail">
                        <span class="label">Blood Group:</span>
                        <span class="value">${patient.bloodGroup || 'N/A'}</span>
                    </div>
                </div>
                <div class="patient-actions">
                    <button class="btn-outline btn-sm" onclick="viewPatientDetails('${patient.id}')">
                        <i class="fas fa-eye"></i> View Details
                    </button>
                    <button class="btn-primary btn-sm" onclick="createPrescription('${patient.id}', '${patient.name}')">
                        <i class="fas fa-prescription"></i> Prescribe
                    </button>
                </div>
            </div>
        `).join('');
    }
}

// Display recent prescriptions
function displayRecentPrescriptions(prescriptions) {
    const container = document.querySelector('#recent-prescriptions-list') || document.querySelector('.prescriptions-recent');
    if (!container) return;
    
    if (prescriptions.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-prescription-bottle"></i>
                <p>No recent prescriptions</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = prescriptions.map(prescription => `
        <div class="prescription-card">
            <div class="prescription-header">
                <h4>${prescription.patientName}</h4>
                <span class="prescription-date">${formatDate(prescription.prescriptionDate)}</span>
            </div>
            <div class="prescription-details">
                <p class="diagnosis"><strong>Diagnosis:</strong> ${prescription.diagnosis}</p>
                <div class="medications">
                    <strong>Medications:</strong>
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
                <button class="btn-outline btn-sm" onclick="viewPrescriptionDetails('${prescription.id}')">
                    <i class="fas fa-eye"></i> View
                </button>
                <button class="btn-outline btn-sm" onclick="printPrescription('${prescription.id}')">
                    <i class="fas fa-print"></i> Print
                </button>
            </div>
        </div>
    `).join('');
}

// Update doctor statistics
function updateDoctorStats(stats) {
    const totalPatientsEl = document.querySelector('#total-patients');
    const todaysAppointmentsEl = document.querySelector('#todays-appointments');
    const totalPrescriptionsEl = document.querySelector('#total-prescriptions');
    const completedAppointmentsEl = document.querySelector('#completed-appointments');
    
    if (totalPatientsEl) totalPatientsEl.textContent = stats.totalPatients;
    if (todaysAppointmentsEl) todaysAppointmentsEl.textContent = stats.todaysAppointments;
    if (totalPrescriptionsEl) totalPrescriptionsEl.textContent = stats.totalPrescriptions;
    if (completedAppointmentsEl) completedAppointmentsEl.textContent = stats.completedAppointments;
}

// Book Appointment Modal functionality
function initializeBookAppointment() {
    // Book appointment button
    const bookAppointmentBtn = document.getElementById('book-appointment-btn');
    if (bookAppointmentBtn) {
        bookAppointmentBtn.addEventListener('click', openAppointmentModal);
    }
    
    // All book appointment buttons in doctor cards
    const allButtons = document.querySelectorAll('.btn-primary, [data-action="book-appointment"]');
    allButtons.forEach(btn => {
        if (btn.textContent.includes('Book Appointment') || btn.textContent.includes('Book New Appointment')) {
            btn.addEventListener('click', openAppointmentModal);
        }
    });
    
    // Modal close functionality
    const modal = document.getElementById('appointment-modal');
    const closeBtn = modal?.querySelector('.close-btn');
    const cancelBtn = modal?.querySelector('.cancel-btn');
    
    if (closeBtn) {
        closeBtn.addEventListener('click', closeAppointmentModal);
    }
    
    if (cancelBtn) {
        cancelBtn.addEventListener('click', closeAppointmentModal);
    }
    
    // Click outside modal to close
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeAppointmentModal();
            }
        });
    }
    
    // Close modal with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && modal.classList.contains('show')) {
            closeAppointmentModal();
        }
    });
    
    // Form submission
    const appointmentForm = document.getElementById('appointment-form');
    if (appointmentForm) {
        appointmentForm.addEventListener('submit', handleAppointmentSubmission);
    }
    
    // Set minimum date to today
    const dateInput = document.getElementById('appointment-date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
        
        // Set default date to tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        dateInput.value = tomorrow.toISOString().split('T')[0];
    }
}

function openAppointmentModal() {
    const modal = document.getElementById('appointment-modal');
    if (modal) {
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
        
        // Focus on first input
        const firstInput = modal.querySelector('select, input');
        if (firstInput) {
            setTimeout(() => firstInput.focus(), 100);
        }
    }
}

function closeAppointmentModal() {
    const modal = document.getElementById('appointment-modal');
    if (modal) {
        modal.classList.remove('show');
        document.body.style.overflow = 'auto';
        
        // Reset form
        const form = modal.querySelector('form');
        if (form) {
            form.reset();
            
            // Reset date to tomorrow
            const dateInput = document.getElementById('appointment-date');
            if (dateInput) {
                const tomorrow = new Date();
                tomorrow.setDate(tomorrow.getDate() + 1);
                dateInput.value = tomorrow.toISOString().split('T')[0];
            }
        }
    }
}

function handleAppointmentSubmission(e) {
    e.preventDefault();
    
    // Get form data
    const formData = new FormData(e.target);
    const appointmentData = {
        patientName: document.getElementById('patient-name').value,
        consultationType: document.getElementById('specialty').value,
        date: document.getElementById('appointment-date').value,
        time: document.getElementById('appointment-time').value,
        visitType: document.getElementById('consultation-type').value,
        notes: document.getElementById('symptoms').value
    };
    
    // Basic validation
    if (!appointmentData.patientName || !appointmentData.consultationType || !appointmentData.date || !appointmentData.time || !appointmentData.visitType) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    // Show loading state
    const submitBtn = e.target.querySelector('[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Booking...';
    submitBtn.disabled = true;
    
    // Simulate appointment booking
    setTimeout(() => {
        // Reset button
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        
        // Show success message
        showNotification('Appointment booked successfully!', 'success');
        
        // Close modal
        closeAppointmentModal();
        
        console.log('Appointment booked:', appointmentData);
    }, 1500);
}

// Notification system (same as patient dashboard)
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

// Prescription Management
function initializePrescriptionManagement() {
    // Initialize prescription form if it exists
    const prescriptionForm = document.getElementById('prescription-form');
    if (prescriptionForm) {
        prescriptionForm.addEventListener('submit', handlePrescriptionSubmit);
    }
}

function openPrescriptionModal(patientId = null, patientName = null) {
    const modal = document.getElementById('prescription-modal') || createPrescriptionModal();
    
    if (patientId && patientName) {
        document.getElementById('prescription-patient-id').value = patientId;
        document.getElementById('prescription-patient-name').value = patientName;
    }
    
    modal.style.display = 'flex';
}

function createPrescriptionModal() {
    const modal = document.createElement('div');
    modal.id = 'prescription-modal';
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2><i class="fas fa-prescription"></i> Write Prescription</h2>
                <button class="modal-close" onclick="closePrescriptionModal()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <form id="prescription-form" class="modal-body">
                <input type="hidden" id="prescription-patient-id" name="patientId">
                
                <div class="form-grid">
                    <div class="form-group">
                        <label for="prescription-patient-name">Patient Name *</label>
                        <input type="text" id="prescription-patient-name" name="patientName" 
                               placeholder="Select or enter patient name" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="prescription-diagnosis">Diagnosis *</label>
                        <input type="text" id="prescription-diagnosis" name="diagnosis" 
                               placeholder="Enter primary diagnosis" required>
                    </div>
                    
                    <div class="form-group full-width">
                        <label>Medications *</label>
                        <div id="medications-container">
                            <div class="medication-entry">
                                <div class="medication-fields">
                                    <input type="text" name="medicationName[]" 
                                           placeholder="Medication name" required>
                                    <input type="text" name="medicationDosage[]" 
                                           placeholder="Dosage (e.g., 1 tablet twice daily)" required>
                                    <input type="text" name="medicationDuration[]" 
                                           placeholder="Duration (e.g., 7 days)" required>
                                    <button type="button" class="btn-outline btn-sm remove-medication" 
                                            onclick="removeMedication(this)">
                                        <i class="fas fa-minus"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                        <button type="button" class="btn-outline" onclick="addMedication()">
                            <i class="fas fa-plus"></i> Add Medication
                        </button>
                    </div>
                    
                    <div class="form-group full-width">
                        <label for="prescription-instructions">Instructions</label>
                        <textarea id="prescription-instructions" name="instructions" rows="3" 
                                  placeholder="Special instructions for the patient"></textarea>
                    </div>
                    
                    <div class="form-group">
                        <label for="prescription-follow-up">Follow-up Date</label>
                        <input type="date" id="prescription-follow-up" name="followUpDate">
                    </div>
                </div>
                
                <div class="modal-actions">
                    <button type="button" class="btn-secondary" onclick="closePrescriptionModal()">Cancel</button>
                    <button type="submit" class="btn-primary">
                        <i class="fas fa-save"></i> Create Prescription
                    </button>
                </div>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    return modal;
}

function closePrescriptionModal() {
    const modal = document.getElementById('prescription-modal');
    if (modal) {
        modal.style.display = 'none';
        const form = modal.querySelector('form');
        if (form) form.reset();
        
        // Reset medications to one entry
        const container = document.getElementById('medications-container');
        if (container) {
            container.innerHTML = `
                <div class="medication-entry">
                    <div class="medication-fields">
                        <input type="text" name="medicationName[]" 
                               placeholder="Medication name" required>
                        <input type="text" name="medicationDosage[]" 
                               placeholder="Dosage (e.g., 1 tablet twice daily)" required>
                        <input type="text" name="medicationDuration[]" 
                               placeholder="Duration (e.g., 7 days)" required>
                        <button type="button" class="btn-outline btn-sm remove-medication" 
                                onclick="removeMedication(this)">
                            <i class="fas fa-minus"></i>
                        </button>
                    </div>
                </div>
            `;
        }
    }
}

function addMedication() {
    const container = document.getElementById('medications-container');
    const medicationEntry = document.createElement('div');
    medicationEntry.className = 'medication-entry';
    medicationEntry.innerHTML = `
        <div class="medication-fields">
            <input type="text" name="medicationName[]" 
                   placeholder="Medication name" required>
            <input type="text" name="medicationDosage[]" 
                   placeholder="Dosage (e.g., 1 tablet twice daily)" required>
            <input type="text" name="medicationDuration[]" 
                   placeholder="Duration (e.g., 7 days)" required>
            <button type="button" class="btn-outline btn-sm remove-medication" 
                    onclick="removeMedication(this)">
                <i class="fas fa-minus"></i>
            </button>
        </div>
    `;
    container.appendChild(medicationEntry);
}

function removeMedication(button) {
    const container = document.getElementById('medications-container');
    if (container.children.length > 1) {
        button.closest('.medication-entry').remove();
    }
}

async function handlePrescriptionSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    
    // Build medications array
    const medicationNames = formData.getAll('medicationName[]');
    const medicationDosages = formData.getAll('medicationDosage[]');
    const medicationDurations = formData.getAll('medicationDuration[]');
    
    const medications = medicationNames.map((name, index) => ({
        name: name,
        dosage: medicationDosages[index],
        duration: medicationDurations[index]
    })).filter(med => med.name.trim() !== '');
    
    const prescriptionData = {
        patientId: formData.get('patientId') || currentUserId + '-patient',
        patientName: formData.get('patientName'),
        doctorId: currentUserId,
        doctorName: localStorage.getItem('userName') || 'Doctor',
        diagnosis: formData.get('diagnosis'),
        medications: medications,
        instructions: formData.get('instructions') || 'Take medications as prescribed.',
        followUpDate: formData.get('followUpDate') || null
    };
    
    // Validation
    if (!prescriptionData.patientName || !prescriptionData.diagnosis || medications.length === 0) {
        showNotification('Please fill in all required fields and add at least one medication', 'error');
        return;
    }
    
    try {
        const response = await fetch('/api/prescriptions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(prescriptionData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('Prescription created successfully!', 'success');
            closePrescriptionModal();
            loadRecentPrescriptions(); // Refresh prescriptions list
        } else {
            showNotification(result.message || 'Failed to create prescription', 'error');
        }
    } catch (error) {
        console.error('Error creating prescription:', error);
        showNotification('Failed to create prescription. Please try again.', 'error');
    }
}

// Action functions
function startConsultation(appointmentId) {
    showNotification('Starting video consultation - Feature coming soon!', 'info');
}

function viewPatient(patientId) {
    showNotification('View patient details - Feature coming soon!', 'info');
}

function rescheduleAppointment(appointmentId) {
    showNotification('Reschedule appointment - Feature coming soon!', 'info');
}

function viewPatientDetails(patientId) {
    showNotification('View patient medical history - Feature coming soon!', 'info');
}

function createPrescription(patientId, patientName) {
    openPrescriptionModal(patientId, patientName);
}

function viewPrescriptionDetails(prescriptionId) {
    showNotification('View prescription details - Feature coming soon!', 'info');
}

function printPrescription(prescriptionId) {
    showNotification('Print prescription - Feature coming soon!', 'info');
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
function getSampleDoctorAppointments() {
    return [
        {
            id: 'app1',
            patientId: 'pat1',
            patientName: 'Rahul Sharma',
            appointmentTime: '10:00',
            type: 'consultation',
            reason: 'Regular checkup',
            status: 'scheduled'
        },
        {
            id: 'app2',
            patientId: 'pat2',
            patientName: 'Priya Patel',
            appointmentTime: '14:30',
            type: 'follow-up',
            reason: 'Follow-up for previous treatment',
            status: 'scheduled'
        }
    ];
}

function getSamplePatients() {
    return [
        {
            id: 'pat1',
            name: 'Rahul Sharma',
            email: 'rahul.sharma@email.com',
            age: 32,
            gender: 'male',
            bloodGroup: 'O+',
            phone: '+91 9876543210'
        },
        {
            id: 'pat2',
            name: 'Priya Patel',
            email: 'priya.patel@email.com',
            age: 28,
            gender: 'female',
            bloodGroup: 'A+',
            phone: '+91 9876543212'
        },
        {
            id: 'pat3',
            name: 'Amit Kumar',
            email: 'amit.kumar@email.com',
            age: 45,
            gender: 'male',
            bloodGroup: 'B+',
            phone: '+91 9876543214'
        }
    ];
}

function getSampleDoctorPrescriptions() {
    return [
        {
            id: 'presc1',
            patientName: 'Rahul Sharma',
            prescriptionDate: '2025-01-20',
            diagnosis: 'Hypertension',
            medications: [
                { name: 'Amlodipine 5mg', dosage: '1 tablet once daily', duration: '30 days' },
                { name: 'Metoprolol 50mg', dosage: '1 tablet twice daily', duration: '30 days' }
            ],
            status: 'active'
        },
        {
            id: 'presc2',
            patientName: 'Priya Patel',
            prescriptionDate: '2025-01-18',
            diagnosis: 'Respiratory Infection',
            medications: [
                { name: 'Amoxicillin 500mg', dosage: '1 capsule three times daily', duration: '7 days' }
            ],
            status: 'active'
        }
    ];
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

// Export functions for global use
window.doctorDashboard = {
    switchSection,
    showNotification,
    handleLogout,
    openAppointmentModal,
    closeAppointmentModal
};
