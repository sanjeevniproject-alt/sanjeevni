const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');
const nodemailer = require('nodemailer');

// Import database models
const { 
    ContactModel, 
    MedicineModel, 
    UserModel, 
    AppointmentModel, 
    PrescriptionModel,
    PharmacyModel,
    MedicineOrderModel,
    PharmacyInventoryModel
} = require('./database-models');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Load configuration
const config = require('./config');

// Configuration
const CONFIG = {
    CSV_FILE_PATH: path.join(__dirname, config.CSV_FILE_NAME),
    ADMIN_EMAIL: config.ADMIN_EMAIL,
    EMAIL_SERVICE: config.EMAIL_SERVICE,
    PORT: config.PORT,
    CONFIRMATION_TEMPLATE: config.CONFIRMATION_EMAIL_TEMPLATE,
    ADMIN_TEMPLATE: config.ADMIN_EMAIL_TEMPLATE
};

// Email transporter setup
const transporter = nodemailer.createTransport(CONFIG.EMAIL_SERVICE);

// Initialize CSV file with headers if it doesn't exist
async function initializeCSV() {
    try {
        await fs.access(CONFIG.CSV_FILE_PATH);
    } catch (error) {
        // File doesn't exist, create it with headers
        const headers = 'Date,Name,Email,Subject,Message,IP Address\n';
        await fs.writeFile(CONFIG.CSV_FILE_PATH, headers);
        console.log('CSV file created with headers');
    }
}

// Function to append data to CSV
async function appendToCSV(data) {
    const csvRow = `"${new Date().toISOString()}","${data.name.replace(/"/g, '""')}","${data.email}","${data.subject}","${data.message.replace(/"/g, '""')}","${data.ipAddress}"\n`;
    await fs.appendFile(CONFIG.CSV_FILE_PATH, csvRow);
}

