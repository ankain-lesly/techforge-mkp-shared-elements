import type { LeeModalProps } from "@/@package/shared/components/modal/core/lee-modal-hook";
import { CustomModalWrapper } from "@/@package/shared/components/ui/custom-modal";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import {
  getNotificationSubtitle,
  NOTIFICATION_TYPE_CONFIG,
  PRIORITY_CONFIG,
} from "@/@package/shared/lib/notification-utils";
import type { ANotification } from "@/@package/shared/types/schema";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { Pressable, ScrollView, View } from "react-native";

interface NotificationDetailsData {
  notification: ANotification;
}

/**
 * Full notification content modal — premium read experience.
 * Used when user taps a notification card without a deep-link target.
 */
export function NotificationDetailsModal({
  data,
  onClose,
}: LeeModalProps<NotificationDetailsData>) {
  const { colors } = useThemeColor();
  const { notification } = data;
  const typeConfig =
    NOTIFICATION_TYPE_CONFIG[notification.type] ?? NOTIFICATION_TYPE_CONFIG.other;
  const priorityConfig =
    notification.priority === "high" || notification.priority === "urgent"
      ? PRIORITY_CONFIG[notification.priority]
      : null;
  const subtitle = getNotificationSubtitle(notification);
  const dateLabel = new Date(notification.createdAt).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <CustomModalWrapper className="bg-background rounded-t-2xl pb-safe">
      <View className="self-center w-10 h-1 rounded-full bg-foreground/20 mb-4" />
      <View className="flex-row items-center justify-between px-5 pt-2 pb-3">
        <View className="flex-1 mr-3">
          <ThemeText className="text-[11px] font-medium text-foreground-muted uppercase tracking-wider">
            {subtitle}
          </ThemeText>
          <ThemeText className="text-lg font-semibold text-foreground mt-0.5" numberOfLines={2}>
            {notification.title}
          </ThemeText>
        </View>
        <Pressable
          onPress={onClose}
          hitSlop={12}
          className="min-w-11 min-h-11 items-center justify-center rounded-full bg-background-primary">
          <Feather name="x" size={20} color={colors.foregroundMuted} />
        </Pressable>
      </View>

      <ScrollView
        className="px-5 pb-6"
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center gap-2 mb-3">
          <View
            className="w-10 h-10 rounded-full items-center justify-center"
            style={{ backgroundColor: typeConfig.color + "18" }}>
            <Feather name={typeConfig.icon} size={20} color={typeConfig.color} />
          </View>
          <View className="flex-1">
            <ThemeText className="text-xs text-foreground-muted">{dateLabel}</ThemeText>
            {priorityConfig && (
              <View className="flex-row mt-1">
                <View
                  className="px-2 py-0.5 rounded"
                  style={{
                    backgroundColor: priorityConfig.bgColor,
                  }}>
                  <ThemeText
                    className="text-[11px] font-medium"
                    style={{ color: priorityConfig.color }}>
                    {priorityConfig.label}
                  </ThemeText>
                </View>
              </View>
            )}
          </View>
        </View>

        <ThemeText className="text-base text-foreground leading-6">
          {notification.message}
        </ThemeText>
      </ScrollView>
    </CustomModalWrapper>
  );
}
