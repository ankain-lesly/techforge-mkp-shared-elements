import type { LeeModalProps } from "@/@package/shared/components/modal/core/lee-modal-hook";
import Button from "@/@package/shared/components/ui/button";
import { CustomModalWrapper } from "@/@package/shared/components/ui/custom-modal";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { cn } from "@/@package/shared/lib/utils";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { ReactNode } from "react";
import { Platform, Pressable, ScrollView, View } from "react-native";

export interface ActionSheetAction {
  id: string | number;
  title: ReactNode;
  featherIcon?: keyof typeof Feather.glyphMap;
  systemIcon?: string;
  isDestructive?: boolean;
  isMuted?: boolean;
  isSelected?: boolean;
  _remove?: boolean;
}

export interface ActionSheetModalProps {
  title?: string;
  subTitle?: string;
  actions: ActionSheetAction[];
}

export default function ActionSheetModal({
  data,
  onComplete,
  onClose,
}: LeeModalProps<ActionSheetModalProps>) {
  const { colors } = useThemeColor();
  const { title, subTitle, actions: _actions = [] } = data;

  const actions = _actions.filter((a) => a?._remove !== true);

  const handleActionPress = (actionId: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onComplete(actionId);
  };

  return (
    <CustomModalWrapper
      className="bg-background rounded-t-3xl pb-6"
      contentClassName="px-6 py-4">
      {/* Grabber for bottom-sheet affordance */}
      <View className="self-center w-10 h-1 rounded-full bg-foreground/20 mb-4" />
      {title ? (
        <View className="pb-3">
          {subTitle && (
            <ThemeText className="text-sm text-foreground-muted">
              {subTitle}
            </ThemeText>
          )}
          <ThemeText className="text-lg font-semibold text-foreground">
            {title}
          </ThemeText>
          <Pressable
            onPress={onClose}
            hitSlop={12}
            className="absolute right-0 top-0 min-w-11 min-h-11 items-center justify-center">
            <Feather name="x" size={20} color={colors.foregroundMuted} />
          </Pressable>
        </View>
      ) : null}
      <View className="rounded-xl overflow-hidden max-h-[70vh]">
        <ScrollView showsVerticalScrollIndicator={false}>
          {actions.map((action, index) => (
            <Pressable
              key={index}
              onPress={() => handleActionPress(action.id.toString())}
              className={`flex-row items-center gap-3 px-4 py-3 rounded-xl active:bg-foreground/5 active:opacity-70 min-h-12 ${
                index < actions.length - 1 ? "border-b border-border/50" : ""
              }`}
              style={{ minHeight: 48 }}>
              {action.isSelected ? (
                <Feather name="check-circle" size={18} color={colors.primary} />
              ) : action.featherIcon ? (
                <Feather
                  name={action.featherIcon}
                  size={18}
                  color={
                    action.isDestructive
                      ? colors.destructive
                      : action.isMuted
                        ? colors.foregroundMuted
                        : colors.foregroundMuted
                  }
                />
              ) : (
                <Feather
                  name="circle"
                  size={18}
                  color={colors.foregroundMuted}
                />
              )}
              <ThemeText
                className={cn(
                  `flex-1 text-base_ font-normal ${action.isSelected ? "text-primary" : action.isDestructive ? "text-destructive font-medium" : "text-foreground"}`,
                  action.isMuted && "text-foreground-muted",
                )}>
                {action.title}
              </ThemeText>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <Button
        text="Dismiss"
        onPress={onClose}
        variant="ghost"
        size="sm"
        className="w-full mt-4"
        textClassName="text-foreground-muted"
      />
    </CustomModalWrapper>
  );
}
