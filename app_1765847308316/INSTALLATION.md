# HabbitForge - Installation & Setup

## Quick Start

### 1. Install Dependencies

```bash
cd "C:\Projects\NewAgent\output\HabbitForge\app_1765847308316"

# Install all dependencies
npm install

# Install notification packages (REQUIRED)
npx expo install expo-notifications expo-device
```

### 2. Configure Environment Variables

Edit `.env` and add your API keys:

```bash
# RevenueCat (Get from https://app.revenuecat.com)
EXPO_PUBLIC_REVENUECAT_API_KEY=your_revenuecat_api_key_here

# Expo Project ID (Get from https://expo.dev)
EXPO_PUBLIC_PROJECT_ID=your_expo_project_id_here
```

### 3. Create Notification Icon (REQUIRED)

Create a 192x192 PNG icon:
- Simple, monochrome design
- Save as `assets/images/notification-icon.png`
- See `NOTIFICATION_ICON_README.md` for details

### 4. Run the App

```bash
# Start development server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios
```

## Features Enabled

✅ **Habit Tracking**
- Create and track daily habits
- Category organization (health, fitness, mindfulness, etc.)
- Streak tracking
- Daily progress monitoring

✅ **Push Notifications**
- Daily habit reminders
- Achievement notifications
- Weekly progress reports
- Configurable reminder time and days

✅ **Premium Monetization**
- Free tier: 5 habits max
- Premium tier: Unlimited habits
- 7-day free trial support
- RevenueCat integration

✅ **Supabase Backend**
- Cloud sync for habits
- Multi-tenant architecture
- User authentication
- Real-time data sync

## Project Structure

```
habitforge/
├── app/                          # Expo Router screens
│   ├── (tabs)/                   # Tab navigation
│   │   ├── index.tsx             # Home screen (with premium banner)
│   │   ├── progress.tsx          # Progress tracking
│   │   ├── settings.tsx          # Settings
│   │   └── _layout.tsx           # Tab layout
│   ├── onboarding.tsx            # First-time user flow
│   ├── subscription.tsx          # RevenueCat paywall
│   └── _layout.tsx               # Root layout (notifications init)
├── src/
│   ├── services/
│   │   ├── notification.service.ts  # NEW - Notification service
│   │   ├── revenueCat.service.ts    # RevenueCat SDK wrapper
│   │   └── supabase.ts              # Supabase client
│   ├── stores/
│   │   ├── habitsStore.ts           # Habit tracking state
│   │   ├── notificationStore.ts     # NEW - Notification settings
│   │   ├── subscriptionStore.ts     # Premium status
│   │   └── authStore.ts             # Authentication
│   ├── hooks/
│   │   └── useNotificationInit.ts   # NEW - Notification initialization
│   ├── config/
│   │   └── premiumFeatures.ts       # UPDATED - Habit-specific limits
│   └── theme/
│       └── colors.ts                # Design tokens (purple theme)
├── assets/
│   └── images/
│       └── notification-icon.png    # REQUIRED - Create this
├── .env                             # Environment variables
├── app.json                         # Expo configuration
└── package.json                     # Dependencies
```

## Configuration Details

### RevenueCat Setup

1. Create account at https://app.revenuecat.com
2. Create new project for HabitForge
3. Create entitlement: `habitforge_pro`
4. Add subscription products:
   - Monthly: `habitforge_monthly`
   - Yearly: `habitforge_yearly`
   - Lifetime: `habitforge_lifetime` (optional)
5. Configure 7-day free trial
6. Copy API key to `.env`

### Supabase Configuration

Already configured for multi-tenant mode:
- **Build Project:** `kazhissaknwmagcribxq.supabase.co`
- **App ID:** `habitforge`
- **Tables:** habits, habit_logs, profiles, user_app_context

Schema is automatically created on first app launch.

### Notification Testing

1. Launch app
2. Grant notification permissions
3. Go to Settings → Notifications
4. Enable "Push Notifications"
5. Enable "Daily Reminders"
6. Set reminder time (e.g., 9:00 AM)
7. Select reminder days
8. Wait for scheduled time or send test notification

### Premium Features Testing

**Free Tier:**
1. Launch app (no subscription)
2. Premium banner visible at top
3. Shows "5 free habits remaining"
4. Add 5 habits
5. Banner updates to "Habit limit reached"
6. Add button shows lock icon
7. Tap add → redirects to subscription screen

**Premium Tier:**
1. Start 7-day free trial on subscription screen
2. Premium banner disappears
3. Add button shows "+" icon
4. Can add unlimited habits
5. All premium features unlocked

## Troubleshooting

### Notifications Not Working

```bash
# 1. Ensure packages are installed
npx expo install expo-notifications expo-device

# 2. Rebuild app
npx expo run:android  # or npx expo run:ios

# 3. Check permissions in device settings
# Android: Settings → Apps → HabitForge → Notifications
# iOS: Settings → HabitForge → Notifications
```

### RevenueCat Not Initializing

```bash
# 1. Check .env has API key
# 2. Ensure EXPO_PUBLIC_REVENUECAT_API_KEY is set
# 3. Restart development server
# 4. Clear cache: npm run clean:caches
```

### Supabase Connection Issues

```bash
# 1. Verify .env has correct URL and anon key
# 2. Check internet connection
# 3. Verify Supabase project is active
# 4. Check database migrations are applied
```

## Build for Production

### Android

```bash
# 1. Configure EAS
npx eas build:configure

# 2. Build AAB for Play Store
npx eas build --platform android --profile production

# 3. Submit to Play Store
npx eas submit --platform android
```

### iOS

```bash
# 1. Configure EAS
npx eas build:configure

# 2. Build IPA for App Store
npx eas build --platform ios --profile production

# 3. Submit to App Store
npx eas submit --platform ios
```

## Next Steps

1. ✅ Install dependencies
2. ✅ Configure .env variables
3. ⚠️ Create notification icon
4. ✅ Run app and test features
5. ⚠️ Set up RevenueCat products
6. ⚠️ Configure app store listings
7. ⚠️ Submit for review

## Support

- **Documentation:** See `FIXES_APPLIED.md` for detailed changes
- **Notification Icon:** See `NOTIFICATION_ICON_README.md`
- **RevenueCat:** https://docs.revenuecat.com
- **Expo Notifications:** https://docs.expo.dev/push-notifications/overview/
- **Supabase:** https://supabase.com/docs

## License

Private - All rights reserved
