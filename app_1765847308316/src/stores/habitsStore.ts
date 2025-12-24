/**
 * Habits Store - Zustand with Supabase Sync
 *
 * Manages habit tracking with local caching and cloud synchronization.
 * Uses multi-tenant isolation via app_id.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase, APP_ID, getCurrentUser } from '../services/supabase';

// Habit frequency options
export type HabitFrequency = 'daily' | 'weekly' | 'monthly';

// Habit category for organization
export type HabitCategory =
  | 'health'
  | 'fitness'
  | 'mindfulness'
  | 'productivity'
  | 'learning'
  | 'social'
  | 'finance'
  | 'other';

// Core habit interface
export interface Habit {
  id: string;
  user_id: string;
  app_id: string;
  name: string;
  description?: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  target_count: number; // How many times per frequency period
  icon?: string; // Ionicons name
  color?: string; // Hex color
  reminder_enabled: boolean;
  reminder_time?: string; // HH:mm format
  reminder_days?: number[]; // 0-6 for Sunday-Saturday
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

// Habit completion log
export interface HabitLog {
  id: string;
  habit_id: string;
  user_id: string;
  app_id: string;
  completed_at: string; // ISO date string
  notes?: string;
  created_at: string;
}

// Daily progress summary
export interface DailyProgress {
  date: string; // YYYY-MM-DD
  total_habits: number;
  completed_habits: number;
  completion_rate: number;
}

// Streak information
export interface StreakInfo {
  habit_id: string;
  current_streak: number;
  longest_streak: number;
  last_completed?: string;
}

interface HabitsState {
  // Data
  habits: Habit[];
  logs: HabitLog[];
  streaks: Map<string, StreakInfo>;

  // UI state
  loading: boolean;
  syncing: boolean;
  error: string | null;
  lastSyncedAt: string | null;

  // Actions - Habits CRUD
  fetchHabits: () => Promise<void>;
  addHabit: (habit: Omit<Habit, 'id' | 'user_id' | 'app_id' | 'created_at' | 'updated_at'>) => Promise<Habit | null>;
  updateHabit: (id: string, data: Partial<Habit>) => Promise<boolean>;
  deleteHabit: (id: string) => Promise<boolean>;
  archiveHabit: (id: string) => Promise<boolean>;

  // Actions - Logging
  logCompletion: (habitId: string, notes?: string) => Promise<boolean>;
  removeLog: (logId: string) => Promise<boolean>;
  getTodayLogs: () => HabitLog[];
  isHabitCompletedToday: (habitId: string) => boolean;
  getHabitCompletionsToday: (habitId: string) => number;

  // Actions - Streaks
  calculateStreaks: () => void;
  getStreak: (habitId: string) => StreakInfo | null;

  // Actions - Progress
  getDailyProgress: (date?: string) => DailyProgress;
  getWeeklyProgress: () => DailyProgress[];

  // Actions - Sync
  syncToSupabase: () => Promise<void>;

  // Actions - Utility
  clearError: () => void;
  reset: () => void;
}

// Helper: Get today's date in YYYY-MM-DD format
const getTodayDate = (): string => {
  return new Date().toISOString().split('T')[0];
};

// Helper: Generate UUID
const generateId = (): string => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

export const useHabitsStore = create<HabitsState>()(
  persist(
    (set, get) => ({
      // Initial state
      habits: [],
      logs: [],
      streaks: new Map(),
      loading: false,
      syncing: false,
      error: null,
      lastSyncedAt: null,

      // Fetch habits from Supabase
      fetchHabits: async () => {
        set({ loading: true, error: null });
        try {
          const user = await getCurrentUser();
          if (!user) {
            set({ loading: false });
            return;
          }

          // Fetch habits
          const { data: habits, error: habitsError } = await supabase
            .from('habits')
            .select('*')
            .eq('app_id', APP_ID)
            .eq('user_id', user.id)
            .eq('is_archived', false)
            .order('created_at', { ascending: false });

          if (habitsError) throw habitsError;

          // Fetch logs for last 30 days
          const thirtyDaysAgo = new Date();
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

          const { data: logs, error: logsError } = await supabase
            .from('habit_logs')
            .select('*')
            .eq('app_id', APP_ID)
            .eq('user_id', user.id)
            .gte('completed_at', thirtyDaysAgo.toISOString())
            .order('completed_at', { ascending: false });

          if (logsError) throw logsError;

          set({
            habits: habits || [],
            logs: logs || [],
            loading: false,
            lastSyncedAt: new Date().toISOString()
          });

          // Calculate streaks after loading
          get().calculateStreaks();
        } catch (error) {
          console.error('Error fetching habits:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to load habits',
            loading: false
          });
        }
      },

      // Add a new habit
      addHabit: async (habitData) => {
        set({ loading: true, error: null });
        try {
          const user = await getCurrentUser();
          if (!user) {
            set({ loading: false, error: 'Must be logged in to add habits' });
            return null;
          }

          const now = new Date().toISOString();
          const newHabit: Habit = {
            id: generateId(),
            user_id: user.id,
            app_id: APP_ID,
            ...habitData,
            is_archived: false,
            created_at: now,
            updated_at: now,
          };

          const { data, error } = await supabase
            .from('habits')
            .insert(newHabit)
            .select()
            .single();

          if (error) throw error;

          set((state) => ({
            habits: [data || newHabit, ...state.habits],
            loading: false
          }));

          return data || newHabit;
        } catch (error) {
          console.error('Error adding habit:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to add habit',
            loading: false
          });
          return null;
        }
      },

      // Update an existing habit
      updateHabit: async (id, data) => {
        set({ loading: true, error: null });
        try {
          const updates = {
            ...data,
            updated_at: new Date().toISOString()
          };

          const { error } = await supabase
            .from('habits')
            .update(updates)
            .eq('id', id)
            .eq('app_id', APP_ID);

          if (error) throw error;

          set((state) => ({
            habits: state.habits.map((h) =>
              h.id === id ? { ...h, ...updates } : h
            ),
            loading: false
          }));

          return true;
        } catch (error) {
          console.error('Error updating habit:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to update habit',
            loading: false
          });
          return false;
        }
      },

      // Delete a habit permanently
      deleteHabit: async (id) => {
        set({ loading: true, error: null });
        try {
          const { error } = await supabase
            .from('habits')
            .delete()
            .eq('id', id)
            .eq('app_id', APP_ID);

          if (error) throw error;

          set((state) => ({
            habits: state.habits.filter((h) => h.id !== id),
            logs: state.logs.filter((l) => l.habit_id !== id),
            loading: false
          }));

          return true;
        } catch (error) {
          console.error('Error deleting habit:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to delete habit',
            loading: false
          });
          return false;
        }
      },

      // Archive a habit (soft delete)
      archiveHabit: async (id) => {
        return get().updateHabit(id, { is_archived: true });
      },

      // Log a habit completion
      logCompletion: async (habitId, notes) => {
        set({ loading: true, error: null });
        try {
          const user = await getCurrentUser();
          if (!user) {
            set({ loading: false, error: 'Must be logged in to log habits' });
            return false;
          }

          const now = new Date().toISOString();
          const newLog: HabitLog = {
            id: generateId(),
            habit_id: habitId,
            user_id: user.id,
            app_id: APP_ID,
            completed_at: now,
            notes,
            created_at: now,
          };

          const { data, error } = await supabase
            .from('habit_logs')
            .insert(newLog)
            .select()
            .single();

          if (error) throw error;

          set((state) => ({
            logs: [data || newLog, ...state.logs],
            loading: false
          }));

          // Recalculate streaks
          get().calculateStreaks();

          return true;
        } catch (error) {
          console.error('Error logging completion:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to log completion',
            loading: false
          });
          return false;
        }
      },

      // Remove a log entry
      removeLog: async (logId) => {
        set({ loading: true, error: null });
        try {
          const { error } = await supabase
            .from('habit_logs')
            .delete()
            .eq('id', logId)
            .eq('app_id', APP_ID);

          if (error) throw error;

          set((state) => ({
            logs: state.logs.filter((l) => l.id !== logId),
            loading: false
          }));

          // Recalculate streaks
          get().calculateStreaks();

          return true;
        } catch (error) {
          console.error('Error removing log:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to remove log',
            loading: false
          });
          return false;
        }
      },

      // Get today's logs
      getTodayLogs: () => {
        const today = getTodayDate();
        return get().logs.filter((l) =>
          l.completed_at.startsWith(today)
        );
      },

      // Check if habit is completed today
      isHabitCompletedToday: (habitId) => {
        const habit = get().habits.find((h) => h.id === habitId);
        if (!habit) return false;

        const completions = get().getHabitCompletionsToday(habitId);
        return completions >= habit.target_count;
      },

      // Get number of completions today for a habit
      getHabitCompletionsToday: (habitId) => {
        const todayLogs = get().getTodayLogs();
        return todayLogs.filter((l) => l.habit_id === habitId).length;
      },

      // Calculate streaks for all habits
      calculateStreaks: () => {
        const { habits, logs } = get();
        const newStreaks = new Map<string, StreakInfo>();

        habits.forEach((habit) => {
          const habitLogs = logs
            .filter((l) => l.habit_id === habit.id)
            .map((l) => l.completed_at.split('T')[0])
            .sort((a, b) => b.localeCompare(a)); // Most recent first

          if (habitLogs.length === 0) {
            newStreaks.set(habit.id, {
              habit_id: habit.id,
              current_streak: 0,
              longest_streak: 0
            });
            return;
          }

          // Calculate current streak
          let currentStreak = 0;
          const today = getTodayDate();
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = yesterday.toISOString().split('T')[0];

          // Check if streak is active (completed today or yesterday)
          const lastLog = habitLogs[0];
          if (lastLog === today || lastLog === yesterdayStr) {
            const uniqueDates = [...new Set(habitLogs)];
            let checkDate = new Date(lastLog);

            for (const date of uniqueDates) {
              const logDate = date;
              const expectedDate = checkDate.toISOString().split('T')[0];

              if (logDate === expectedDate) {
                currentStreak++;
                checkDate.setDate(checkDate.getDate() - 1);
              } else {
                break;
              }
            }
          }

          // Calculate longest streak
          let longestStreak = 0;
          let tempStreak = 0;
          const uniqueDates = [...new Set(habitLogs)].sort();

          for (let i = 0; i < uniqueDates.length; i++) {
            if (i === 0) {
              tempStreak = 1;
            } else {
              const prev = new Date(uniqueDates[i - 1]);
              const curr = new Date(uniqueDates[i]);
              const diffDays = Math.floor((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));

              if (diffDays === 1) {
                tempStreak++;
              } else {
                longestStreak = Math.max(longestStreak, tempStreak);
                tempStreak = 1;
              }
            }
          }
          longestStreak = Math.max(longestStreak, tempStreak);

          newStreaks.set(habit.id, {
            habit_id: habit.id,
            current_streak: currentStreak,
            longest_streak: longestStreak,
            last_completed: habitLogs[0]
          });
        });

        set({ streaks: newStreaks });
      },

      // Get streak for a specific habit
      getStreak: (habitId) => {
        return get().streaks.get(habitId) || null;
      },

      // Get daily progress for a specific date
      getDailyProgress: (date = getTodayDate()) => {
        const { habits, logs } = get();
        const dayLogs = logs.filter((l) => l.completed_at.startsWith(date));

        const activeHabits = habits.filter((h) => !h.is_archived);
        const completedHabits = new Set(dayLogs.map((l) => l.habit_id));
        const completedCount = activeHabits.filter((h) =>
          completedHabits.has(h.id) &&
          dayLogs.filter((l) => l.habit_id === h.id).length >= h.target_count
        ).length;

        return {
          date,
          total_habits: activeHabits.length,
          completed_habits: completedCount,
          completion_rate: activeHabits.length > 0
            ? Math.round((completedCount / activeHabits.length) * 100)
            : 0
        };
      },

      // Get weekly progress
      getWeeklyProgress: () => {
        const progress: DailyProgress[] = [];
        const today = new Date();

        for (let i = 6; i >= 0; i--) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          progress.push(get().getDailyProgress(date.toISOString().split('T')[0]));
        }

        return progress;
      },

      // Sync local data to Supabase
      syncToSupabase: async () => {
        set({ syncing: true, error: null });
        try {
          await get().fetchHabits();
          set({ syncing: false, lastSyncedAt: new Date().toISOString() });
        } catch (error) {
          console.error('Error syncing to Supabase:', error);
          set({
            error: error instanceof Error ? error.message : 'Failed to sync',
            syncing: false
          });
        }
      },

      // Clear error state
      clearError: () => set({ error: null }),

      // Reset store
      reset: () => set({
        habits: [],
        logs: [],
        streaks: new Map(),
        loading: false,
        syncing: false,
        error: null,
        lastSyncedAt: null
      }),
    }),
    {
      name: 'habitforge-habits-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        habits: state.habits,
        logs: state.logs,
        lastSyncedAt: state.lastSyncedAt,
      }),
      // Serialize Map for storage
      serialize: (state) => JSON.stringify({
        ...state,
        state: {
          ...state.state,
          streaks: Array.from(state.state.streaks?.entries?.() || []),
        }
      }),
      // Deserialize Map from storage
      deserialize: (str) => {
        const parsed = JSON.parse(str);
        return {
          ...parsed,
          state: {
            ...parsed.state,
            streaks: new Map(parsed.state.streaks || []),
          }
        };
      },
    }
  )
);

export default useHabitsStore;
