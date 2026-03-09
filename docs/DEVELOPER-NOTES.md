# Vendor Shared Package – Developer Notes

These notes document upgrades applied for **native handling**, **UI fixes**, and **performance** in line with the **building-native-ui** and **premium-mobile-ui** skills (Expo app). All changes preserve the existing **props API** for compatibility; new props are optional.

---

## Android / iOS compatibility

- **Shadows**: `getBoxShadowStyle(elevation)` uses **boxShadow** on iOS (building-native-ui) and **elevation** on Android (Android 5+, no New Architecture required). This avoids double shadow on Android and keeps behavior consistent on both platforms.
- **Modal backdrop**: BlurView with tint is used only on **iOS**; on **Android** the modal uses a solid semi-transparent overlay (`bg-black/60`). Same API; no Android-only props.
- **borderCurve**: Applied only on **iOS** (native continuous curve); on Android the style is omitted so it is ignored. No crash on Android.
- **Haptics**: Button and modal use `expo-haptics` when `Platform.OS !== "web"` (iOS and Android); disabled on web.
- **Safe area**: All safe-area usage is via **react-native-safe-area-context** (SafeAreaView, useSafeAreaInsets), which works on both iOS and Android. No deprecated RN SafeAreaView.
- **Keyboard**: `avoid-keyboard.tsx` uses `Platform.OS` for event names and behavior (`padding` on iOS, `height` on Android). Both platforms supported.

---

## Skills reference

- **building-native-ui** (`.cursor/skills/building-native-ui/`): Expo Router, safe area, shadows (boxShadow), BlurView tint, Reanimated, native controls, form sheets.
- **premium-mobile-ui** (`.cursor/skills/premium-mobile-ui/`): Design tokens, list/detail/form patterns, touch targets ≥44px, empty/loading/error states.

---

## Cross-cutting

### Shadows

- **Before**: Legacy React Native `shadowOffset`, `shadowOpacity`, `shadowRadius`, `elevation`.
- **After**: Use `getBoxShadowStyle(elevation)` from `lib/styles.util` (boxShadow on iOS, elevation fallback on Android). Same `elevation` prop (0–5) on components.
- **Deprecated**: `shadowElevationStyles` – use `getBoxShadowStyle(elevation)` for new code.

### Safe area and scroll

- Screens using these components should use `ScrollView`/`FlatList` with `contentInsetAdjustmentBehavior="automatic"` where appropriate (per building-native-ui). Avoid wrapping the entire screen in `SafeAreaView`.

### Rounded corners

- Modal wrappers and rounded containers use `borderCurve: 'continuous'` (iOS) where radius is applied, for a native look. No API change.

---

## Per-component

### ThemeText

- **New optional prop**: `selectableByDefault` – when `true`, enables `selectable` for copyable data if not already set.
- **Usage**: For important data or error messages, pass `selectable`. For numeric counters, pass `style` with `fontVariant: 'tabular-nums'`. Same props otherwise.

### Button

- **New optional prop**: `enableHaptics` (default `true`) – haptic feedback on press via expo-haptics. No-op on web. Same props otherwise; icon API unchanged (`color`/`size` only).

### CustomHeader

- **Shadows**: Uses `getBoxShadowStyle(elevation)` instead of legacy shadow styles. Same `elevation` prop (0–5).
- **Touch targets**: Back button and drawer button use at least 44px (min-h-11 min-w-11). Same props.

### CustomModal / CustomModalWrapper / CustomModalFooter

- **New optional prop**: `blurTint` – BlurView tint on iOS (default `systemMaterial` for dark mode). Same props otherwise.
- **BlurView**: DefaultBackdrop uses `tint` on iOS; Android unchanged (solid overlay).
- **borderCurve**: Applied to modal content and wrapper/footer for native rounded look. Same props.

### FormInput / FormInputSimple

- **Error state**: Uses semantic token `border-danger` / `text-danger` instead of hardcoded red. Same props.
- **Error message**: Error `Text` has `selectable` so messages can be copied. No new props.

### SkeletonUI

- Already uses Reanimated on the UI thread. No API change. Optional: use Reanimated `entering`/`exiting` for mount/unmount if desired.

### UniversalModal / theme-modal / toast-config

- **Shadows**: theme-modal and toast-config use `getBoxShadowStyle` instead of legacy shadow. Same external API.
- Modal family: use semantic tokens for variants; title/message can use `selectable` where content is data.

### HeaderContainer

- **Shadows**: Uses `getBoxShadowStyle(elevation)` instead of `shadowElevationStyles`. Same `elevation` prop (0–5).

### utils.ts (getBottomSheetStyles)

- **backgroundStyle**: Uses `getBoxShadowStyle(5)` instead of legacy shadow. Same return shape for consumers.

---

## Props compatibility

- **All existing public props are retained.** New props (`blurTint`, `enableHaptics`, `selectableByDefault`) are optional and default to backward-friendly behavior.
- When other apps (e.g. customer, driver) pull this package, they get the same components with the same props; optional props can be adopted when needed.