// Function to send confirmation email to user
async function sendConfirmationEmail(userEmail, userName, subject) {
    const mailOptions = {
        from: CONFIG.EMAIL_SERVICE.auth.user,
        to: userEmail,
        subject: 'Thank you for contacting Sanjeevni Healthcare',
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #2196F3; color: white; text-align: center; padding: 20px; border-radius: 8px 8px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
                    .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
                    .logo { font-size: 24px; font-weight: bold; }
                    .highlight { color: #2196F3; font-weight: bold; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <div class="logo">🏥 Sanjeevni Healthcare</div>
                        <p>Digital Healthcare Platform</p>
                    </div>
                    <div class="content">
                        <h2>Thank you for reaching out, ${userName}!</h2>
                        <p>We have received your message regarding "<span class="highlight">${subject}</span>" and will get back to you within 24 hours.</p>
                        
                        <h3>What happens next?</h3>
                        <ul>
                            <li>Our team will review your inquiry</li>
                            <li>A specialist will respond to your specific needs</li>
                            <li>We'll provide you with the best possible assistance</li>
                        </ul>
                        
                        <p>If you have any urgent medical concerns, please contact our 24/7 helpline: <strong>+91 9781154002</strong></p>
                        
                        <div style="background: #e3f2fd; padding: 15px; border-radius: 5px; margin: 20px 0;">
                            <strong>📧 Need immediate help?</strong><br>
                            Email us directly at: <a href="mailto:support@projectsanjeevni.com">support@projectsanjeevni.com</a>
                        </div>
                    </div>
                    <div class="footer">
                        <p>&copy; 2024 Sanjeevni Healthcare | Making healthcare accessible to everyone</p>
                        <p>This is an automated message. Please do not reply to this email.</p>
                    </div>
                </div>
            </body>
            </html>
        `
    };

    await transporter.sendMail(mailOptions);
}

// Function to send notification email to admin
async function sendAdminNotification(data) {
    const mailOptions = {
        from: CONFIG.EMAIL_SERVICE.auth.user,
        to: CONFIG.ADMIN_EMAIL,
        subject: `New Contact Form Submission - ${data.subject}`,
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: #ff9800; color: white; text-align: center; padding: 15px; border-radius: 8px 8px 0 0; }
                    .content { background: #fff; padding: 20px; border: 1px solid #ddd; border-radius: 0 0 8px 8px; }
                    .field { margin-bottom: 15px; }
                    .label { font-weight: bold; color: #555; }
                    .value { background: #f5f5f5; padding: 10px; border-radius: 4px; margin-top: 5px; }
                    .urgent { background: #fff3cd; border-left: 4px solid #ffc107; padding: 10px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h2>🔔 New Contact Form Submission</h2>
                        <p>Sanjeevni Healthcare Admin Panel</p>
                    </div>
                    <div class="content">
                        <div class="urgent">
                            <strong>⚡ Action Required:</strong> New user inquiry received
                        </div>
                        
                        <div class="field">
                            <div class="label">📅 Submitted On:</div>
                            <div class="value">${new Date().toLocaleString()}</div>
                        </div>
                        
                        <div class="field">
                            <div class="label">👤 Name:</div>
                            <div class="value">${data.name}</div>
                        </div>
                        
                        <div class="field">
                            <div class="label">📧 Email:</div>
                            <div class="value"><a href="mailto:${data.email}">${data.email}</a></div>
                        </div>
                        
                        <div class="field">
                            <div class="label">📋 Subject:</div>
                            <div class="value">${data.subject}</div>
                        </div>
                        
                        <div class="field">
                            <div class="label">💬 Message:</div>
                            <div class="value">${data.message}</div>
                        </div>
                        
                        <div class="field">
                            <div class="label">🌐 IP Address:</div>
                            <div class="value">${data.ipAddress}</div>
                        </div>
                        
                        <div style="background: #e8f5e8; padding: 15px; border-radius: 5px; margin-top: 20px;">
                            <strong>✅ User Confirmation:</strong> Confirmation email has been sent to the user automatically.
                        </div>
                    </div>
                </div>
            </body>
            </html>
        `
    };

    await transporter.sendMail(mailOptions);
}

// Contact form submission endpoint
app.post('/api/contact', async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;
        
        // Validation
        if (!name || !email || !subject || !message) {
            return res.status(400).json({ 
                success: false, 
                message: 'All fields are required' 
            });
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Please provide a valid email address' 
            });
        }

        // Get client IP address
        const ipAddress = req.headers['x-forwarded-for'] || 
                         req.connection.remoteAddress || 
                         req.socket.remoteAddress ||
                         (req.connection.socket ? req.connection.socket.remoteAddress : null) ||
                         'Unknown';

        const contactData = {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            subject: subject.trim(),
            message: message.trim(),
            ipAddress
        };

        // Save to Firestore Database
        const savedContact = await ContactModel.create(contactData);
        console.log('Contact data saved to database:', contactData.name, contactData.email, 'ID:', savedContact.id);

        // Send confirmation email to user
        try {
            await sendConfirmationEmail(contactData.email, contactData.name, contactData.subject);
            console.log('Confirmation email sent to:', contactData.email);
        } catch (emailError) {
            console.error('Failed to send confirmation email:', emailError);
            // Don't fail the entire request if email fails
        }

        // Send notification email to admin
        try {
            await sendAdminNotification(contactData);
            console.log('Admin notification sent');
        } catch (emailError) {
            console.error('Failed to send admin notification:', emailError);
            // Don't fail the entire request if email fails
        }

        res.json({
            success: true,
            message: 'Thank you for your message! We have received your inquiry and will get back to you soon.',
            data: {
                name: contactData.name,
                email: contactData.email,
                subject: contactData.subject,
                timestamp: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('Contact form submission error:', error);
        res.status(500).json({
            success: false,
            message: 'An error occurred while processing your request. Please try again later.'
        });
    }
});

// Medicine API Endpoints for Pharmacist Dashboard

// Get all medicines
app.get('/api/medicines', async (req, res) => {
    try {
        const medicines = await MedicineModel.getAll();
        res.json({
            success: true,
            data: medicines,
            count: medicines.length
        });
    } catch (error) {
        console.error('Error fetching medicines:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch medicines'
        });
    }
});

