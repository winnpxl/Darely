import { validatePushEndpoint } from './pushValidation.js'
import cron from 'node-cron'
import webpush from 'web-push'
import { query } from '../db/index.js'

interface NotificationPayload {
  title: string
  body: string
  icon?: string
  badge?: string
  data?: any
}

class NotificationService {
  private isInitialized = false

  /**
   * Initialize the notification service with VAPID keys
   */
  public init(): void {
    if (this.isInitialized) return

    const vapidPublicKey = process.env.VAPID_PUBLIC_KEY
    const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY
    const vapidEmail = process.env.VAPID_EMAIL || 'mailto:admin@darely.app'

    if (!vapidPublicKey || !vapidPrivateKey) {
      console.warn(
        'VAPID keys not configured. Push notifications will not work.'
      )
      return
    }

    webpush.setVapidDetails(vapidEmail, vapidPublicKey, vapidPrivateKey)
    this.isInitialized = true

    console.log('Notification service initialized')
  }

  public async runScheduledNotifications(): Promise<boolean> {
    if (!this.isInitialized) return false;
    await this.processScheduledNotifications();
    return true;
  }

  /**
   * Start the notification scheduler
   */
  public startScheduler(): void {
    if (!this.isInitialized) {
      console.warn('Notification service not initialized. Skipping scheduler.')
      return
    }

    // Run every hour at the top of the hour to check for users in various timezones
    cron.schedule('0 * * * *', async () => {
      console.log('Running hourly notification check...')
      try { await this.processScheduledNotifications() }
      catch (error) { console.error('Scheduled reminder run failed:', error) }
    })

    // Run a quick check on startup to see if we should send any notifications now
    this.processScheduledNotifications().catch((err) =>
      console.error('Error in initial notification process:', err)
    )

    console.log('Notification scheduler started (hourly check enabled)')
  }

  /**
   * Process all notifications that should be sent in the current hour
   */
  private async processScheduledNotifications(): Promise<void> {
    try {
      // Get all users with notifications enabled who have push subscriptions
      // We'll filter them by their local time
      const users = (
        await query(
          `
        SELECT DISTINCT u.id, u.email, u.current_mode, u.current_streak, u.timezone,
               ps.endpoint, ps.p256dh_key, ps.auth_key
        FROM users u
        JOIN push_subscriptions ps ON u.id = ps.user_id
        WHERE u.notifications_enabled = true
      `,
          []
        )
      ).rows as any[]

      if (users.length === 0) return

      const now = new Date()
      let sentCount = 0

      for (const user of users) {
        const timezone = user.timezone || 'UTC'
        const localHour = this.getLocalHour(now, timezone)

        // Daily morning notification at 9 AM
        if (localHour === 9) {
          await this.sendTimedNotification(user, 'daily', now)
          sentCount++
        }
        // Evening reminder at 6 PM (18:00)
        else if (localHour === 18) {
          await this.sendTimedNotification(user, 'evening', now)
          sentCount++
        }
      }

      if (sentCount > 0) {
        console.log(
          `Processed scheduled notifications. Sent ${sentCount} notifications across timezones.`
        )
      }
    } catch (error) {
      console.error('Failed to process scheduled notifications:', error)
      throw error
    }
  }

  /**
   * Get the current hour in a specific timezone (0-23)
   */
  private getLocalHour(date: Date, timezone: string): number {
    try {
      const timeString = date.toLocaleString('en-US', {
        timeZone: timezone,
        hour: 'numeric',
        hour12: false,
      })
      return parseInt(timeString)
    } catch (e) {
      // Fallback to UTC if timezone is invalid
      return date.getUTCHours()
    }
  }

