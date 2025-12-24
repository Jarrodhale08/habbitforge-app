import React, { useEffect, useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Modal,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../src/theme/colors';
import { useHabitsStore, Habit, HabitCategory } from '../../src/stores/habitsStore';
import { useSubscriptionStore } from '../../src/stores/subscriptionStore';
import { FREE_TIER_LIMITS, isHabitLimitReached, getRemainingHabits } from '../../src/config/premiumFeatures';

const CATEGORY_ICONS: Record<HabitCategory, keyof typeof Ionicons.glyphMap> = {
  health: 'heart',
  fitness: 'fitness',
  mindfulness: 'leaf',
  productivity: 'rocket',
  learning: 'book',
  social: 'people',
  finance: 'wallet',
  other: 'ellipse',
};

const CATEGORY_COLORS: Record<HabitCategory, string> = {
  health: colors.accent.pink,
  fitness: colors.accent.orange,
  mindfulness: colors.accent.green,
  productivity: colors.accent.blue,
  learning: colors.accent.purple,
  social: colors.accent.yellow,
  finance: colors.success,
  other: colors.text.muted,
};

export default function HomeScreen() {
  const router = useRouter();
  const {
    habits,
    loading,
    error,
    fetchHabits,
    addHabit,
    logCompletion,
    isHabitCompletedToday,
    getHabitCompletionsToday,
    getStreak,
    getDailyProgress,
  } = useHabitsStore();

  const { isPremium } = useSubscriptionStore();

  const [refreshing, setRefreshing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitCategory, setNewHabitCategory] = useState<HabitCategory>('health');

  // Calculate limit status
  const habitCount = habits.length;
  const limitReached = isHabitLimitReached(habitCount, isPremium);
  const remainingHabits = getRemainingHabits(habitCount, isPremium);

  useEffect(() => {
    fetchHabits();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchHabits();
    setRefreshing(false);
  }, [fetchHabits]);

  const handleAddHabit = async () => {
    if (!newHabitName.trim()) return;

    // Check limit before adding
    if (limitReached) {
      setShowAddModal(false);
      router.push('/subscription');
      return;
    }

    await addHabit({
      name: newHabitName.trim(),
      category: newHabitCategory,
      frequency: 'daily',
      target_count: 1,
      reminder_enabled: false,
      is_archived: false,
    });

    setNewHabitName('');
    setShowAddModal(false);
  };

  const handleOpenAddModal = () => {
    if (limitReached) {
      router.push('/subscription');
    } else {
      setShowAddModal(true);
    }
  };

  const handleCompleteHabit = async (habitId: string) => {
    await logCompletion(habitId);
  };

  const dailyProgress = getDailyProgress();

  if (loading && habits.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={48} color={colors.error} style={styles.errorIcon} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchHabits}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary.DEFAULT]}
            tintColor={colors.primary.DEFAULT}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome back!</Text>
            <Text style={styles.title}>HabitForge</Text>
          </View>
          <TouchableOpacity
            style={[
              styles.addButton,
              limitReached && styles.addButtonLimited,
            ]}
            onPress={handleOpenAddModal}
          >
            <Ionicons
              name={limitReached ? "lock-closed" : "add"}
              size={24}
              color={limitReached ? "#FFFFFF" : colors.text.primary}
            />
          </TouchableOpacity>
        </View>

        {/* Premium Banner for Free Users */}
        {!isPremium && (
          <TouchableOpacity
            style={styles.premiumBanner}
            onPress={() => router.push('/subscription')}
            activeOpacity={0.7}
          >
            <View style={styles.premiumIconContainer}>
              <Ionicons name="star" size={24} color="#F59E0B" />
            </View>
            <View style={styles.premiumContent}>
              <Text style={styles.premiumTitle}>Upgrade to Pro</Text>
              <Text style={styles.premiumSubtitle}>
                {remainingHabits === 0
                  ? 'Habit limit reached - Upgrade for unlimited habits'
                  : `${remainingHabits} free habit${remainingHabits === 1 ? '' : 's'} remaining`}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
          </TouchableOpacity>
        )}

        {/* Daily Progress Card */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Today's Progress</Text>
            <Text style={styles.progressPercent}>{dailyProgress.completion_rate}%</Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${dailyProgress.completion_rate}%` },
              ]}
            />
          </View>
          <Text style={styles.progressSubtext}>
            {dailyProgress.completed_habits} of {dailyProgress.total_habits} habits completed
          </Text>
        </View>

        {/* Habits List */}
        {habits.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <Ionicons name="flame-outline" size={64} color={colors.text.muted} />
            </View>
            <Text style={styles.emptyTitle}>No habits yet</Text>
            <Text style={styles.emptyText}>
              Start building your daily habits by adding your first one
            </Text>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleOpenAddModal}
            >
              <Ionicons name="add" size={24} color={colors.text.inverse} />
              <Text style={styles.primaryButtonText}>Add First Habit</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.habitsContainer}>
            <Text style={styles.sectionTitle}>Your Habits</Text>
            {habits.map((habit) => {
              const isCompleted = isHabitCompletedToday(habit.id);
              const completions = getHabitCompletionsToday(habit.id);
              const streak = getStreak(habit.id);
              const categoryColor = CATEGORY_COLORS[habit.category];

              return (
                <TouchableOpacity
                  key={habit.id}
                  style={[
                    styles.habitCard,
                    isCompleted && styles.habitCardCompleted,
                  ]}
                  onPress={() => handleCompleteHabit(habit.id)}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.habitIcon,
                      { backgroundColor: categoryColor + '20' },
                    ]}
                  >
                    <Ionicons
                      name={CATEGORY_ICONS[habit.category]}
                      size={24}
                      color={categoryColor}
                    />
                  </View>
                  <View style={styles.habitContent}>
                    <Text style={styles.habitName}>{habit.name}</Text>
                    <View style={styles.habitMeta}>
                      {streak && streak.current_streak > 0 && (
                        <View style={styles.streakBadge}>
                          <Ionicons name="flame" size={14} color={colors.streak.fire} />
                          <Text style={styles.streakText}>{streak.current_streak} days</Text>
                        </View>
                      )}
                      <Text style={styles.habitProgress}>
                        {completions}/{habit.target_count} today
                      </Text>
                    </View>
                  </View>
                  <View
                    style={[
                      styles.checkCircle,
                      isCompleted && styles.checkCircleCompleted,
                    ]}
                  >
                    {isCompleted && (
                      <Ionicons name="checkmark" size={20} color={colors.text.inverse} />
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Add Habit Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Habit</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.muted} />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Habit Name</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g., Drink 8 glasses of water"
              placeholderTextColor={colors.text.muted}
              value={newHabitName}
              onChangeText={setNewHabitName}
              autoFocus
            />

            <Text style={styles.inputLabel}>Category</Text>
            <View style={styles.categoryGrid}>
              {(Object.keys(CATEGORY_ICONS) as HabitCategory[]).map((category) => (
                <TouchableOpacity
                  key={category}
                  style={[
                    styles.categoryChip,
                    newHabitCategory === category && styles.categoryChipSelected,
                  ]}
                  onPress={() => setNewHabitCategory(category)}
                >
                  <Ionicons
                    name={CATEGORY_ICONS[category]}
                    size={20}
                    color={
                      newHabitCategory === category
                        ? colors.text.inverse
                        : CATEGORY_COLORS[category]
                    }
                  />
                  <Text
                    style={[
                      styles.categoryChipText,
                      newHabitCategory === category && styles.categoryChipTextSelected,
                    ]}
                  >
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[
                styles.primaryButton,
                !newHabitName.trim() && styles.primaryButtonDisabled,
              ]}
              onPress={handleAddHabit}
              disabled={!newHabitName.trim()}
            >
              <Text style={styles.primaryButtonText}>Add Habit</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.DEFAULT,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorIcon: {
    marginBottom: 16,
  },
  errorText: {
    fontSize: 16,
    color: colors.error,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: colors.text.inverse,
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text.primary,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surface.elevated,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonLimited: {
    backgroundColor: colors.primary.DEFAULT,
  },
  premiumBanner: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#374151',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  premiumIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#451A03',
    justifyContent: 'center',
    alignItems: 'center',
  },
  premiumContent: {
    flex: 1,
  },
  premiumTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  premiumSubtitle: {
    fontSize: 13,
    color: colors.text.secondary,
  },
  progressCard: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
  },
  progressPercent: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.primary.DEFAULT,
  },
  progressBar: {
    height: 8,
    backgroundColor: colors.background.tertiary,
    borderRadius: 4,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 4,
  },
  progressSubtext: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  emptyIcon: {
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
    paddingHorizontal: 32,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  primaryButtonDisabled: {
    opacity: 0.5,
  },
  primaryButtonText: {
    color: colors.text.inverse,
    fontSize: 16,
    fontWeight: '600',
  },
  habitsContainer: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 8,
  },
  habitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  habitCardCompleted: {
    backgroundColor: colors.surface.elevated,
    opacity: 0.8,
  },
  habitIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  habitContent: {
    flex: 1,
  },
  habitName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 4,
  },
  habitMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  streakText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.streak.fire,
  },
  habitProgress: {
    fontSize: 12,
    color: colors.text.muted,
  },
  checkCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.border.DEFAULT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkCircleCompleted: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.surface.DEFAULT,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text.primary,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.secondary,
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: colors.text.primary,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  categoryChipSelected: {
    backgroundColor: colors.primary.DEFAULT,
  },
  categoryChipText: {
    fontSize: 13,
    color: colors.text.secondary,
    fontWeight: '500',
  },
  categoryChipTextSelected: {
    color: colors.text.inverse,
  },
});