// Add new medicine
app.post('/api/medicines', async (req, res) => {
    try {
        const medicineData = req.body;
        
        // Validation
        const required = ['name', 'category', 'quantity', 'price', 'expiryDate'];
        for (const field of required) {
            if (!medicineData[field]) {
                return res.status(400).json({
                    success: false,
                    message: `${field} is required`
                });
            }
        }
        
        const savedMedicine = await MedicineModel.create(medicineData);
        res.json({
            success: true,
            message: 'Medicine added successfully',
            data: savedMedicine
        });
    } catch (error) {
        console.error('Error adding medicine:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to add medicine'
        });
    }
});

// Update medicine
app.put('/api/medicines/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        
        const updatedMedicine = await MedicineModel.update(id, updates);
        if (!updatedMedicine) {
            return res.status(404).json({
                success: false,
                message: 'Medicine not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Medicine updated successfully',
            data: updatedMedicine
        });
    } catch (error) {
        console.error('Error updating medicine:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update medicine'
        });
    }
});

// Delete medicine
app.delete('/api/medicines/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await MedicineModel.delete(id);
        
        res.json({
            success: true,
            message: 'Medicine deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting medicine:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete medicine'
        });
    }
});

// Get low stock medicines
app.get('/api/medicines/low-stock', async (req, res) => {
    try {
        const threshold = req.query.threshold || 20;
        const medicines = await MedicineModel.getLowStock(parseInt(threshold));
        
        res.json({
            success: true,
            data: medicines,
            count: medicines.length
        });
    } catch (error) {
        console.error('Error fetching low stock medicines:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch low stock medicines'
        });
    }
});

// Get expiring medicines
app.get('/api/medicines/expiring', async (req, res) => {
    try {
        const days = req.query.days || 30;
        const medicines = await MedicineModel.getExpiringSoon(parseInt(days));
        
        res.json({
            success: true,
            data: medicines,
            count: medicines.length
        });
    } catch (error) {
        console.error('Error fetching expiring medicines:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch expiring medicines'
        });
    }
});

// Get all contact submissions (Admin endpoint)
app.get('/api/contacts', async (req, res) => {
    try {
        const contacts = await ContactModel.getAll();
        res.json({
            success: true,
            data: contacts,
            count: contacts.length
        });
    } catch (error) {
        console.error('Error fetching contacts:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch contacts'
        });
    }
});

// User Management API Endpoints

// Get all users or filter by role
app.get('/api/users', async (req, res) => {
    try {
        const { role } = req.query;
        const users = await UserModel.getAll(role);
        res.json({
            success: true,
            data: users,
            count: users.length
        });
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch users'
        });
    }
});

// Get user by ID
app.get('/api/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const user = await UserModel.getById(id);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        res.json({
            success: true,
            data: user
        });
    } catch (error) {
        console.error('Error fetching user:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch user'
        });
    }
});

// Create new user
app.post('/api/users', async (req, res) => {
    try {
        const userData = req.body;
        
        // Basic validation
        const required = ['name', 'email', 'role'];
        for (const field of required) {
            if (!userData[field]) {
                return res.status(400).json({
                    success: false,
                    message: `${field} is required`
                });
            }
        }
        
        // Check if user already exists
        const existingUser = await UserModel.getByEmail(userData.email);
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'User with this email already exists'
            });
        }
        
        const savedUser = await UserModel.create(userData);
        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: savedUser
        });
    } catch (error) {
        console.error('Error creating user:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create user'
        });
    }
});

// Update user
app.put('/api/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        
        const updatedUser = await UserModel.update(id, updates);
        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        res.json({
            success: true,
            message: 'User updated successfully',
            data: updatedUser
        });
    } catch (error) {
        console.error('Error updating user:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update user'
        });
    }
});

// Delete user (soft delete)
app.delete('/api/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await UserModel.delete(id);
        
        res.json({
            success: true,
            message: 'User deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete user'
        });
    }
});

// Appointment Management API Endpoints

// Get all appointments
app.get('/api/appointments', async (req, res) => {
    try {
        const appointments = await AppointmentModel.getAll();
        res.json({
            success: true,
            data: appointments,
            count: appointments.length
        });
    } catch (error) {
        console.error('Error fetching appointments:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch appointments'
        });
    }
});

