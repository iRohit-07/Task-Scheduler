const cron = require('node-cron');
const db = require('../db/database');

const taskReminder = {
  start() {
    cron.schedule('* * * * *', () => {
      try {
        const now = new Date();
        const in15 = new Date(now.getTime() + 15 * 60 * 1000).toISOString();
        const in1  = new Date(now.getTime() + 1  * 60 * 1000).toISOString();

        // Tasks due in next 15 min, reminder not yet sent
        const upcoming = db.prepare(`
          SELECT t.*, u.email, u.name, u.notifications_enabled
          FROM tasks t
          JOIN users u ON t.user_id = u.id
          WHERE t.is_completed = 0 AND t.reminder_sent = 0
            AND t.due_date >= ? AND t.due_date <= ?
        `).all(in1, in15);

        for (const task of upcoming) {
          if (task.notifications_enabled) {
            const mins = Math.round((new Date(task.due_date) - now) / 60000);
            console.log(`⏰ Reminder: "${task.title}" for ${task.email} — due in ${mins} min`);
            db.prepare('UPDATE tasks SET reminder_sent = 1 WHERE id = ?').run(task.id);
          }
        }

        // Just-overdue tasks
        const justOverdue = db.prepare(`
          SELECT t.title, u.email FROM tasks t
          JOIN users u ON t.user_id = u.id
          WHERE t.is_completed = 0
            AND t.due_date >= ? AND t.due_date <= ?
        `).all(new Date(now.getTime() - 60000).toISOString(), now.toISOString());

        for (const task of justOverdue) {
          console.log(`🚨 Overdue: "${task.title}" for ${task.email}`);
        }
      } catch (err) {
        console.error('Scheduler error:', err.message);
      }
    });

    console.log('📅 Task reminder scheduler started (checks every minute)');
  },
};

module.exports = taskReminder;
