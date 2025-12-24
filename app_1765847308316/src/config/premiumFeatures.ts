/**
 * Premium Features Configuration
 * Defines what features are available in free vs premium tiers
 */

export interface PremiumFeature {
  icon: string;
  title: string;
  description: string;
  freeLimit?: number | string;
  premiumLimit?: number | string;
}

export const PREMIUM_FEATURES: PremiumFeature[] = [
  {
    "icon": "🚫",
    "title": "Ad-Free Experience",
    "description": "Enjoy the app without any advertisements"
  },
  {
    "icon": "♾️",
    "title": "Unlimited Access",
    "description": "No daily limits or restrictions"
  },
  {
    "icon": "💾",
    "title": "Cloud Backup",
    "description": "Sync and backup your data across devices"
  },
  {
    "icon": "🔄",
    "title": "Cross-Device Sync",
    "description": "Access your data on all devices"
  },
  {
    "icon": "📁",
    "title": "Unlimited Projects",
    "description": "Create as many projects as you need"
  },
  {
    "icon": "👥",
    "title": "Team Collaboration",
    "description": "Share and collaborate with others"
  }
];

export const FREE_TIER_LIMITS = {
  maxHabits: 5,
  maxCategories: 3,
  habitReminders: 2,
  historyDays: 7,
  cloudSync: false,
  advancedAnalytics: false,
  customIcons: false,
  exportEnabled: false,
  adsEnabled: true,
};

export const PREMIUM_TIER_LIMITS = {
  maxHabits: Infinity,
  maxCategories: Infinity,
  habitReminders: Infinity,
  historyDays: 365,
  cloudSync: true,
  advancedAnalytics: true,
  customIcons: true,
  exportEnabled: true,
  adsEnabled: false,
};

export function getFeatureLimit(feature: keyof typeof FREE_TIER_LIMITS, isPremium: boolean) {
  return isPremium ? PREMIUM_TIER_LIMITS[feature] : FREE_TIER_LIMITS[feature];
}

export function canAccessFeature(feature: string, isPremium: boolean): boolean {
  if (isPremium) return true;

  // Free tier restrictions
  const restrictedFeatures = [
    'export',
    'customization',
    'unlimited',
    'advanced',
    'analytics',
    'sync',
    'backup',
    'custom',
  ];

  return !restrictedFeatures.some(r => feature.toLowerCase().includes(r));
}

/**
 * Check if habit limit has been reached
 */
export function isHabitLimitReached(currentCount: number, isPremium: boolean): boolean {
  if (isPremium) return false;
  return currentCount >= FREE_TIER_LIMITS.maxHabits;
}

/**
 * Get remaining habits for free tier users
 */
export function getRemainingHabits(currentCount: number, isPremium: boolean): number | 'unlimited' {
  if (isPremium) return 'unlimited';
  return Math.max(0, FREE_TIER_LIMITS.maxHabits - currentCount);
}