// Get appointment by ID
app.get('/api/appointments/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const appointment = await AppointmentModel.getById(id);
        
        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found'
            });
        }
        
        res.json({
            success: true,
            data: appointment
        });
    } catch (error) {
        console.error('Error fetching appointment:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch appointment'
        });
    }
});

// Get appointments by user
app.get('/api/appointments/user/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const { userType } = req.query; // 'doctor' or 'patient'
        
        const appointments = await AppointmentModel.getByUser(userId, userType || 'patient');
        res.json({
            success: true,
            data: appointments,
            count: appointments.length
        });
    } catch (error) {
        console.error('Error fetching user appointments:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch appointments'
        });
    }
});

// Get upcoming appointments
app.get('/api/appointments/upcoming/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const { userType } = req.query;
        
        const appointments = await AppointmentModel.getUpcoming(userId, userType || 'patient');
        res.json({
            success: true,
            data: appointments,
            count: appointments.length
        });
    } catch (error) {
        console.error('Error fetching upcoming appointments:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch upcoming appointments'
        });
    }
});

// Create new appointment
app.post('/api/appointments', async (req, res) => {
    try {
        const appointmentData = req.body;
        
        // Basic validation
        const required = ['patientId', 'doctorId', 'appointmentDate', 'appointmentTime', 'type'];
        for (const field of required) {
            if (!appointmentData[field]) {
                return res.status(400).json({
                    success: false,
                    message: `${field} is required`
                });
            }
        }
        
        const savedAppointment = await AppointmentModel.create(appointmentData);
        res.status(201).json({
            success: true,
            message: 'Appointment scheduled successfully',
            data: savedAppointment
        });
    } catch (error) {
        console.error('Error creating appointment:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to schedule appointment'
        });
    }
});

// Update appointment
app.put('/api/appointments/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        
        const updatedAppointment = await AppointmentModel.update(id, updates);
        if (!updatedAppointment) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Appointment updated successfully',
            data: updatedAppointment
        });
    } catch (error) {
        console.error('Error updating appointment:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update appointment'
        });
    }
});

// Update appointment status
app.patch('/api/appointments/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        if (!status) {
            return res.status(400).json({
                success: false,
                message: 'Status is required'
            });
        }
        
        await AppointmentModel.updateStatus(id, status);
        res.json({
            success: true,
            message: 'Appointment status updated successfully'
        });
    } catch (error) {
        console.error('Error updating appointment status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update appointment status'
        });
    }
});

// Delete appointment
app.delete('/api/appointments/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await AppointmentModel.delete(id);
        
        res.json({
            success: true,
            message: 'Appointment cancelled successfully'
        });
    } catch (error) {
        console.error('Error deleting appointment:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to cancel appointment'
        });
    }
});

// Prescription Management API Endpoints

// Get all prescriptions
app.get('/api/prescriptions', async (req, res) => {
    try {
        const prescriptions = await PrescriptionModel.getAll();
        res.json({
            success: true,
            data: prescriptions,
            count: prescriptions.length
        });
    } catch (error) {
        console.error('Error fetching prescriptions:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch prescriptions'
        });
    }
});

// Get prescription by ID
app.get('/api/prescriptions/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const prescription = await PrescriptionModel.getById(id);
        
        if (!prescription) {
            return res.status(404).json({
                success: false,
                message: 'Prescription not found'
            });
        }
        
        res.json({
            success: true,
            data: prescription
        });
    } catch (error) {
        console.error('Error fetching prescription:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch prescription'
        });
    }
});

// Get prescriptions by patient
app.get('/api/prescriptions/patient/:patientId', async (req, res) => {
    try {
        const { patientId } = req.params;
        const prescriptions = await PrescriptionModel.getByPatient(patientId);
        
        res.json({
            success: true,
            data: prescriptions,
            count: prescriptions.length
        });
    } catch (error) {
        console.error('Error fetching patient prescriptions:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch prescriptions'
        });
    }
});

