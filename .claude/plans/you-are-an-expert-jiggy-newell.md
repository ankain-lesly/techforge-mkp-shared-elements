# Code Review Plan: dev branch vs main branch

## Context
This plan outlines a code review of the changes in the `dev` branch compared to the `main` branch for the @package/shared module in the Delivo mobile application. Based on commit history, the changes primarily involve:
- Adding media preview functionality to notifications
- Implementing feedback submission modals
- Refining UI components and styling
- Enhancing utility functions and API integrations

## Changes Overview
Based on `git diff main..dev`, 47 files have been modified across components, hooks, lib, and types directories.

## Detailed Findings

### Issues Identified

#### 1. Notification Card Component (`components/cards/notification-card.tsx`)
- **Issue**: Incorrect display of media count showing "Media 0{count}" instead of proper formatting
- **Location**: Lines 388-390
- **Problem**: The code displays `Media 0{mediaCount}` which would show as "Media 03" for 3 media items, and includes commented-out conditional logic suggesting the feature was incomplete
- **Expected**: Should display just `{mediaCount}` or properly formatted text like "Media {count}"

#### 2. Button Component (`components/ui/button.tsx`)
- **Issue**: Removed default value for `text` prop making it required
- **Location**: Line 46
- **Problem**: Changed from `text = "Button"` to `text`, which removes the default value and could break existing usage
- **Risk**: Breaking change for consumers who don't explicitly pass the text prop

#### 3. Utilities (`lib/utils.ts`)
- **Issue**: Questionable global logging implementation
- **Location**: Lines 267-269
- **Code**: 
  ```typescript
  /**
   *
   * Development Only Testing LOGs
   */
  global.log = (...data: unknown[]) => {
    log(data);
  };
  ```
- **Concern**: While not technically incorrect, attaching functions to `global` in a module can cause conflicts and is generally discouraged. The comment suggests it's for development only, but it's unclear how it's managed in different environments.

### Positive Observations

#### 1. Consistent Component Patterns
- The `quick-actions-card.tsx` refactoring shows good componentization with clear separation of concerns
- New `ActionCard` and `ActionCardSimple` components follow consistent patterns

#### 2. Improved Type Safety
- Addition of explicit TypeScript interfaces in multiple files (e.g., `AssetPreviewData` in `asset-preview-modal.tsx`)
- Better defined props and state interfaces

#### 3. Enhanced Functionality
- Media preview functionality in notifications is a valuable feature addition
- Improved utility functions like `getDistanceInMeters` add useful capabilities
- Better error handling patterns in API queries (e.g., retry logic in `useGetDeliveryTracking`)

## Recommendations

### Immediate Fixes
1. **Fix media count display** in `notification-card.tsx`:
   - Remove the erroneous "0" prefix
   - Either remove the commented-out conditional logic or implement it properly
   - Consider implementing the TODO to use a Pad utility if formatting requires leading zeros

2. **Reconsider Button prop change** in `button.tsx`:
   - Either restore the default value `"Button"` for the text prop
   - Or ensure all usages are updated to pass the text prop (requires checking all call sites)

3. **Review global logging pattern** in `utils.ts`:
   - Consider if attaching to `global` is truly necessary
   - If keeping it, ensure proper environment checks to avoid production logging
   - Alternatively, export the function normally and let consumers import it as needed

### Code Quality Improvements
1. **Consistent error handling**: Ensure all API mutation/query functions follow consistent error handling patterns
2. **Performance considerations**: Review any new useEffect or subscription patterns for potential memory leaks
3. **Accessibility**: Verify new interactive elements (like the media preview button) have proper accessibility labels

## Files to Modify
Based on the review, the following files require attention:
- `components/cards/notification-card.tsx` - Fix media display
- `components/ui/button.tsx` - Re-evaluate prop default
- `lib/utils.ts` - Review global logging implementation

## Testing Approach
To verify these changes:
1. Manual verification of notification card media display
2. Check existing button usage to ensure no regressions
3. Verify logging works as expected in development without affecting production
4. Ensure all existing functionality remains intact

## Conclusion
The changes represent feature enhancements and refinements that generally follow good patterns. The identified issues are relatively minor but should be addressed to maintain code quality and prevent potential bugs.