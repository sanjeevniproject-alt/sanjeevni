// Test script for Sanjeevni Contact Form Backend
// Run this to test if your setup is working correctly

const http = require('http');

const testData = {
    name: 'Test User',
    email: 'test@example.com',
    subject: 'general',
    message: 'This is a test message from the automated test script.'
};

console.log('🧪 Testing Sanjeevni Contact Form Backend...\n');

// Test 1: Health Check
console.log('1️⃣ Testing health check endpoint...');
const healthCheckOptions = {
    hostname: 'localhost',
    port: 3001,
    path: '/api/health',
    method: 'GET'
};

const healthReq = http.request(healthCheckOptions, (res) => {
    let data = '';
    res.on('data', (chunk) => {
        data += chunk;
    });
    res.on('end', () => {
        if (res.statusCode === 200) {
            console.log('✅ Health check passed');
            console.log('Response:', JSON.parse(data).message);
            
            // Test 2: Contact Form Submission
            testContactForm();
        } else {
            console.log('❌ Health check failed');
            console.log('Status:', res.statusCode);
        }
    });
});

healthReq.on('error', (err) => {
    console.log('❌ Health check failed - Server not running?');
    console.log('Error:', err.message);
    console.log('\n💡 Make sure to start the server first: npm start');
});

healthReq.end();

function testContactForm() {
    console.log('\n2️⃣ Testing contact form submission...');
    
    const postData = JSON.stringify(testData);
    
    const options = {
        hostname: 'localhost',
        port: 3001,
        path: '/api/contact',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(postData)
        }
    };

    const req = http.request(options, (res) => {
        let data = '';
        res.on('data', (chunk) => {
            data += chunk;
        });
        res.on('end', () => {
            const response = JSON.parse(data);
            
            if (res.statusCode === 200 && response.success) {
                console.log('✅ Contact form submission successful!');
                console.log('Message:', response.message);
                console.log('Data saved:', response.data);
                
                console.log('\n🎉 All tests passed!');
                console.log('\n📊 Check the following:');
                console.log('• CSV file: contact_submissions.csv should contain the test data');
                console.log('• Email: Check if confirmation email was sent to test@example.com');
                console.log('• Admin email: Check if admin received notification email');
                
            } else {
                console.log('❌ Contact form submission failed');
                console.log('Status:', res.statusCode);
                console.log('Response:', response);
            }
        });
    });

    req.on('error', (err) => {
        console.log('❌ Contact form test failed');
        console.log('Error:', err.message);
    });

    req.write(postData);
    req.end();
}

// Instructions
console.log('\n📋 Test Instructions:');
console.log('1. Make sure you have configured config.js with your email settings');
console.log('2. Start the server: npm start');
console.log('3. Run this test: node test-contact-form.js');
console.log('4. Check the results and verify email delivery\n');