// Get prescriptions by doctor
app.get('/api/prescriptions/doctor/:doctorId', async (req, res) => {
    try {
        const { doctorId } = req.params;
        const prescriptions = await PrescriptionModel.getByDoctor(doctorId);
        
        res.json({
            success: true,
            data: prescriptions,
            count: prescriptions.length
        });
    } catch (error) {
        console.error('Error fetching doctor prescriptions:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch prescriptions'
        });
    }
});

// Get active prescriptions for patient
app.get('/api/prescriptions/active/:patientId', async (req, res) => {
    try {
        const { patientId } = req.params;
        const prescriptions = await PrescriptionModel.getActivePrescriptions(patientId);
        
        res.json({
            success: true,
            data: prescriptions,
            count: prescriptions.length
        });
    } catch (error) {
        console.error('Error fetching active prescriptions:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch active prescriptions'
        });
    }
});

// Create new prescription
app.post('/api/prescriptions', async (req, res) => {
    try {
        const prescriptionData = req.body;
        
        // Basic validation
        const required = ['patientId', 'doctorId', 'medications', 'diagnosis'];
        for (const field of required) {
            if (!prescriptionData[field]) {
                return res.status(400).json({
                    success: false,
                    message: `${field} is required`
                });
            }
        }
        
        const savedPrescription = await PrescriptionModel.create(prescriptionData);
        res.status(201).json({
            success: true,
            message: 'Prescription created successfully',
            data: savedPrescription
        });
    } catch (error) {
        console.error('Error creating prescription:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create prescription'
        });
    }
});

// Update prescription
app.put('/api/prescriptions/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        
        const updatedPrescription = await PrescriptionModel.update(id, updates);
        if (!updatedPrescription) {
            return res.status(404).json({
                success: false,
                message: 'Prescription not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Prescription updated successfully',
            data: updatedPrescription
        });
    } catch (error) {
        console.error('Error updating prescription:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update prescription'
        });
    }
});

// Update prescription status
app.patch('/api/prescriptions/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        if (!status) {
            return res.status(400).json({
                success: false,
                message: 'Status is required'
            });
        }
        
        await PrescriptionModel.updateStatus(id, status);
        res.json({
            success: true,
            message: 'Prescription status updated successfully'
        });
    } catch (error) {
        console.error('Error updating prescription status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update prescription status'
        });
    }
});

// Delete prescription (cancel)
app.delete('/api/prescriptions/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await PrescriptionModel.delete(id);
        
        res.json({
            success: true,
            message: 'Prescription cancelled successfully'
        });
    } catch (error) {
        console.error('Error deleting prescription:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to cancel prescription'
        });
    }
});

// Pharmacy Management API Endpoints

// Get all pharmacies
app.get('/api/pharmacies', async (req, res) => {
    try {
        const pharmacies = await PharmacyModel.getAll();
        res.json({
            success: true,
            data: pharmacies,
            count: pharmacies.length
        });
    } catch (error) {
        console.error('Error fetching pharmacies:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch pharmacies'
        });
    }
});

// Get nearby pharmacies
app.get('/api/pharmacies/nearby', async (req, res) => {
    try {
        const { latitude, longitude, radius = 10 } = req.query;
        
        if (!latitude || !longitude) {
            return res.status(400).json({
                success: false,
                message: 'Latitude and longitude are required'
            });
        }
        
        const pharmacies = await PharmacyModel.getNearby(
            parseFloat(latitude), 
            parseFloat(longitude), 
            parseFloat(radius)
        );
        
        res.json({
            success: true,
            data: pharmacies,
            count: pharmacies.length
        });
    } catch (error) {
        console.error('Error fetching nearby pharmacies:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch nearby pharmacies'
        });
    }
});

// Get pharmacy by ID
app.get('/api/pharmacies/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const pharmacy = await PharmacyModel.getById(id);
        
        if (!pharmacy) {
            return res.status(404).json({
                success: false,
                message: 'Pharmacy not found'
            });
        }
        
        res.json({
            success: true,
            data: pharmacy
        });
    } catch (error) {
        console.error('Error fetching pharmacy:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch pharmacy'
        });
    }
});

