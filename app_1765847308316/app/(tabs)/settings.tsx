import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../src/theme/colors';
import { useAuthStore } from '../../src/stores/authStore';
import { useSubscriptionStore } from '../../src/stores/subscriptionStore';

interface SettingsItem {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: string;
  chevron: boolean;
  destructive?: boolean;
}

export default function SettingsScreen() {
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();
  const { user, signOut } = useAuthStore();
  const { isPremium } = useSubscriptionStore();

  const settingsItems: SettingsItem[] = [
    {
      id: 'profile',
      title: 'Edit Profile',
      icon: 'person-outline',
      route: '/settings/profile',
      chevron: true,
    },
    {
      id: 'notifications',
      title: 'Notifications',
      icon: 'notifications-outline',
      route: '/settings/notifications',
      chevron: true,
    },
    {
      id: 'goals',
      title: 'Goals & Targets',
      icon: 'flag-outline',
      route: '/settings/goals',
      chevron: true,
    },
    {
      id: 'subscription',
      title: isPremium ? 'Manage Subscription' : 'Upgrade to Pro',
      icon: 'star-outline',
      route: '/subscription',
      chevron: true,
    },
    {
      id: 'sync',
      title: 'Sync & Backup',
      icon: 'cloud-outline',
      route: '/settings/sync',
      chevron: true,
    },
    {
      id: 'privacy',
      title: 'Privacy & Security',
      icon: 'shield-checkmark-outline',
      route: '/settings/privacy',
      chevron: true,
    },
    {
      id: 'support',
      title: 'Help & Support',
      icon: 'help-circle-outline',
      route: '/settings/support',
      chevron: true,
    },
    {
      id: 'about',
      title: 'About',
      icon: 'information-circle-outline',
      route: '/settings/about',
      chevron: true,
    },
    {
      id: 'logout',
      title: 'Sign Out',
      icon: 'log-out-outline',
      route: '',
      chevron: false,
      destructive: true,
    },
  ];

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    setRefreshing(false);
  }, []);

  const handleSignOut = useCallback(async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              await signOut();
              router.replace('/login');
            } catch (error) {
              Alert.alert('Error', 'Failed to sign out. Please try again.');
            } finally {
              setLoading(false);
            }
          },
        },
      ],
      { cancelable: true }
    );
  }, [signOut, router]);

  const handleItemPress = useCallback((item: SettingsItem) => {
    if (item.destructive) {
      handleSignOut();
    } else if (item.route) {
      router.push(item.route as any);
    }
  }, [handleSignOut, router]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary.DEFAULT}
            colors={[colors.primary.DEFAULT]}
          />
        }
      >
        {/* Profile Section */}
        <View style={styles.profileSection}>
          <View style={styles.profileIconContainer}>
            <Ionicons name="person" size={40} color={colors.primary.DEFAULT} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.email?.split('@')[0] || 'User'}</Text>
            <Text style={styles.profileEmail}>{user?.email || ''}</Text>
            {isPremium && (
              <View style={styles.premiumBadge}>
                <Ionicons name="star" size={12} color={colors.streak.gold} />
                <Text style={styles.premiumText}>Pro</Text>
              </View>
            )}
          </View>
        </View>

        {/* Settings Items */}
        <View style={styles.section}>
          {settingsItems.map((item, index) => (
            <View key={item.id}>
              <TouchableOpacity
                style={[
                  styles.settingsItem,
                  index === 0 && styles.firstItem,
                  index === settingsItems.length - 1 && styles.lastItem,
                ]}
                onPress={() => handleItemPress(item)}
                accessibilityLabel={item.title}
                accessibilityRole="button"
                activeOpacity={0.7}
              >
                <View style={styles.settingsItemLeft}>
                  <View style={[
                    styles.iconContainer,
                    item.destructive && styles.iconContainerDestructive
                  ]}>
                    <Ionicons
                      name={item.icon}
                      size={22}
                      color={item.destructive ? colors.error : colors.primary.DEFAULT}
                    />
                  </View>
                  <Text style={[
                    styles.settingsItemText,
                    item.destructive && styles.settingsItemTextDestructive
                  ]}>
                    {item.title}
                  </Text>
                </View>
                {item.chevron && (
                  <Ionicons name="chevron-forward" size={20} color={colors.text.muted} />
                )}
              </TouchableOpacity>
              {index < settingsItems.length - 1 && (
                <View style={styles.separator} />
              )}
            </View>
          ))}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>HabitForge v1.0.0</Text>
          <Text style={styles.footerSubtext}>Build better habits</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.DEFAULT,
  },
  header: {
    backgroundColor: colors.surface.DEFAULT,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.DEFAULT,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text.primary,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileSection: {
    backgroundColor: colors.surface.DEFAULT,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    marginTop: 16,
    marginHorizontal: 16,
    borderRadius: 12,
  },
  profileIconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.surface.elevated,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInfo: {
    flex: 1,
    marginLeft: 16,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 4,
    textTransform: 'capitalize',
  },
  profileEmail: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: 6,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.surface.elevated,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 4,
  },
  premiumText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.streak.gold,
    marginLeft: 4,
  },
  section: {
    backgroundColor: colors.surface.DEFAULT,
    marginTop: 24,
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    minHeight: 60,
    backgroundColor: colors.surface.DEFAULT,
  },
  firstItem: {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  lastItem: {
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  settingsItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface.elevated,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconContainerDestructive: {
    backgroundColor: colors.error + '20',
  },
  settingsItemText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text.primary,
    flex: 1,
  },
  settingsItemTextDestructive: {
    color: colors.error,
  },
  separator: {
    height: 1,
    backgroundColor: colors.border.DEFAULT,
    marginLeft: 68,
  },
  footer: {
    alignItems: 'center',
    marginTop: 32,
    paddingBottom: 20,
  },
  footerText: {
    fontSize: 13,
    color: colors.text.muted,
    fontWeight: '500',
  },
  footerSubtext: {
    fontSize: 12,
    color: colors.text.muted,
    marginTop: 4,
    opacity: 0.7,
  },
});
