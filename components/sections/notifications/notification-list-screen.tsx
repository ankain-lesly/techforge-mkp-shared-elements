import { Badge } from "@/@package/shared/components/badge";
import ActionSheetModal, {
  ActionSheetAction,
} from "@/@package/shared/components/modal/action-sheet-modal";
import { useLeeModal } from "@/@package/shared/components/modal/core/lee-modal-hook";
import { CustomHeader } from "@/@package/shared/components/ui/custom-header";
import {
  useNotificationVisitTracker,
  useNotifications,
} from "@/@package/shared/hooks/useNotifications";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";

// import { useNotifications } from "@/hooks/useNotifications";
import { useAuth } from "@/@package/shared/stores/auth-store";
import { Ionicons } from "@expo/vector-icons";
import React, { useCallback } from "react";
import { TouchableOpacity, View } from "react-native";
import {
  NotificationsList,
  type NotificationsListProps,
} from "./notification-list";

/**
 * Notification center — stack from More / drawer.
 * Purpose: View and act on notifications (orders, reviews, support, etc.).
 * Primary action: tap notification → deep link or details modal.
 * Secondary: pull-to-refresh, mark all read, swipe-to-delete.
 *
 * Layout: header + single column list with section headers (Today, Yesterday, etc.).
 */
export function NotificationsListScreen({
  resolveNotificationActions,
  onNotificationAction,
}: NotificationsListProps = {}) {
  const modal = useLeeModal();
  const { colors } = useThemeColor();
  const { isAuthenticated } = useAuth();
  useNotificationVisitTracker();
  const { unreadCount, hasNotifications } = useNotifications();

  // const markAllMutation = useMarkAllAsRead()

  const handleMenuOptions = useCallback(() => {
    const options: ActionSheetAction[] = [
      // clear all
      {
        id: "clear_all",
        title: "Clear All",
        featherIcon: "trash",
        isDestructive: true,
      },
      // Mark All as ready
      {
        id: "mark_all_read",
        title: "Mark All as Read",
        featherIcon: "check",
      },
    ];

    modal.show({
      component: ActionSheetModal,
      data: {
        // subTitle: `Notifications`,
        // title: "Manage Notifications",
        actions: options,
      },
      presentation: "bottomFullScreen",
      onComplete: ({ id }) => {
        switch (id) {
          case "clear_all":
            // TODO: --
            // handleQuickAction?.(order.id, "confirmed");
            break;
          case "mark_all_read":
            // TODO: --
            // handleCancel(order);
            break;
        }
      },
    });
  }, [modal]);

  return (
    <View className="flex-1 bg-background">
      <CustomHeader
        title="Notifications"
        className="bg-background-primary"
        contentRight={
          isAuthenticated && (
            <View className="flex-row items-center gap-2">
              {unreadCount > 0 ? (
                <Badge
                  label={unreadCount > 99 ? "99+" : unreadCount.toString()}
                  color="#fff"
                  bgColor={colors.destructive}
                  size="sm"
                />
              ) : null}
              {/* Mark All as Read */}
              {/* Mark All as Read */}
              {/* Mark All as Read */}

              {hasNotifications && (
                <TouchableOpacity
                  // onPress={() => router.push("/(drawer)/(tabs)/notifications")}
                  onPress={handleMenuOptions}
                  className="p-2 rounded-lg">
                  <Ionicons
                    name="ellipsis-vertical"
                    size={20}
                    color={colors.foreground}
                  />
                </TouchableOpacity>
              )}
            </View>
          )
        }
      />
      <NotificationsList
        resolveNotificationActions={resolveNotificationActions}
        onNotificationAction={onNotificationAction}
      />
    </View>
  );
}
