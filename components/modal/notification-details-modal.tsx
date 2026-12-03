import AssetPreviewModal, {
  AssetPreviewData,
} from "@/@package/shared/components/modal/asset-preview-modal";
import type { LeeModalProps } from "@/@package/shared/components/modal/core/lee-modal-hook";
import { useLeeModal } from "@/@package/shared/components/modal/core/lee-modal-hook";
import Button from "@/@package/shared/components/ui/button";
import { CustomModalWrapper } from "@/@package/shared/components/ui/custom-modal";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import type { NotificationAction } from "@/@package/shared/lib/notification-utils";
import {
  getNotificationSubtitle,
  NOTIFICATION_TYPE_CONFIG,
  PRIORITY_CONFIG,
} from "@/@package/shared/lib/notification-utils";
import type { ANotification } from "@/@package/shared/types/schema";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { formatDate } from "../../lib/utils";

export interface NotificationDetailsData {
  notification: ANotification;
  actions?: NotificationAction[];
  onAction?: (
    action: NotificationAction,
    notification: ANotification,
  ) => Promise<void>;
}

/**

 * Full notification content modal — premium read experience.

 * Actions are pre-resolved by the caller; this modal only renders and dispatches them.

 */

export function NotificationDetailsModal({
  data,

  onClose,
}: LeeModalProps<NotificationDetailsData>) {
  const { notification, actions = [], onAction } = data;

  const modal = useLeeModal();

  const [loadingActionId, setLoadingActionId] = useState<string | null>(null);

  const mediaUrls = useMemo<string[]>(() => {
    const raw = notification.data?.media;

    if (!raw) return [];

    return Array.isArray(raw) ? raw : [raw];
  }, [notification.data]);

  const openPreview = (url: string) => {
    modal.show<AssetPreviewData>({
      component: AssetPreviewModal,

      data: { url, title: notification.title },
    });
  };

  const typeConfig =
    NOTIFICATION_TYPE_CONFIG[notification.type] ??
    NOTIFICATION_TYPE_CONFIG.other;

  const priorityConfig =
    notification.priority === "high"
      ? PRIORITY_CONFIG[notification.priority]
      : null;

  const subtitle = getNotificationSubtitle(notification);

  const dateLabel = formatDate(notification.createdAt);

  const handleActionPress = useCallback(
    async (action: NotificationAction) => {
      if (loadingActionId) return;

      try {
        if (action.kind === "navigate" && action.href) {
          onClose();

          router.push(action.href as never);

          return;
        }

        if (action.kind === "handler" && onAction) {
          setLoadingActionId(action.id);

          await onAction(action, notification);

          onClose();
        }
      } finally {
        setLoadingActionId(null);
      }
    },

    [loadingActionId, notification, onAction, onClose],
  );

  return (
    <CustomModalWrapper closeBtn title="Notification Details" nudge>
      <View className="flex-row items-center justify-between pt-2 pb-3">
        <View className="flex-1 mr-3">
          <ThemeText className="text-[11px] font-medium text-foreground-muted uppercase tracking-wider">
            {subtitle}
          </ThemeText>

          <ThemeText
            className="text-lg font-semibold text-foreground mt-0.5"
            numberOfLines={2}>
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
            className="w-11 h-11 rounded-2xl items-center justify-center"
            style={{ backgroundColor: typeConfig.color + "18" }}>
            <Feather
              name={typeConfig.icon}
              size={20}
              color={typeConfig.color}
            />
          </View>

          <View className="flex-1">
            <ThemeText className="text-xs text-foreground-muted">
              Sent: {dateLabel}
            </ThemeText>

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

        {mediaUrls.length > 0 && (
          <View className="mt-4 gap-2">
            <ThemeText className="text-xs font-medium text-foreground-muted uppercase tracking-wider mb-1">
              {mediaUrls.length === 1
                ? "Attachment"
                : `Attachments (${mediaUrls.length})`}
            </ThemeText>

            <View className="flex-row flex-wrap gap-2">
              {mediaUrls.map((url, index) => (
                <Pressable
                  key={index}
                  onPress={() => openPreview(url)}
                  className="rounded-xl overflow-hidden active:opacity-75"
                  style={{
                    width: mediaUrls.length === 1 ? "100%" : 100,

                    height: mediaUrls.length === 1 ? 200 : 100,
                  }}>
                  <Image
                    source={{ uri: url }}
                    contentFit="cover"
                    style={{ width: "100%", height: "100%" }}
                    transition={150}
                  />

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

      {actions.length > 0 && (
        <CustomModalWrapper.Footer className="border-0">
          <View className="gap-2 flex-row flex-wrap gap-4">
            {actions.map((action) => (
              <Button
                key={action.id}
                text={action.label}
                variant={action.variant ?? "primary"}
                leftIcon={action.icon}
                isLoading={loadingActionId === action.id}
                disabled={
                  loadingActionId != null && loadingActionId !== action.id
                }
                onPress={() => handleActionPress(action)}
                className="rounded-2xl"
                size="sm"
              />
            ))}
          </View>
        </CustomModalWrapper.Footer>
      )}
    </CustomModalWrapper>
  );
}