// Create new pharmacy
app.post('/api/pharmacies', async (req, res) => {
    try {
        const pharmacyData = req.body;
        
        // Basic validation
        const required = ['name', 'address', 'phone', 'location'];
        for (const field of required) {
            if (!pharmacyData[field]) {
                return res.status(400).json({
                    success: false,
                    message: `${field} is required`
                });
            }
        }
        
        const savedPharmacy = await PharmacyModel.create(pharmacyData);
        res.status(201).json({
            success: true,
            message: 'Pharmacy registered successfully',
            data: savedPharmacy
        });
    } catch (error) {
        console.error('Error creating pharmacy:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to register pharmacy'
        });
    }
});

// Search medicine in nearby pharmacies
app.get('/api/pharmacies/search-medicine', async (req, res) => {
    try {
        const { medicine, latitude, longitude } = req.query;
        
        if (!medicine || !latitude || !longitude) {
            return res.status(400).json({
                success: false,
                message: 'Medicine name, latitude, and longitude are required'
            });
        }
        
        const results = await PharmacyInventoryModel.searchMedicineInPharmacies(
            medicine,
            parseFloat(latitude),
            parseFloat(longitude)
        );
        
        res.json({
            success: true,
            data: results,
            count: results.length
        });
    } catch (error) {
        console.error('Error searching medicine:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to search medicine'
        });
    }
});

// Medicine Order Management API Endpoints

// Get all orders
app.get('/api/orders', async (req, res) => {
    try {
        const orders = await MedicineOrderModel.getAll();
        res.json({
            success: true,
            data: orders,
            count: orders.length
        });
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch orders'
        });
    }
});

// Get order by ID
app.get('/api/orders/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const order = await MedicineOrderModel.getById(id);
        
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }
        
        res.json({
            success: true,
            data: order
        });
    } catch (error) {
        console.error('Error fetching order:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch order'
        });
    }
});

// Get orders by patient
app.get('/api/orders/patient/:patientId', async (req, res) => {
    try {
        const { patientId } = req.params;
        const orders = await MedicineOrderModel.getByPatient(patientId);
        
        res.json({
            success: true,
            data: orders,
            count: orders.length
        });
    } catch (error) {
        console.error('Error fetching patient orders:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch patient orders'
        });
    }
});

// Get active orders by patient
app.get('/api/orders/patient/:patientId/active', async (req, res) => {
    try {
        const { patientId } = req.params;
        const orders = await MedicineOrderModel.getActiveOrders(patientId);
        
        res.json({
            success: true,
            data: orders,
            count: orders.length
        });
    } catch (error) {
        console.error('Error fetching active orders:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch active orders'
        });
    }
});

// Get orders by pharmacy
app.get('/api/orders/pharmacy/:pharmacyId', async (req, res) => {
    try {
        const { pharmacyId } = req.params;
        const orders = await MedicineOrderModel.getByPharmacy(pharmacyId);
        
        res.json({
            success: true,
            data: orders,
            count: orders.length
        });
    } catch (error) {
        console.error('Error fetching pharmacy orders:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch pharmacy orders'
        });
    }
});

// Create new order
app.post('/api/orders', async (req, res) => {
    try {
        const orderData = req.body;
        
        // Basic validation
        const required = ['patientId', 'pharmacyId', 'items', 'deliveryAddress'];
        for (const field of required) {
            if (!orderData[field]) {
                return res.status(400).json({
                    success: false,
                    message: `${field} is required`
                });
            }
        }
        
        // Validate items array
        if (!Array.isArray(orderData.items) || orderData.items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Order must contain at least one item'
            });
        }
        
        const savedOrder = await MedicineOrderModel.create(orderData);
        res.status(201).json({
            success: true,
            message: 'Order placed successfully',
            data: savedOrder
        });
    } catch (error) {
        console.error('Error creating order:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to place order'
        });
    }
});