  /**
   * Get the current local date in YYYY-MM-DD format for a specific timezone
   */
  private getLocalDateString(date: Date, timezone: string): string {
    try {
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      })
      const parts = formatter.formatToParts(date)
      const year = parts.find((p) => p.type === 'year')?.value
      const month = parts.find((p) => p.type === 'month')?.value
      const day = parts.find((p) => p.type === 'day')?.value
      return `${year}-${month}-${day}`
    } catch (e) {
      // Fallback to UTC date
      return date.getUTCDate().toString().padStart(2, '0')
    }
  }

  /**
   * Send a timed notification to a specific user if they haven't completed their dare
   */
  private async sendTimedNotification(
    user: any,
    type: 'daily' | 'evening',
    now: Date
  ): Promise<void> {
    try {
      const timezone = user.timezone || 'UTC'
      const localDate = this.getLocalDateString(now, timezone)

      // Check if user has completed today's dare
      const completedToday = (
        await query(
          `
        SELECT COUNT(*) as count
        FROM dare_logs
        WHERE user_id = $1 AND assigned_date = $2 AND was_completed = true
      `,
          [user.id, localDate]
        )
      ).rows[0] as { count: number }

      if (Number(completedToday.count) === 0) {
        const payload =
          type === 'daily'
            ? this.createDailyNotificationPayload(
                user.current_mode,
                user.current_streak
              )
            : this.createReminderNotificationPayload(
                user.current_mode,
                user.current_streak
              )

        await this.sendNotification(user, payload)
      }
    } catch (error) {
      console.error(
        `Failed to send ${type} notification to user ${user.id}:`,
        error
      )
      if (this.isInvalidSubscriptionError(error)) {
        await this.removeInvalidSubscription(user.endpoint)
      }
    }
  }

  /**
   * Send congratulatory notification when user completes a dare
   */
  public async sendCompletionNotification(
    userId: string,
    streak: number,
    mode: string
  ): Promise<void> {
    if (!this.isInitialized) return

    try {
      const subscriptions = (
        await query(
          `
        SELECT endpoint, p256dh_key, auth_key
        FROM push_subscriptions
        WHERE user_id = $1
      `,
          [userId]
        )
      ).rows as any[]

      const payload = this.createCompletionNotificationPayload(mode, streak)

      for (const subscription of subscriptions) {
        try {
          await this.sendNotification(subscription, payload)
        } catch (error) {
          console.error(`Failed to send completion notification:`, error)
          if (this.isInvalidSubscriptionError(error)) {
            await this.removeInvalidSubscription(subscription.endpoint)
          }
        }
      }
    } catch (error) {
      console.error('Failed to send completion notification:', error)
    }
  }

  /**
   * Create daily notification payload based on mode
   */
  private createDailyNotificationPayload(
    mode: string,
    streak: number
  ): NotificationPayload {
    const basePayload = {
      icon: '/icon-192x192.png',
      badge: '/icon-72x72.png',
      data: { url: '/' },
    }

    switch (mode) {
      case 'chaos':
        return {
          ...basePayload,
          title: '🎲 Chaos Awaits!',
          body:
            streak > 0
              ? `Your ${streak}-day chaos streak is waiting! Ready for today's wild dare?`
              : 'Time to embrace the chaos! Your daily dare is ready to shake things up.',
        }

      case 'wholesome':
        return {
          ...basePayload,
          title: '🌟 Your Daily Spark!',
          body:
            streak > 0
              ? `Day ${streak + 1} of your beautiful journey! Your wholesome dare is here to brighten your day.`
              : 'A lovely new dare is waiting to add some joy to your day! ✨',
        }

      default: // chill
        return {
          ...basePayload,
          title: '😌 Your Daily Dare',
          body:
            streak > 0
              ? `Keep your ${streak}-day streak going! Today's chill dare is ready.`
              : 'Your daily dose of gentle adventure is here. Take it easy!',
        }
    }
  }

  /**
   * Create reminder notification payload
   */
  private createReminderNotificationPayload(
    mode: string,
    streak: number
  ): NotificationPayload {
    const basePayload = {
      icon: '/icon-192x192.png',
      badge: '/icon-72x72.png',
      data: { url: '/' },
    }

    switch (mode) {
      case 'chaos':
        return {
          ...basePayload,
          title: '⏰ Chaos Clock Ticking!',
          body:
            streak > 0
              ? `Don't let your ${streak}-day streak slip away! Complete today's dare before midnight.`
              : "The day's almost over! Jump into some chaos before it's too late.",
        }

      case 'wholesome':
        return {
          ...basePayload,
          title: '🌅 Gentle Reminder',
          body:
            streak > 0
              ? `Your ${streak}-day journey continues! There's still time to complete today's wholesome dare.`
              : "There's still time to add some brightness to your day! Your dare is waiting. 💫",
        }

      default: // chill
        return {
          ...basePayload,
          title: '🕰️ Friendly Reminder',
          body:
            streak > 0
              ? `Your ${streak}-day streak is still alive! Complete today's dare when you're ready.`
              : "No pressure, but your daily dare is still waiting if you're up for it.",
        }
    }
  }

  /**
   * Create completion notification payload
   */
  private createCompletionNotificationPayload(
    mode: string,
    streak: number
  ): NotificationPayload {
    const basePayload = {
      icon: '/icon-192x192.png',
      badge: '/icon-72x72.png',
      data: { url: '/' },
    }

    const isStreakMilestone =
      streak === 7 || streak === 30 || streak === 100 || streak % 100 === 0

    switch (mode) {
      case 'chaos':
        return {
          ...basePayload,
          title: isStreakMilestone ? '🔥 CHAOS LEGEND!' : '💥 Chaos Complete!',
          body: isStreakMilestone
            ? `${streak} days of pure chaos! You're absolutely legendary!`
            : `Dare conquered! Your chaos streak is now ${streak} days strong!`,
        }

      case 'wholesome':
        return {
          ...basePayload,
          title: isStreakMilestone ? '✨ Shining Star!' : '🌟 Beautiful Work!',
          body: isStreakMilestone
            ? `${streak} days of spreading joy! You're making the world brighter! 🌈`
            : `Dare completed with grace! Your ${streak}-day journey continues beautifully!`,
        }

      default: // chill
        return {
          ...basePayload,
          title: isStreakMilestone ? '🏆 Streak Master!' : '✅ Well Done!',
          body: isStreakMilestone
            ? `${streak} days of consistent growth! You're crushing it!`
            : `Another dare completed! Your ${streak}-day streak keeps rolling.`,
        }
    }
  }

  /**
   * Send notification to a specific subscription
   */
  private async sendNotification(
    subscription: any,
    payload: NotificationPayload
  ): Promise<void> {
    validatePushEndpoint(subscription.endpoint)
    const pushSubscription = {
      endpoint: subscription.endpoint,
      keys: {
        p256dh: subscription.p256dh_key,
        auth: subscription.auth_key,
      },
    }

    await webpush.sendNotification(pushSubscription, JSON.stringify(payload), {
      timeout: 10000,
      TTL: 24 * 60 * 60, // 24 hours
      urgency: 'normal',
    })
  }

  /**
   * Check if error indicates invalid subscription
   */
  private isInvalidSubscriptionError(error: any): boolean {
    return (
      error.statusCode === 410 || // Gone
      error.statusCode === 404 || // Not Found
      (error.statusCode === 400 && error.body?.includes('invalid'))
    )
  }

  /**
   * Remove invalid subscription from database
   */
  private async removeInvalidSubscription(endpoint: string): Promise<void> {
    try {
      await query('DELETE FROM push_subscriptions WHERE endpoint = $1', [
        endpoint,
      ])
      console.log('Removed invalid subscription:', endpoint)
    } catch (error) {
      console.error('Failed to remove invalid subscription:', error)
    }
  }

  /**
   * Send test notification (for development/testing)
   */
  public async sendTestNotification(userId: string): Promise<void> {
    if (!this.isInitialized) {
      throw new Error('Notification service not initialized')
    }

    const subscriptions = (
      await query(
        `
      SELECT endpoint, p256dh_key, auth_key
      FROM push_subscriptions
      WHERE user_id = $1
    `,
        [userId]
      )
    ).rows as any[]

    if (subscriptions.length === 0) {
      throw new Error('No push subscriptions found for user')
    }

    const payload: NotificationPayload = {
      title: '🧪 Test Notification',
      body: 'This is a test notification from Darely!',
      icon: '/icon-192x192.png',
      badge: '/icon-72x72.png',
      data: { url: '/' },
    }

    for (const subscription of subscriptions) {
      await this.sendNotification(subscription, payload)
    }
  }
}

export const notificationService = new NotificationService()
