const nodemailer = require('nodemailer');

const sendOTPEmail = async (email, otp) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });

  const mailOptions = {
    from: `${process.env.GMAIL_USER}`,
    to: email,
    subject: 'Verification Code for LifeStory AI',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
        <h2 style="color: #4f46e5; text-align: center;">Welcome to LifeStory AI</h2>
        <p>Your verification code is:</p>
        <div style="background: #f3f4f6; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #4f46e5; border-radius: 8px;">
          ${otp}
        </div>
        <p>This code will expire in 10 minutes.</p>
        <p>If you did not request this, please ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="font-size: 12px; color: #666; text-align: center;">&copy; 2026 LifeStory AI. All rights reserved.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Email sending failed:', error);
    return { success: false, error: error.message };
  }
};

const sendReminderEmail = async (email, title, date, time, description) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });

  const mailOptions = {
    from: `${process.env.GMAIL_USER}`,
    to: email,
    subject: `Reminder: ${title}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px; background-color: #f9fafb;">
        <h2 style="color: #6366f1; text-align: center;">Memory Box Reminder</h2>
        <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #6366f1;">
          <h3 style="margin-top: 0;">${title}</h3>
          <p><strong>Date:</strong> ${date}</p>
          ${time ? `<p><strong>Time:</strong> ${time}</p>` : ''}
          ${description ? `<p style="padding: 10px; background: #f3f4f6; border-radius: 4px;">${description}</p>` : ''}
        </div>
        <p style="margin-top: 20px; text-align: center;">
          <a href="https://humanityfirst.org.in" style="background: #6366f1; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;">View Your Calendar</a>
        </p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="font-size: 12px; color: #666; text-align: center;">&copy; 2026 LifeStory AI. All rights reserved.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Email sending failed:', error);
    return { success: false, error: error.message };
  }
};

module.exports = { sendOTPEmail, sendReminderEmail };