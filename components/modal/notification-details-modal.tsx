import AssetPreviewModal, { AssetPreviewData } from "@/@package/shared/components/modal/asset-preview-modal";
import type { LeeModalProps } from "@/@package/shared/components/modal/core/lee-modal-hook";
import { useLeeModal } from "@/@package/shared/components/modal/core/lee-modal-hook";
import { CustomModalWrapper } from "@/@package/shared/components/ui/custom-modal";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import {
  getNotificationSubtitle,
  NOTIFICATION_TYPE_CONFIG,
  PRIORITY_CONFIG,
} from "@/@package/shared/lib/notification-utils";
import type { ANotification } from "@/@package/shared/types/schema";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { useMemo } from "react";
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
}: LeeModalProps<NotificationDetailsData>) {
  const { notification } = data;
  const modal = useLeeModal();

  // Normalise data?.media → always string[]
  const mediaUrls = useMemo<string[]>(() => {
    const raw = notification.data?.media;
    if (!raw) return [];
    return Array.isArray(raw) ? raw : [raw];
  }, [notification.data]);

  const openPreview = (url: string) => {
    modal.show<AssetPreviewData>({
      component: AssetPreviewModal,
      data: { url, title: notification.title },
      // presentation: "fullScreenModal",
    });
  };
  const typeConfig =
    NOTIFICATION_TYPE_CONFIG[notification.type] ?? NOTIFICATION_TYPE_CONFIG.other;
  const priorityConfig =
    notification.priority === "high"
      ? PRIORITY_CONFIG[notification.priority]
      : null;
  const subtitle = getNotificationSubtitle(notification);
  const dateLabel = new Date(notification.createdAt).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <CustomModalWrapper className="bg-background rounded-t-2xl pb-safe" closeBtn title="Notification Details" nudge>
      <View className="flex-row items-center justify-between pt-2 pb-3">
        <View className="flex-1 mr-3">
          <ThemeText className="text-[11px] font-medium text-foreground-muted uppercase tracking-wider">
            {subtitle}
          </ThemeText>
          <ThemeText className="text-lg font-semibold text-foreground mt-0.5" numberOfLines={2}>
            {notification.title}
          </ThemeText>
        </View>
      </View>

      <ScrollView
        className="pb-6"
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

        <ThemeText className="text-foreground leading-6">
          {notification.message}
        </ThemeText>

        {/* Media */}
        {mediaUrls.length > 0 && (
          <View className="mt-4 gap-2">
            <ThemeText className="text-xs font-medium text-foreground-muted uppercase tracking-wider mb-1">
              {mediaUrls.length === 1 ? "Attachment" : `Attachments (${mediaUrls.length})`}
            </ThemeText>
            <View className="flex-row flex-wrap gap-2">
              {mediaUrls.map((url, index) => (
                <Pressable
                  key={index}
                  onPress={() => openPreview(url)}
                  className="rounded-xl overflow-hidden active:opacity-75"
                  style={{ width: mediaUrls.length === 1 ? "100%" : 100, height: mediaUrls.length === 1 ? 200 : 100 }}
                >
                  <Image
                    source={{ uri: url }}
                    contentFit="cover"
                    style={{ width: "100%", height: "100%" }}
                    transition={150}
                  />
                  {/* Overlay hint for multi-image */}
                  {mediaUrls.length > 1 && (
                    <View className="absolute bottom-1 right-1 bg-black/40 rounded px-1 py-0.5">
                      <ThemeText className="text-white text-[10px] font-medium">
                        {index + 1}/{mediaUrls.length}
                      </ThemeText>
                    </View>
                  )}
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </CustomModalWrapper>
  );
}
