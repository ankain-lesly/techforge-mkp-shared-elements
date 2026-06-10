import { cn } from "@/@package/shared/lib/utils";
import React, { useRef } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";

export interface VerificationCodeInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  keyboardType?: TextInputProps["keyboardType"];
  autoFocus?: boolean;
  disabled?: boolean;
  className?: string;
}

export function VerificationCodeInput({
  length = 5,
  value,
  onChange,
  keyboardType = "number-pad",
  autoFocus = false,
  disabled = false,
  className,
}: VerificationCodeInputProps) {
  const inputRef = useRef<TextInput>(null);
  const digits = value.padEnd(length, " ").slice(0, length).split("");
  const activeIndex = Math.min(value.length, length - 1);

  const handleChange = (text: string) => {
    const sanitized =
      keyboardType === "number-pad"
        ? text.replace(/\D/g, "")
        : text.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
    onChange(sanitized.slice(0, length));
  };

  return (
    <View className={cn("relative", className)}>
      <View pointerEvents="none" className="flex-row justify-center gap-2">
        {digits.map((digit, index) => (
          <View
            key={index}
            className={cn(
              "h-16 w-16 items-center justify-center rounded-2xl border-2 bg-background-primary",
              digit.trim()
                ? "border-foreground/50"
                : index === activeIndex && value.length < length
                  ? "border-primary"
                  : "border-border",
            )}>
            <Text className="text-center text-2xl font-bold text-foreground">
              {digit.trim() || "•"}
            </Text>
          </View>
        ))}
      </View>

      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={handleChange}
        keyboardType={keyboardType}
        maxLength={length}
        autoFocus={autoFocus}
        editable={!disabled}
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        importantForAutofill="yes"
        caretHidden
        selectTextOnFocus={false}
        style={styles.hiddenInput}
        accessibilityLabel="Verification code"
        accessibilityHint="Enter or paste the verification code"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  hiddenInput: {
    ...StyleSheet.absoluteFill,
    opacity: 0,
    fontSize: 24,
    color: "transparent",
  },
});
