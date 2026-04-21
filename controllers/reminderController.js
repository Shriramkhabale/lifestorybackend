const cron = require('node-cron');
const { sendReminderEmail } = require('../utils/emailService');

// In-memory store for active cron jobs (to allow deletion)
const activeJobs = new Map();

const scheduleReminder = async (req, res) => {
  const { id, title, date, time, description, email, reminderDays } = req.body;

  if (!email || !date || !title) {
    return res.status(400).json({ success: false, message: 'Email, date, and title are required' });
  }

  try {
    // 1. Cleanup existing jobs for this ID if updating
    if (activeJobs.has(id)) {
      activeJobs.get(id).forEach(job => job.stop());
      activeJobs.delete(id);
    }

    const jobsForThisEvent = [];

    // 2. Schedule a cron job for each reminder day
    const eventDate = new Date(date);
    
    reminderDays.forEach(daysBefore => {
      const reminderDate = new Date(eventDate);
      reminderDate.setDate(reminderDate.getDate() - daysBefore);
      
      // Default time if not provided: 9:00 AM
      let [hours, minutes] = (time || '09:00').split(':').map(Number);
      
      // Cron format: min hour day month *
      const cronExpr = `${minutes} ${hours} ${reminderDate.getDate()} ${reminderDate.getMonth() + 1} *`;
      
      console.log(`Scheduling reminder for ${title} on ${cronExpr} (${daysBefore} days before)`);

      const job = cron.schedule(cronExpr, async () => {
        console.log(`Executing scheduled reminder for: ${title}`);
        await sendReminderEmail(email, title, date, time, description);
      });

      jobsForThisEvent.push(job);
    });

    activeJobs.set(id, jobsForThisEvent);

    return res.status(200).json({ 
      success: true, 
      message: `Successfully scheduled ${reminderDays.length} reminders` 
    });

  } catch (error) {
    console.error('Scheduling failed:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteReminder = async (req, res) => {
  const { id } = req.body;

  if (activeJobs.has(id)) {
    activeJobs.get(id).forEach(job => job.stop());
    activeJobs.delete(id);
    console.log(`Deleted reminders for ID: ${id}`);
    return res.status(200).json({ success: true, message: 'Reminders deleted' });
  }

  return res.status(404).json({ success: false, message: 'No reminders found for this ID' });
};

module.exports = { scheduleReminder, deleteReminder };