// Update order status
app.patch('/api/orders/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status, updates = {} } = req.body;
        
        if (!status) {
            return res.status(400).json({
                success: false,
                message: 'Status is required'
            });
        }
        
        const validStatuses = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status'
            });
        }
        
        const updatedOrder = await MedicineOrderModel.updateStatus(id, status, updates);
        if (!updatedOrder) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Order status updated successfully',
            data: updatedOrder
        });
    } catch (error) {
        console.error('Error updating order status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update order status'
        });
    }
});

// Cancel order
app.patch('/api/orders/:id/cancel', async (req, res) => {
    try {
        const { id } = req.params;
        const { reason = '' } = req.body;
        
        const cancelledOrder = await MedicineOrderModel.cancel(id, reason);
        if (!cancelledOrder) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Order cancelled successfully',
            data: cancelledOrder
        });
    } catch (error) {
        console.error('Error cancelling order:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to cancel order'
        });
    }
});

// Add rating to order
app.patch('/api/orders/:id/rating', async (req, res) => {
    try {
        const { id } = req.params;
        const { rating, review = '' } = req.body;
        
        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({
                success: false,
                message: 'Rating must be between 1 and 5'
            });
        }
        
        await MedicineOrderModel.addRating(id, rating, review);
        
        res.json({
            success: true,
            message: 'Rating added successfully'
        });
    } catch (error) {
        console.error('Error adding rating:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to add rating'
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ 
        success: true, 
        message: 'Sanjeevni Healthcare API is running',
        timestamp: new Date().toISOString(),
        endpoints: {
            // Contact endpoints
            contact: 'POST /api/contact',
            contacts: 'GET /api/contacts',
            
            // User management endpoints
            users: 'GET /api/users',
            userById: 'GET /api/users/:id',
            createUser: 'POST /api/users',
            updateUser: 'PUT /api/users/:id',
            deleteUser: 'DELETE /api/users/:id',
            
            // Medicine management endpoints
            medicines: 'GET /api/medicines',
            addMedicine: 'POST /api/medicines',
            updateMedicine: 'PUT /api/medicines/:id',
            deleteMedicine: 'DELETE /api/medicines/:id',
            lowStock: 'GET /api/medicines/low-stock',
            expiring: 'GET /api/medicines/expiring',
            
            // Appointment management endpoints
            appointments: 'GET /api/appointments',
            appointmentById: 'GET /api/appointments/:id',
            userAppointments: 'GET /api/appointments/user/:userId',
            upcomingAppointments: 'GET /api/appointments/upcoming/:userId',
            createAppointment: 'POST /api/appointments',
            updateAppointment: 'PUT /api/appointments/:id',
            updateAppointmentStatus: 'PATCH /api/appointments/:id/status',
            deleteAppointment: 'DELETE /api/appointments/:id',
            
            // Prescription management endpoints
            prescriptions: 'GET /api/prescriptions',
            prescriptionById: 'GET /api/prescriptions/:id',
            patientPrescriptions: 'GET /api/prescriptions/patient/:patientId',
            doctorPrescriptions: 'GET /api/prescriptions/doctor/:doctorId',
            activePrescriptions: 'GET /api/prescriptions/active/:patientId',
            createPrescription: 'POST /api/prescriptions',
            updatePrescription: 'PUT /api/prescriptions/:id',
            updatePrescriptionStatus: 'PATCH /api/prescriptions/:id/status',
            deletePrescription: 'DELETE /api/prescriptions/:id'
        }
    });
});

// Serve static files
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(CONFIG.PORT, async () => {
    console.log(`🚀 Sanjeevni Contact Server running on http://localhost:${CONFIG.PORT}`);
    console.log(`📧 Email service configured for: ${CONFIG.EMAIL_SERVICE.auth.user}`);
    console.log(`👤 Admin email: ${CONFIG.ADMIN_EMAIL}`);
    console.log(`📊 CSV file location: ${CONFIG.CSV_FILE_PATH}`);
    
    // Initialize CSV file
    await initializeCSV();
    
    // Test email configuration
    try {
        await transporter.verify();
        console.log('✅ Email service is ready to send messages');
    } catch (error) {
        console.error('❌ Email service configuration error:', error.message);
        console.log('⚠️  Please update your email configuration in config.js');
    }
});

module.exports = app;