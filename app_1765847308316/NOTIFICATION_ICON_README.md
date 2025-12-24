# Notification Icon Requirements

## Location
`assets/images/notification-icon.png`

## Specifications

### Size
- **Recommended:** 192x192 pixels
- **Minimum:** 96x96 pixels

### Design Guidelines

1. **Monochrome Design**
   - Use a simple, single-color icon
   - Should work on white background (Android notification tray)
   - Avoid complex details or gradients

2. **Style**
   - For HabitForge, consider:
     - Flame icon (representing habit streaks)
     - Checkmark icon (representing completion)
     - Circle with check (simple and recognizable)
     - "H" letter mark

3. **Format**
   - PNG with transparency
   - Icon should be centered with padding

4. **Color**
   - White/light design works best
   - Android will tint it based on system theme
   - The app.json already configures tint color as `#8B5CF6` (purple)

## Quick Creation Options

### Option 1: Use Existing Icon
Copy your app icon and simplify it for notifications:
```bash
# If you have an app icon, convert it to monochrome
```

### Option 2: Generate with Design Tools
- Use Figma, Sketch, or Photoshop
- Create a 192x192 canvas
- Draw simple icon in white
- Export as PNG with transparency

### Option 3: Use Icon Libraries
Download from:
- [Flaticon](https://www.flaticon.com)
- [Icons8](https://icons8.com)
- [Noun Project](https://thenounproject.com)

Search for: "flame", "checkmark", "habit", "streak"

## Example Design

```
┌─────────────────────────┐
│                         │
│                         │
│         ┌───┐           │
│         │ ✓ │           │  <- Simple checkmark
│         └───┘           │     in white
│                         │
│                         │
└─────────────────────────┘
   192x192px PNG
```

## Installation

Once you have the icon:
1. Save as `notification-icon.png`
2. Place in `assets/images/` folder
3. Rebuild app with `npx expo run:android` or `npx expo run:ios`

## Current Configuration

The app.json is already configured:
```json
{
  "plugins": [
    [
      "expo-notifications",
      {
        "icon": "./assets/images/notification-icon.png",
        "color": "#8B5CF6"
      }
    ]
  ]
}
```

**Color:** `#8B5CF6` (purple) - This is the tint color Android will apply to your icon.

## Testing

After adding the icon:
1. Build the app
2. Send a test notification
3. Pull down notification tray
4. Verify icon appears with purple tint
5. Icon should be clearly visible on both light/dark backgrounds

## Notes

- iOS doesn't use this icon (uses app icon instead)
- Android requires this for notification display
- The icon is separate from your app icon
- Keep it simple for best results at small sizes
