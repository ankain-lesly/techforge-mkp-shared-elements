import { FormInputSimple } from "@/@package/shared/components/ui/form-input";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Platform, Pressable, View } from "react-native";
import { KeyboardStickyView } from "react-native-keyboard-controller";
import { ThemeText } from "../../ui/theme-text";

interface MessageInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

/**
 * Chat-style message input — sticky above keyboard (KeyboardStickyView).
 */
export function MessageInput({
  onSend,
  disabled,
  placeholder = "Type a message...",
}: MessageInputProps) {
  const [text, setText] = useState("");
  const { colors } = useThemeColor();

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    if (Platform.OS !== "web")
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSend(trimmed);
    setText("");
  };

  return (
    <KeyboardStickyView offset={{ closed: 0, opened: 0 }} className="">
      {/* //bg-background border-t border-border */}
      <View className="pb-safe">
        <View className="flex-row items-end gap-2 p-3 pb-0">
          <View className="relative w-full flex-1 flex-row items-end gap-1 rounded-3xl bg-background-secondary ">
            <Pressable className="w-12 h-12 items-center justify-center rounded-full">
              <Feather name="link" size={20} color={colors.foregroundMuted} />
            </Pressable>
            <FormInputSimple
              value={text}
              onChangeText={setText}
              placeholder={placeholder}
              inputClassName="min-h-12 rounded-3xl bg-background-secondary border-0 px-0"
              className="flex-1"
              multiline
              maxLength={500}
              // className="flex-1"
              numberOfLines={5}
              editable={!disabled}
              onSubmitEditing={handleSend}
              returnKeyType="send"
            />
            <Pressable className="w-12 h-12 items-center justify-center rounded-full">
              <Feather name="mic" size={20} color={colors.foregroundMuted} />
            </Pressable>
            {!text && (
              <Pressable className="w-12 h-12 items-center justify-center rounded-full">
                <Feather
                  name="camera"
                  size={20}
                  color={colors.foregroundMuted}
                />
              </Pressable>
            )}
          </View>

          <Pressable
            onPress={handleSend}
            disabled={!text.trim() || disabled}
            className="w-12 h-12 items-center justify-center rounded-full bg-primary disabled:opacity-50">
            <Feather name="send" size={20} color="white" />
          </Pressable>
        </View>
        <ThemeText className="text-[10px] text-foreground-muted text-center my-2">
          Support may also reply by email
        </ThemeText>
      </View>
    </KeyboardStickyView>
  );
}
