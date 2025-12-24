/**
 * Notification Initialization Hook
 * Initializes push notifications and sets up listeners
 */

import { useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import notificationService from '../services/notification.service';
import { useNotificationStore } from '../stores/notificationStore';

export function useNotificationInit() {
  const router = useRouter();
  const {
    pushEnabled,
    reminders,
    achievements,
    weeklyReport,
    reminderTime,
    reminderDays,
    addScheduledNotification,
    clearScheduledNotifications,
  } = useNotificationStore();

  const notificationListener = useRef<Notifications.Subscription>();
  const responseListener = useRef<Notifications.Subscription>();
  const initialized = useRef(false);

  useEffect(() => {
    // Only initialize once
    if (initialized.current) return;
    initialized.current = true;

    // Initialize notification service
    initializeNotifications();

    // Set up notification listeners
    setupListeners();

    // Cleanup on unmount
    return () => {
      if (notificationListener.current) {
        Notifications.removeNotificationSubscription(notificationListener.current);
      }
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
    };
  }, []);

  // Re-schedule notifications when settings change
  useEffect(() => {
    if (!initialized.current) return;

    scheduleNotifications();
  }, [pushEnabled, reminders, achievements, weeklyReport, reminderTime, reminderDays]);

  /**
   * Initialize notification service
   */
  const initializeNotifications = async () => {
    try {
      await notificationService.initialize();
      console.log('Notifications initialized');

      // Schedule initial notifications if enabled
      if (pushEnabled) {
        await scheduleNotifications();
      }
    } catch (error) {
      console.error('Error initializing notifications:', error);
    }
  };

  /**
   * Set up notification listeners
   */
  const setupListeners = () => {
    // Listener for notifications received while app is foregrounded
    notificationListener.current = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log('Notification received:', notification);

        // Update badge count
        notificationService.setBadgeCount(1);
      }
    );

    // Listener for notification responses (user tapped notification)
    responseListener.current = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        console.log('Notification tapped:', response);

        // Clear badge
        notificationService.clearBadge();

        // Handle navigation based on notification type
        const data = response.notification.request.content.data;
        handleNotificationNavigation(data);
      }
    );
  };

  /**
   * Handle navigation when notification is tapped
   */
  const handleNotificationNavigation = (data: Record<string, any>) => {
    try {
      const { type, habitId, screen } = data;

      if (screen) {
        // Navigate to specific screen
        router.push(screen);
      } else if (type === 'reminder' && habitId) {
        // Navigate to habit detail (if such screen exists)
        router.push('/(tabs)');
      } else if (type === 'achievement') {
        // Navigate to progress/achievements
        router.push('/(tabs)/progress');
      } else if (type === 'weekly_report') {
        // Navigate to progress/stats
        router.push('/(tabs)/progress');
      } else {
        // Default to home
        router.push('/(tabs)');
      }
    } catch (error) {
      console.error('Error handling notification navigation:', error);
    }
  };

  /**
   * Schedule all enabled notifications
   */
  const scheduleNotifications = async () => {
    try {
      // Cancel existing scheduled notifications
      await notificationService.cancelAllNotifications();
      clearScheduledNotifications();

      if (!pushEnabled) {
        console.log('Push notifications disabled, skipping scheduling');
        return;
      }

      const scheduledIds: string[] = [];

      // Schedule daily reminders
      if (reminders && reminderDays.length > 0) {
        const reminderId = await notificationService.scheduleDailyReminder(
          reminderTime.hour,
          reminderTime.minute,
          'Time for your habits!',
          'Don\'t forget to check in and track your progress today.'
        );

        if (reminderId) {
          scheduledIds.push(reminderId);
          console.log('Daily reminder scheduled');
        }
      }

      // Schedule weekly report (Monday at 9 AM)
      if (weeklyReport) {
        const reportId = await notificationService.scheduleWeeklyReminder(
          2, // Monday
          9,
          0,
          'Weekly Progress Report',
          'Check out your habit streak progress from last week!'
        );

        if (reportId) {
          scheduledIds.push(reportId);
          console.log('Weekly report scheduled');
        }
      }

      // Store scheduled notification IDs
      scheduledIds.forEach((id) => addScheduledNotification(id));

      console.log(`Scheduled ${scheduledIds.length} notifications`);
    } catch (error) {
      console.error('Error scheduling notifications:', error);
    }
  };
}

export default useNotificationInit;
