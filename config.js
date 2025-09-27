// Configuration file for Sanjeevni Contact Form Backend
// Update these settings according to your email provider and admin details

module.exports = {
    // Server Configuration
    PORT: process.env.PORT || 3001,
    
    // Admin Email Configuration
    ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'bhatejagarv@gmail.com', // ⚠️ CHANGE THIS: Put your admin email here
    
    // Email Service Configuration
    EMAIL_SERVICE: {
        host: process.env.EMAIL_HOST || 'smtp.gmail.com', // For Gmail
        port: parseInt(process.env.EMAIL_PORT) || 587,
        secure: false, // true for 465, false for other ports
        auth: {
            user: process.env.EMAIL_USER || 'projectsanjeevni@gmail.com', // ⚠️ CHANGE THIS: Your Gmail address
            pass: process.env.EMAIL_PASS || 'Sanjeevni27@'         // ⚠️ CHANGE THIS: Your Gmail App Password
        }
    },
    
    // CSV File Configuration
    CSV_FILE_NAME: 'contact_submissions.csv',
    
    // Email Templates
    CONFIRMATION_EMAIL_TEMPLATE: {
        subject: 'Thank you for contacting Sanjeevni Healthcare',
        companyName: 'Sanjeevni Healthcare',
        companyTagline: 'Digital Healthcare Platform',
        helplineNumber: '+91 9781154002',
        supportEmail: 'support@projectsanjeevni.com'
    },
    
    ADMIN_EMAIL_TEMPLATE: {
        subjectPrefix: 'New Contact Form Submission'
    }
};

// Instructions for Gmail Setup:
/*
1. Enable 2-Factor Authentication on your Gmail account
2. Go to Google Account settings > Security > App passwords
3. Generate a new app password for "Mail"
4. Use your Gmail address as EMAIL_USER
5. Use the generated app password as EMAIL_PASS

For other email providers:
- Outlook: smtp-mail.outlook.com, port 587
- Yahoo: smtp.mail.yahoo.com, port 587
- Custom SMTP: Contact your email provider for settings
*/