const express = require('express');
const puppeteer = require('puppeteer');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Debug Middleware
app.use((req, res, next) => {
  console.log(`Incoming ${req.method} request to ${req.url}`);
  // Do not log the full API key for security
  next();
});

// Authentication Middleware
const authenticateApiKey = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  const validApiKey = process.env.API_KEY;

  if (!validApiKey) {
    console.warn('WARNING: API_KEY not set in environment variables. Allowing request (Development Mode).');
    return next();
  }

  if (!apiKey || apiKey !== validApiKey) {
    return res.status(401).json({ error: 'Unauthorized: Invalid or missing API Key' });
  }

  next();
};

// Health Check (Public)
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// PDF Generation Endpoint (Protected)
app.post('/api/generate-form-pdf', authenticateApiKey, async (req, res) => {
  try {
    const { firstName, lastName, email, phone, propertyAddress } = req.body;

    // Use placeholder if specific fields are missing, or handle name splitting if 'name' was sent
    const fName = firstName || (req.body.name ? req.body.name.split(' ')[0] : 'Valued');
    const lName = lastName || (req.body.name ? req.body.name.split(' ').slice(1).join(' ') : 'Customer');
    const pAddress = propertyAddress || 'Address not provided';
    const cPhone = phone || 'N/A';
    const cEmail = email || 'N/A';

    const estimatedSavings = 15000;
    const certificateNumber = `1ON1-${Date.now()}`;
    const issueDate = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    const expiryDate = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    const calendarLink = 'https://calendar.app.google/sSU29xf6Vtyhbx6L6';

    console.log('Generating Certificate for:', cEmail);

    // Launch Puppeteer
    const browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();

    // HTML Content for the PDF (Exact design provided by user)
    const content = `<!DOCTYPE html>
<html>
<head>
<style>
@page { margin: 0; size: A4; }
body {
  margin: 0;
  padding: 40px;
  font-family: Georgia, serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-print-color-adjust: exact;
}
.certificate {
  background: white;
  max-width: 800px;
  margin: 20px auto;
  padding: 60px;
  border-radius: 15px;
  box-shadow: 0 10px 50px rgba(0,0,0,0.3);
  border: 10px solid #2c5282;
}
.header {
  text-align: center;
  border-bottom: 3px solid #667eea;
  padding-bottom: 30px;
  margin-bottom: 30px;
}
.logo {
  font-size: 36px;
  font-weight: bold;
  color: #2c5282;
}
.title {
  font-size: 42px;
  color: #2c5282;
  margin: 20px 0;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 2px;
}
.subtitle {
  font-size: 18px;
  color: #666;
  font-style: italic;
}
.recipient {
  font-size: 32px;
  color: #2c5282;
  font-weight: bold;
  text-align: center;
  margin: 30px 0;
  padding: 25px;
  background: #f7fafc;
  border-radius: 10px;
  border-left: 5px solid #667eea;
}
.savings-box {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 40px;
  border-radius: 15px;
  text-align: center;
  margin: 30px 0;
}
.savings-amount {
  font-size: 72px;
  font-weight: bold;
  margin: 20px 0;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.2);
}
.property-details {
  background: #f7fafc;
  padding: 30px;
  border-radius: 10px;
  margin: 30px 0;
  border: 2px solid #e2e8f0;
}
.detail-row {
  display: flex;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid #e2e8f0;
}
.detail-label {
  font-weight: bold;
  color: #2c5282;
}
.benefits-box {
  background: #fff3cd;
  border-left: 4px solid #ffc107;
  padding: 25px;
  border-radius: 5px;
  margin: 30px 0;
}
.benefits-box ul {
  margin: 15px 0;
  padding-left: 25px;
  line-height: 1.8;
}
.seal {
  width: 120px;
  height: 120px;
  border: 6px solid #667eea;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 30px auto;
  font-size: 16px;
  font-weight: bold;
  color: #667eea;
  text-align: center;
  line-height: 1.3;
}
.certificate-number {
  background: #2c5282;
  color: white;
  padding: 12px 25px;
  border-radius: 8px;
  display: inline-block;
  margin: 20px 0;
  font-family: 'Courier New', monospace;
  font-size: 16px;
  letter-spacing: 1px;
}
.footer {
  text-align: center;
  margin-top: 40px;
  padding-top: 30px;
  border-top: 3px solid #667eea;
  color: #666;
  font-size: 14px;
}
</style>
</head>
<body>
<div class="certificate">
  <div class="header">
    <div class="logo">🏡 1on1 HOME</div>
    <div class="title">Seller Savings Certificate™</div>
    <div class="subtitle">Official Home Seller Savings Guarantee</div>
  </div>
  
  <p style="text-align: center; font-size: 18px; color: #666; margin: 20px 0;">
    This certificate is hereby issued to:
  </p>
  
  <div class="recipient">
    ${fName} ${lName}
  </div>
  
  <p style="text-align: center; font-size: 16px; line-height: 1.8; color: #333;">
    Congratulations! You are now eligible to receive <strong>exclusive savings</strong> 
    when selling your Palm Beach County home through the 
    <strong>1on1 Home Seller Advantage System™</strong>.
  </p>
  
  <div class="savings-box">
    <div style="font-size: 24px; opacity: 0.95;">Your Estimated Savings</div>
    <div class="savings-amount">$${estimatedSavings.toLocaleString()}</div>
    <div style="font-size: 18px; opacity: 0.95;">in closing costs and fees</div>
  </div>
  
  <div class="property-details">
    <h3 style="color: #2c5282; margin-bottom: 20px; font-size: 22px;">📋 Property & Certificate Details</h3>
    <div class="detail-row">
      <span class="detail-label">Property Address:</span>
      <span>${pAddress}</span>
    </div>
    <div class="detail-row">
      <span class="detail-label">Owner Name:</span>
      <span>${fName} ${lName}</span>
    </div>
    <div class="detail-row">
      <span class="detail-label">Email:</span>
      <span>${cEmail}</span>
    </div>
    <div class="detail-row">
      <span class="detail-label">Phone:</span>
      <span>${cPhone}</span>
    </div>
    <div class="detail-row">
      <span class="detail-label">Issue Date:</span>
      <span>${issueDate}</span>
    </div>
    <div class="detail-row">
      <span class="detail-label">Valid Until:</span>
      <span>${expiryDate}</span>
    </div>
    <div class="detail-row">
      <span class="detail-label">Certificate Status:</span>
      <span style="color: #48bb78; font-weight: bold;">✓ ACTIVE</span>
    </div>
  </div>
  
  <div class="benefits-box">
    <strong style="font-size: 18px; color: #2c5282;">🎁 What's Included in Your Certificate:</strong>
    <ul>
      <li><strong>Reduced Commission Structure</strong> - Save thousands on agent fees</li>
      <li><strong>Professional Staging Consultation</strong> - Make your home show-ready</li>
      <li><strong>Advanced Digital Marketing Package</strong> - Maximum exposure</li>
      <li><strong>Priority Listing</strong> - Featured on top real estate platforms</li>
      <li><strong>Dedicated 1-on-1 Seller Support</strong> - Personal guidance throughout</li>
      <li><strong>Free Home Valuation</strong> - Know your home's true worth</li>
    </ul>
  </div>
  
  <div style="background: #e6f7ff; border: 2px dashed #1890ff; padding: 20px; border-radius: 8px; margin: 30px 0; text-align: center;">
    <strong style="color: #1890ff; font-size: 18px;">⚡ NEXT STEP:</strong>
    <p style="margin: 10px 0; font-size: 16px;">
      Book your free strategy call to unlock your savings and get a personalized home selling plan.
    </p>
    <p style="margin: 15px 0;">
      <a href="${calendarLink}" style="display: inline-block; background: #1890ff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 16px;">📅 Schedule Your Call Now</a>
    </p>
  </div>
  
  <p style="text-align: center; font-style: italic; color: #666; margin: 30px 0; font-size: 14px;">
    This certificate is valid for 90 days from the issue date and is non-transferable. 
    Terms and conditions apply.
  </p>
  
  <div class="seal">
    CERTIFIED<br>AUTHENTIC<br>SAVINGS
  </div>
  
  <div style="text-align: center;">
    <span class="certificate-number">Certificate #: ${certificateNumber}</span>
  </div>
  
  <div class="footer">
    <p style="font-size: 16px;"><strong>1on1 Home - Palm Beach County Real Estate Specialists</strong></p>
    <p style="margin: 10px 0;">📧 info@1on1home.com | 📞 (555) 123-4567</p>
    <p style="font-size: 12px; margin-top: 20px; color: #999;">
      This certificate represents potential savings based on current market conditions 
      and is subject to property evaluation and final qualification.
    </p>
  </div>
</div>
</body>
</html>`;

    await page.setContent(content);

    // Generate PDF
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '0px',
        bottom: '0px',
        left: '0px',
        right: '0px'
      }
    });

    await browser.close();

    // Convert to Base64
    const pdfBase64 = pdfBuffer.toString('base64');
    const fileName = `1on1-Home-Savings-Certificate-${Date.now()}.pdf`;

    // Save to disk for local viewing
    const pdfDir = path.join(__dirname, 'generated_pdfs');
    if (!fs.existsSync(pdfDir)) {
      fs.mkdirSync(pdfDir);
    }
    fs.writeFileSync(path.join(pdfDir, fileName), pdfBuffer);
    console.log('PDF saved to:', path.join(pdfDir, fileName));

    // Return JSON response with base64 data
    res.json({
      pdf: pdfBase64,
      fileName: fileName,
      message: 'Certificate generated successfully'
    });

  } catch (error) {
    console.error('Error serving PDF:', error);
    res.status(500).json({ error: 'Failed to generate PDF', details: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
