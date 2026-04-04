import cron from 'node-cron';
import webpush from 'web-push';
import { db } from '../db/sqlite.js';

interface NotificationPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  data?: any;
}

class NotificationService {
  private isInitialized = false;

  /**
   * Initialize the notification service with VAPID keys
   */
  public init(): void {
    if (this.isInitialized) return;

    const vapidPublicKey = process.env.VAPID_PUBLIC_KEY;
    const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;
    const vapidEmail = process.env.VAPID_EMAIL || 'mailto:admin@darely.app';

    if (!vapidPublicKey || !vapidPrivateKey) {
      console.warn('VAPID keys not configured. Push notifications will not work.');
      return;
    }

    webpush.setVapidDetails(vapidEmail, vapidPublicKey, vapidPrivateKey);
    this.isInitialized = true;
    
    console.log('Notification service initialized');
  }

  /**
   * Start the daily notification scheduler
   */
  public startScheduler(): void {
    if (!this.isInitialized) {
      console.warn('Notification service not initialized. Skipping scheduler.');
      return;
    }

    // Schedule daily notifications at 9 AM
    cron.schedule('0 9 * * *', async () => {
      console.log('Running daily notification job...');
      await this.sendDailyNotifications();
    }, {
      timezone: 'UTC' // You might want to make this configurable
    });

    // Also schedule evening reminders at 6 PM for incomplete dares
    cron.schedule('0 18 * * *', async () => {
      console.log('Running evening reminder job...');
      await this.sendEveningReminders();
    }, {
      timezone: 'UTC'
    });

    console.log('Notification scheduler started');
  }

  /**
   * Send daily notifications to all users with notifications enabled
   */
  private async sendDailyNotifications(): Promise<void> {
    try {
      // Get all users with notifications enabled who have push subscriptions
      const users = db.prepare(`
        SELECT DISTINCT u.id, u.email, u.current_mode, u.current_streak,
               ps.endpoint, ps.p256dh_key, ps.auth_key
        FROM users u
        JOIN push_subscriptions ps ON u.id = ps.user_id
        WHERE u.notifications_enabled = 1
      `).all() as any[];

      console.log(`Sending daily notifications to ${users.length} users`);

      for (const user of users) {
        try {
          // Check if user has completed today's dare
          const today = new Date().toISOString().split('T')[0];
          const completedToday = db.prepare(`
            SELECT COUNT(*) as count
            FROM dare_logs
            WHERE user_id = ? AND date = ? AND was_completed = 1
          `).get(user.id) as { count: number };

          if (completedToday.count === 0) {
            // Send motivational notification
            const payload = this.createDailyNotificationPayload(user.current_mode, user.current_streak);
            await this.sendNotification(user, payload);
          }
        } catch (error) {
          console.error(`Failed to send notification to user ${user.id}:`, error);
          // Remove invalid subscription
          if (this.isInvalidSubscriptionError(error)) {
            await this.removeInvalidSubscription(user.endpoint);
          }
        }
      }
    } catch (error) {
      console.error('Failed to send daily notifications:', error);
    }
  }

  /**
   * Send evening reminders for incomplete dares
   */
  private async sendEveningReminders(): Promise<void> {
    try {
      const users = db.prepare(`
        SELECT DISTINCT u.id, u.email, u.current_mode, u.current_streak,
               ps.endpoint, ps.p256dh_key, ps.auth_key
        FROM users u
        JOIN push_subscriptions ps ON u.id = ps.user_id
        WHERE u.notifications_enabled = 1
      `).all() as any[];

      console.log(`Sending evening reminders to ${users.length} users`);

      for (const user of users) {
        try {
          // Check if user has completed today's dare
          const today = new Date().toISOString().split('T')[0];
          const completedToday = db.prepare(`
            SELECT COUNT(*) as count
            FROM dare_logs
            WHERE user_id = ? AND date = ? AND was_completed = 1
          `).get(user.id) as { count: number };

          if (completedToday.count === 0) {
            // Send reminder notification
            const payload = this.createReminderNotificationPayload(user.current_mode, user.current_streak);
            await this.sendNotification(user, payload);
          }
        } catch (error) {
          console.error(`Failed to send reminder to user ${user.id}:`, error);
          if (this.isInvalidSubscriptionError(error)) {
            await this.removeInvalidSubscription(user.endpoint);
          }
        }
      }
    } catch (error) {
      console.error('Failed to send evening reminders:', error);
    }
  }

  /**
   * Send congratulatory notification when user completes a dare
   */
  public async sendCompletionNotification(userId: string, streak: number, mode: string): Promise<void> {
    if (!this.isInitialized) return;

    try {
      const subscriptions = db.prepare(`
        SELECT endpoint, p256dh_key, auth_key
        FROM push_subscriptions
        WHERE user_id = ?
      `).all(userId) as any[];

      const payload = this.createCompletionNotificationPayload(mode, streak);

      for (const subscription of subscriptions) {
        try {
          await this.sendNotification(subscription, payload);
        } catch (error) {
          console.error(`Failed to send completion notification:`, error);
          if (this.isInvalidSubscriptionError(error)) {
            await this.removeInvalidSubscription(subscription.endpoint);
          }
        }
      }
    } catch (error) {
      console.error('Failed to send completion notification:', error);
    }
  }

