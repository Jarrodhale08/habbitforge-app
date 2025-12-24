/**
 * Notification Store
 * Manages notification settings with AsyncStorage persistence
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ReminderTime {
  hour: number;
  minute: number;
}

export interface NotificationSettings {
  // Master toggle
  pushEnabled: boolean;

  // Notification types
  reminders: boolean;
  achievements: boolean;
  weeklyReport: boolean;
  marketing: boolean;

  // Reminder configuration
  reminderTime: ReminderTime;
  reminderDays: number[]; // 0-6 for Sunday-Saturday

  // Scheduled notification IDs (for cancellation)
  scheduledNotificationIds: string[];
}

interface NotificationState extends NotificationSettings {
  // Actions
  togglePushEnabled: () => void;
  toggleReminders: () => void;
  toggleAchievements: () => void;
  toggleWeeklyReport: () => void;
  toggleMarketing: () => void;
  setReminderTime: (hour: number, minute: number) => void;
  setReminderDays: (days: number[]) => void;
  toggleReminderDay: (day: number) => void;
  addScheduledNotification: (id: string) => void;
  removeScheduledNotification: (id: string) => void;
  clearScheduledNotifications: () => void;
  reset: () => void;
}

const defaultSettings: NotificationSettings = {
  pushEnabled: false,
  reminders: true,
  achievements: true,
  weeklyReport: true,
  marketing: false,
  reminderTime: {
    hour: 9,
    minute: 0,
  },
  reminderDays: [1, 2, 3, 4, 5, 6, 7], // All days
  scheduledNotificationIds: [],
};

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => ({
      ...defaultSettings,

      /**
       * Toggle push notifications master switch
       */
      togglePushEnabled: () => {
        set((state) => ({ pushEnabled: !state.pushEnabled }));
      },

      /**
       * Toggle daily reminders
       */
      toggleReminders: () => {
        set((state) => ({ reminders: !state.reminders }));
      },

      /**
       * Toggle achievement notifications
       */
      toggleAchievements: () => {
        set((state) => ({ achievements: !state.achievements }));
      },

      /**
       * Toggle weekly report notifications
       */
      toggleWeeklyReport: () => {
        set((state) => ({ weeklyReport: !state.weeklyReport }));
      },

      /**
       * Toggle marketing notifications
       */
      toggleMarketing: () => {
        set((state) => ({ marketing: !state.marketing }));
      },

      /**
       * Set reminder time
       */
      setReminderTime: (hour: number, minute: number) => {
        set({
          reminderTime: { hour, minute },
        });
      },

      /**
       * Set reminder days (replaces all)
       */
      setReminderDays: (days: number[]) => {
        set({ reminderDays: days });
      },

      /**
       * Toggle a specific reminder day
       */
      toggleReminderDay: (day: number) => {
        set((state) => {
          const currentDays = state.reminderDays;
          const dayIndex = currentDays.indexOf(day);

          if (dayIndex > -1) {
            // Remove day
            return {
              reminderDays: currentDays.filter((d) => d !== day),
            };
          } else {
            // Add day
            return {
              reminderDays: [...currentDays, day].sort(),
            };
          }
        });
      },

      /**
       * Add a scheduled notification ID
       */
      addScheduledNotification: (id: string) => {
        set((state) => ({
          scheduledNotificationIds: [...state.scheduledNotificationIds, id],
        }));
      },

      /**
       * Remove a scheduled notification ID
       */
      removeScheduledNotification: (id: string) => {
        set((state) => ({
          scheduledNotificationIds: state.scheduledNotificationIds.filter(
            (notifId) => notifId !== id
          ),
        }));
      },

      /**
       * Clear all scheduled notification IDs
       */
      clearScheduledNotifications: () => {
        set({ scheduledNotificationIds: [] });
      },

      /**
       * Reset to default settings
       */
      reset: () => {
        set(defaultSettings);
      },
    }),
    {
      name: 'habitforge-notifications',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export default useNotificationStore;
