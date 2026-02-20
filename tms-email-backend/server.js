const express = require('express');
const nodemailer = require('nodemailer');
const multer = require('multer');
const fs = require('fs');
const cors = require('cors');
const axios = require('axios'); // Add this for Google Sheets
const app = express();

// Create uploads folder
if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');

// File upload setup
const upload = multer({ dest: 'uploads/' });

// Allow your website to connect
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 🔴 GOOGLE SCRIPT URL
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyFk949ElviXUmFsdpTtU23FUxtugoGY504FeFe_S9VeyPojYk2oTwNaLRDV6s2Oqm9ug/exec';

// Handle form submission
app.post('/send-inquiry', upload.single('screenshot'), async (req, res) => {
    try {
        console.log('📝 Form received:', req.body);
        console.log('📎 File received:', req.file);
        
        // ========== PART 1: SEND EMAIL ==========
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: 'adiranasinghe.sliate@gmail.com', // Your Gmail
                pass: 'fdzi jpxv qkcs umec'              // Your app password
            }
        });

        // Format email with all form fields
        const emailContent = `
New Inquiry Form Submission:

📋 FULL NAME: ${req.body.name}
🏢 COMPANY: ${req.body.company || 'Not provided'}
📧 EMAIL: ${req.body.email}
📞 PHONE: ${req.body.phone}
🎯 AREA OF INTEREST: ${req.body.modules || 'Not selected'}
💬 DETAILS: ${req.body.details}
📰 NEWSLETTER: ${req.body.newsletter ? 'Yes' : 'No'}
📸 SCREENSHOT: ${req.file ? req.file.originalname : 'Not provided'}

Submitted at: ${new Date().toString()}
        `;

        await transporter.sendMail({
            from: 'adiranasinghe.sliate@gmail.com',
            to: 'info@resoflexit.com',
            subject: 'New Inquiry: ' + req.body.name,
            text: emailContent,
            attachments: req.file ? [{
                filename: req.file.originalname,
                path: req.file.path
            }] : []
        });
        
        console.log('✅ Email sent successfully');

        // ========== PART 2: SAVE TO GOOGLE SHEETS ==========
        const sheetData = {
            name: req.body.name || "",
            company: req.body.company || "",
            email: req.body.email || "",
            phone: req.body.phone || "",
            modules: req.body.modules || "",
            details: req.body.details || "",
            newsletter: req.body.newsletter ? "Yes" : "No",
            screenshot: req.file ? req.file.originalname : "Not provided"
        };

        try {
            await axios.post(GOOGLE_SCRIPT_URL, sheetData, {
                headers: { 'Content-Type': 'application/json' }
            });
            console.log('✅ Google Sheets backup successful');
        } catch (sheetError) {
            // Log error but DON'T fail the request
            console.error('⚠️ Google Sheets backup failed:', sheetError.message);
        }

        // ========== CLEANUP ==========
        // Delete uploaded file to save space
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        // Send success response to browser
        res.json({ 
            success: true, 
            message: 'Form submitted successfully!' 
        });

    } catch (error) {
        console.log('❌ Error:', error);
        
        // Clean up file if error occurred
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        
        res.json({ 
            success: false, 
            error: error.message 
        });
    }
});

// Test endpoint to check if server is running
app.get('/health', (req, res) => {
    res.json({ 
        status: '✅ Server running',
        googleScript: GOOGLE_SCRIPT_URL ? 'Configured' : 'Missing'
    });
});

app.listen(3000, () => {
    console.log('='.repeat(50));
    console.log('✅ SERVER RUNNING');
    console.log('📨 POST endpoint: http://localhost:3000/send-inquiry');
    console.log('📊 Google Sheets: ' + (GOOGLE_SCRIPT_URL ? 'Connected' : '⚠️ Not configured'));
    console.log('='.repeat(50));
});