  /**
   * Create daily notification payload based on mode
   */
  private createDailyNotificationPayload(mode: string, streak: number): NotificationPayload {
    const basePayload = {
      icon: '/icon-192x192.png',
      badge: '/icon-72x72.png',
      data: { url: '/' }
    };

    switch (mode) {
      case 'chaos':
        return {
          ...basePayload,
          title: '🎲 Chaos Awaits!',
          body: streak > 0 
            ? `Your ${streak}-day chaos streak is waiting! Ready for today's wild dare?`
            : "Time to embrace the chaos! Your daily dare is ready to shake things up."
        };

      case 'wholesome':
        return {
          ...basePayload,
          title: '🌟 Your Daily Spark!',
          body: streak > 0
            ? `Day ${streak + 1} of your beautiful journey! Your wholesome dare is here to brighten your day.`
            : "A lovely new dare is waiting to add some joy to your day! ✨"
        };

      default: // chill
        return {
          ...basePayload,
          title: '😌 Your Daily Dare',
          body: streak > 0
            ? `Keep your ${streak}-day streak going! Today's chill dare is ready.`
            : "Your daily dose of gentle adventure is here. Take it easy!"
        };
    }
  }

  /**
   * Create reminder notification payload
   */
  private createReminderNotificationPayload(mode: string, streak: number): NotificationPayload {
    const basePayload = {
      icon: '/icon-192x192.png',
      badge: '/icon-72x72.png',
      data: { url: '/' }
    };

    switch (mode) {
      case 'chaos':
        return {
          ...basePayload,
          title: '⏰ Chaos Clock Ticking!',
          body: streak > 0
            ? `Don't let your ${streak}-day streak slip away! Complete today's dare before midnight.`
            : "The day's almost over! Jump into some chaos before it's too late."
        };

      case 'wholesome':
        return {
          ...basePayload,
          title: '🌅 Gentle Reminder',
          body: streak > 0
            ? `Your ${streak}-day journey continues! There's still time to complete today's wholesome dare.`
            : "There's still time to add some brightness to your day! Your dare is waiting. 💫"
        };

      default: // chill
        return {
          ...basePayload,
          title: '🕰️ Friendly Reminder',
          body: streak > 0
            ? `Your ${streak}-day streak is still alive! Complete today's dare when you're ready.`
            : "No pressure, but your daily dare is still waiting if you're up for it."
        };
    }
  }

  /**
   * Create completion notification payload
   */
  private createCompletionNotificationPayload(mode: string, streak: number): NotificationPayload {
    const basePayload = {
      icon: '/icon-192x192.png',
      badge: '/icon-72x72.png',
      data: { url: '/' }
    };

    const isStreakMilestone = streak === 7 || streak === 30 || streak === 100 || streak % 100 === 0;

    switch (mode) {
      case 'chaos':
        return {
          ...basePayload,
          title: isStreakMilestone ? '🔥 CHAOS LEGEND!' : '💥 Chaos Complete!',
          body: isStreakMilestone
            ? `${streak} days of pure chaos! You're absolutely legendary!`
            : `Dare conquered! Your chaos streak is now ${streak} days strong!`
        };

      case 'wholesome':
        return {
          ...basePayload,
          title: isStreakMilestone ? '✨ Shining Star!' : '🌟 Beautiful Work!',
          body: isStreakMilestone
            ? `${streak} days of spreading joy! You're making the world brighter! 🌈`
            : `Dare completed with grace! Your ${streak}-day journey continues beautifully!`
        };

      default: // chill
        return {
          ...basePayload,
          title: isStreakMilestone ? '🏆 Streak Master!' : '✅ Well Done!',
          body: isStreakMilestone
            ? `${streak} days of consistent growth! You're crushing it!`
            : `Another dare completed! Your ${streak}-day streak keeps rolling.`
        };
    }
  }

  /**
   * Send notification to a specific subscription
   */
  private async sendNotification(subscription: any, payload: NotificationPayload): Promise<void> {
    const pushSubscription = {
      endpoint: subscription.endpoint,
      keys: {
        p256dh: subscription.p256dh_key,
        auth: subscription.auth_key
      }
    };

    await webpush.sendNotification(
      pushSubscription,
      JSON.stringify(payload),
      {
        TTL: 24 * 60 * 60, // 24 hours
        urgency: 'normal'
      }
    );
  }

  /**
   * Check if error indicates invalid subscription
   */
  private isInvalidSubscriptionError(error: any): boolean {
    return error.statusCode === 410 || // Gone
           error.statusCode === 404 || // Not Found
           (error.statusCode === 400 && error.body?.includes('invalid'));
  }

  /**
   * Remove invalid subscription from database
   */
  private async removeInvalidSubscription(endpoint: string): Promise<void> {
    try {
      db.prepare('DELETE FROM push_subscriptions WHERE endpoint = ?').run(endpoint);
      console.log('Removed invalid subscription:', endpoint);
    } catch (error) {
      console.error('Failed to remove invalid subscription:', error);
    }
  }

  /**
   * Send test notification (for development/testing)
   */
  public async sendTestNotification(userId: string): Promise<void> {
    if (!this.isInitialized) {
      throw new Error('Notification service not initialized');
    }

    const subscriptions = db.prepare(`
      SELECT endpoint, p256dh_key, auth_key
      FROM push_subscriptions
      WHERE user_id = ?
    `).all(userId) as any[];

    if (subscriptions.length === 0) {
      throw new Error('No push subscriptions found for user');
    }

    const payload: NotificationPayload = {
      title: '🧪 Test Notification',
      body: 'This is a test notification from Darely!',
      icon: '/icon-192x192.png',
      badge: '/icon-72x72.png',
      data: { url: '/' }
    };

    for (const subscription of subscriptions) {
      await this.sendNotification(subscription, payload);
    }
  }
}

export const notificationService = new NotificationService();