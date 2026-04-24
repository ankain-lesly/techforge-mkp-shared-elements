
/**
 * #####################################
 */

/**
 * SwipeableLayoutExample.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Comprehensive example demonstrating all SwipeableLayout features:
 *
 *  Example A — Vendor Promotions screen
 *    • Custom header driven by activeTab
 *    • One slide contains a FlatList (Orders), another a ScrollView (Reviews)
 *    • Imperative navigation (Next / Prev buttons)
 *    • accentColor, scrollableTabs, onTabChange
 *
 *  Example B — Minimal usage (3 lines)
 *
 *  Example C — Scrollable tabs (many tabs that overflow the tab bar)
 */



import React, {
  useCallback
} from "react";
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SlideRendererProps, SwipeableLayout, Tab } from ".";
import { useSwipeableLayout } from "./useSwipeableLayout";


// ─── Example A: Vendor Promotions ─────────────────────────────────────────────


// Fake data
const CAMPAIGNS = Array.from({ length: 12 }, (_, i) => ({
  id: `cmp_${i}`,
  name: `Campaign ${i + 1}`,
  discount: `${(i + 1) * 5}%`,
  status: i % 3 === 0 ? "paused" : "active",
}));

const COUPONS = Array.from({ length: 8 }, (_, i) => ({
  id: `cp_${i}`,
  code: `SAVE${(i + 1) * 10}`,
  used: i * 12,
  limit: 100,
}));

/**
 * CampaignsSlide — uses a FlatList internally.
 * Demonstrates that inner FlatLists nest correctly inside SwipeableLayout slides.
 */
function CampaignsSlide() {
  return (
    <FlatList
      data={CAMPAIGNS}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ padding: 16, gap: 10 }}
      renderItem={({ item }) => (
        <View style={exStyles.card}>
          <View style={{ flex: 1 }}>
            <Text style={exStyles.cardTitle}>{item.name}</Text>
            <View style={[exStyles.badge, item.status === "active" ? exStyles.badgeActive : exStyles.badgePaused]}>
              <Text style={exStyles.badgeText}>{item.status}</Text>
            </View>
          </View>
          <Text style={exStyles.discount}>{item.discount} OFF</Text>
        </View>
      )}
    />
  );
}

/**
 * CouponsSlide — uses a ScrollView internally.
 * Demonstrates ScrollView nesting (no conflicts with swipe gesture).
 */
