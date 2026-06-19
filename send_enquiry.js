import nodemailer from 'nodemailer';

export default async function handler(req, res) {
  // Only accept POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    const { fullName, email, phone, subject, message } = req.body;

    // Validate inputs
    if (!fullName || !email || !phone || !subject || !message) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, message: 'Invalid email address.' });
    }

    // Configure email transporter
    // Using Gmail as example - you can use any email service
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    // Email to business
    const businessEmailContent = `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; color: #333; }
            .container { max-width: 600px; margin: 0 auto; border: 1px solid #ddd; padding: 20px; }
            .header { background-color: #D4AF37; color: white; padding: 15px; text-align: center; font-size: 18px; font-weight: bold; }
            .content { padding: 20px; }
            .field { margin-bottom: 15px; }
            .label { font-weight: bold; color: #2C3E50; }
            .value { padding: 8px 0; }
            .footer { background-color: #f5f5f5; padding: 15px; text-align: center; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class='container'>
            <div class='header'>New Enquiry from BVER GROUP Website</div>
            <div class='content'>
              <div class='field'>
                <div class='label'>Full Name:</div>
                <div class='value'>${fullName}</div>
              </div>
              <div class='field'>
                <div class='label'>Email Address:</div>
                <div class='value'><a href='mailto:${email}'>${email}</a></div>
              </div>
              <div class='field'>
                <div class='label'>Phone Number:</div>
                <div class='value'>${phone}</div>
              </div>
              <div class='field'>
                <div class='label'>Service Required:</div>
                <div class='value'>${subject}</div>
              </div>
              <div class='field'>
                <div class='label'>Message:</div>
                <div class='value'>${message.replace(/\n/g, '<br>')}</div>
              </div>
            </div>
            <div class='footer'>
              <p>This is an automated enquiry from your BVER GROUP website. Please reply directly to the customer's email address.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    // Email to user (confirmation)
    const userEmailContent = `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; color: #333; }
            .container { max-width: 600px; margin: 0 auto; border: 1px solid #ddd; padding: 20px; }
            .header { background-color: #D4AF37; color: white; padding: 15px; text-align: center; font-size: 18px; font-weight: bold; }
            .content { padding: 20px; }
            .footer { background-color: #f5f5f5; padding: 15px; text-align: center; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class='container'>
            <div class='header'>BVER GROUP</div>
            <div class='content'>
              <p>Dear ${fullName},</p>
              <p>Thank you for contacting BVER GROUP!</p>
              <p>We have received your enquiry and will review it shortly. Our team will get back to you within 24 hours.</p>
              <p>If you have any urgent matters, please don't hesitate to reach out via WhatsApp or phone.</p>
              <p>Best regards,<br><strong>BVER GROUP Team</strong></p>
            </div>
            <div class='footer'>
              <p>&copy; 2026 BVER GROUP. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    // Send email to business
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: 'info@bvergroup.net',
      subject: `BVER GROUP - New Enquiry - ${subject}`,
      html: businessEmailContent,
      replyTo: email,
    });

    // Send confirmation email to user
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'BVER GROUP - We Received Your Enquiry',
      html: userEmailContent,
    });

    return res.status(200).json({
      success: true,
      message: 'Thank you! Your enquiry has been submitted successfully. We\'ll contact you soon.',
    });
  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({
      success: false,
      message: 'An error occurred. Please try again later.',
    });
  }
}