function CouponsSlide() {
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      {COUPONS.map((coupon) => (
        <View key={coupon.id} style={exStyles.couponCard}>
          <View style={exStyles.couponLeft}>
            <Text style={exStyles.couponCode}>{coupon.code}</Text>
            <Text style={exStyles.couponMeta}>{coupon.used}/{coupon.limit} used</Text>
          </View>
          {/* Progress bar */}
          <View style={exStyles.progressBg}>
            <View style={[exStyles.progressFill, { width: `${(coupon.used / coupon.limit) * 100}%` as any }]} />
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

/**
 * AnalyticsSlide — plain View with some stats.
 */
function AnalyticsSlide() {
  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      {[
        { label: "Total Revenue", value: "$48,290" },
        { label: "Avg. Discount", value: "18.4%" },
        { label: "Redemptions", value: "1,240" },
        { label: "Active Promos", value: "5" },
      ].map((stat) => (
        <View key={stat.label} style={exStyles.statRow}>
          <Text style={exStyles.statLabel}>{stat.label}</Text>
          <Text style={exStyles.statValue}>{stat.value}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

/**
 * Example A — full-featured usage
 */
export default function VendorPromotionsScreen() {

  const PROMO_TABS: Tab[] = [
    { label: "Campaigns", value: "campaigns", component: CampaignsSlide },
    { label: "Coupons", value: "coupons", component: CouponsSlide },
    { label: "Analytics", value: "analytics", component: AnalyticsSlide },
  ];

  const { tabsRef, activeTab, activeIndex, onTabChange, goToNext, goToPrev, hasNext, hasPrev } =
    useSwipeableLayout({ tabs: PROMO_TABS, initialIndex: 0 });

  const renderContent = useCallback(
    ({ tab }: SlideRendererProps) => {
      switch (tab.value) {
        case "campaigns": return <CampaignsSlide />;
        case "coupons": return <CouponsSlide />;
        case "analytics": return <AnalyticsSlide />;
        default: return null;
      }
    },
    []
  );

  const renderHeader = useCallback(
    (tab: Tab) => (
      <View style={exStyles.header}>
        <View>
          <Text style={exStyles.headerSub}>PROMOTIONS</Text>
          <Text style={exStyles.headerTitle}>{tab.label}</Text>
        </View>
        <TouchableOpacity style={exStyles.addButton}>
          <Text style={exStyles.addButtonText}>+ New</Text>
        </TouchableOpacity>
      </View>
    ),
    []
  );

  const renderFooter = useCallback(
    (_tab: Tab) => (
      <View style={exStyles.footer}>
        <TouchableOpacity
          onPress={() => goToPrev()}
          disabled={!hasPrev}
          style={[exStyles.navBtn, !hasPrev && exStyles.navBtnDisabled]}
        >
          <Text style={exStyles.navBtnText}>← Prev</Text>
        </TouchableOpacity>

        <Text style={exStyles.footerPageText}>
          {activeIndex + 1} / {PROMO_TABS.length}
        </Text>

        <TouchableOpacity
          onPress={() => goToNext()}
          disabled={!hasNext}
          style={[exStyles.navBtn, !hasNext && exStyles.navBtnDisabled]}
        >
          <Text style={exStyles.navBtnText}>Next →</Text>
        </TouchableOpacity>
      </View>
    ),
    [goToNext, goToPrev, hasNext, hasPrev, activeIndex]
  );



  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F2F2F7" }}>
      <SwipeableLayout
        ref={tabsRef}
        tabs={PROMO_TABS}
        renderContent={renderContent}
        renderHeader={renderHeader}
        renderFooter={renderFooter}
        onTabChange={onTabChange}
        accentColor="#007AFF"
        tabBarBackgroundColor="#FFFFFF"
        inactiveLabelColor="#8E8E93"
        tabBarStyle={{ elevation: 2 }}
      />
    </SafeAreaView>
  );
}

// // ─── Example B: Minimal 3-tab usage ──────────────────────────────────────────

// export function MinimalExample() {
//   const TABS: Tab[] = [
//     { label: "Tab A", value: "a" },
//     { label: "Tab B", value: "b" },
//     { label: "Tab C", value: "c" },
//   ];

//   return (
//     <SwipeableLayout
//       tabs={TABS}
//       renderContent={({ tab }) => (
//         <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
//           <Text style={{ fontSize: 32 }}>Content for {tab.label}</Text>
//         </View>
//       )}
//     />
//   );
// }

// // ─── Example C: Imperative API usage ─────────────────────────────────────────

// export function ImperativeExample() {
//   const tabsRef = useRef<SwipeableLayoutHandle>(null);

//   const TABS: Tab[] = [
//     { label: "Step 1", value: "step1" },
//     { label: "Step 2", value: "step2" },
//     { label: "Step 3", value: "step3" },
//     { label: "Review", value: "review" },
//   ];

//   return (
//     <View style={{ flex: 1, paddingTop: 50 }}>
//       {/* External control buttons */}
//       <View style={{ flexDirection: "row", gap: 8, padding: 16 }}>
//         <TouchableOpacity
//           style={exStyles.addButton}
//           onPress={() => tabsRef.current?.goToTab(0)}
//         >
//           <Text style={exStyles.addButtonText}>Jump to Step 1</Text>
//         </TouchableOpacity>
//         <TouchableOpacity
//           style={exStyles.addButton}
//           onPress={() => tabsRef.current?.goToNext()}
//         >
//           <Text style={exStyles.addButtonText}>Next Step →</Text>
//         </TouchableOpacity>
//         <TouchableOpacity
//           style={[exStyles.addButton, { backgroundColor: "#34C759" }]}
//           onPress={() => tabsRef.current?.goToTab(3)}
//         >
//           <Text style={exStyles.addButtonText}>Go to Review</Text>
//         </TouchableOpacity>
//       </View>

//       <SwipeableLayout
//         ref={tabsRef}
//         tabs={TABS}
//         renderContent={({ tab, isActive }) => (
//           <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 12 }}>
//             <Text style={{ fontSize: 24, fontWeight: "700" }}>{tab.label}</Text>
//             <Text style={{ fontSize: 14, color: "#8E8E93" }}>
//               {isActive ? "✅ Currently active" : "Mounted but not visible"}
//             </Text>
//           </View>
//         )}
//         onTabChange={(tab, index) => {
//           console.log(`Tab changed → ${tab.label} (index ${index})`);
//           console.log("getCurrentIndex via ref:", tabsRef.current?.getCurrentIndex());
//         }}
//         accentColor="#FF5722"
//         scrollableTabs={false}
//       />
//     </View>
//   );
// }

// // ─── Example D: Scrollable tab bar (many tabs) ────────────────────────────────

// export function ScrollableTabBarExample() {
//   const MANY_TABS: Tab[] = [
//     { label: "All", value: "all" },
//     { label: "Active", value: "active" },
//     { label: "Paused", value: "paused" },
//     { label: "Expired", value: "expired" },
//     { label: "Scheduled", value: "scheduled" },
//     { label: "Drafts", value: "drafts" },
//   ];

//   return (
//     <SwipeableLayout
//       tabs={MANY_TABS}
//       scrollableTabs   // Tab bar scrolls horizontally when tabs overflow
//       renderContent={({ tab }) => (
//         <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
//           <Text style={{ fontSize: 20, fontWeight: "600" }}>{tab.label} content</Text>
//         </View>
//       )}
//       accentColor="#7C3AED"
//     />
//   );
// }

// ─── Styles for examples ──────────────────────────────────────────────────────

const exStyles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    paddingBottom: 10,
    backgroundColor: "#FFFFFF",
  },
  headerSub: {
    fontSize: 11,
    fontWeight: "700",
    color: "#8E8E93",
    letterSpacing: 0.8,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#1C1C1E",
    marginTop: 2,
    letterSpacing: -0.5,
  },
  addButton: {
    backgroundColor: "#007AFF",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(0,0,0,0.08)",
  },
  footerPageText: {
    fontSize: 13,
    color: "#8E8E93",
    fontWeight: "600",
  },
  navBtn: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  navBtnDisabled: {
    backgroundColor: "#E5E5EA",
  },
  navBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  // Campaign cards
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1C1C1E",
    marginBottom: 5,
  },
  badge: {
    alignSelf: "flex-start",
    borderRadius: 99,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeActive: { backgroundColor: "#EAFAF0" },
  badgePaused: { backgroundColor: "#FFF5E6" },
  badgeText: { fontSize: 10, fontWeight: "700" },
  discount: {
    fontSize: 16,
    fontWeight: "800",
    color: "#007AFF",
  },
  // Coupon cards
  couponCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
    gap: 10,
  },
  couponLeft: { flexDirection: "row", justifyContent: "space-between" },
  couponCode: {
    fontSize: 16,
    fontWeight: "800",
    color: "#007AFF",
    fontVariant: ["tabular-nums"],
  },
  couponMeta: { fontSize: 12, color: "#8E8E93" },
  progressBg: {
    height: 5,
    backgroundColor: "#F2F2F7",
    borderRadius: 99,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#007AFF",
    borderRadius: 99,
  },
  // Analytics
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(0,0,0,0.08)",
  },
  statLabel: { fontSize: 14, color: "#48484A" },
  statValue: { fontSize: 16, fontWeight: "800", color: "#1C1C1E" },
});