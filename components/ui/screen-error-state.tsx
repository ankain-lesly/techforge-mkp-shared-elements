import Button from "@/@package/shared/components/ui/button";
import { Illustration } from "@/@package/shared/components/ui/illustration";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { cn } from "@/@package/shared/lib/utils";
import React from "react";
import { View, ViewProps } from "react-native";

export interface ScreenErrorStateProps extends ViewProps {
  title?: string;
  description?: string;
  /** Custom illustration (e.g. app SVG). Takes precedence over built-in network art. */
  illustration?: React.ReactNode;
  onRetry?: () => void;
  retryLabel?: string;
  showIllustration?: boolean;
}

export function ScreenErrorState({
  title = "Something went wrong",
  description = "We could not load this content. Please try again.",
  illustration,
  onRetry,
  retryLabel = "Try again",
  showIllustration = true,
  className,
  style,
  ...props
}: ScreenErrorStateProps) {
  return (
    <View
      className={cn("py-12 items-center px-8", className)}
      style={style}
      {...props}
    >
      {illustration ? (
        <View className="mb-4 items-center">{illustration}</View>
      ) : showIllustration ? (
        <Illustration variant="network" className="mb-4" />
      ) : null}
      <ThemeText className="text-lg font-bold text-foreground text-center mb-2">
        {title}
      </ThemeText>
      <ThemeText className="text-sm text-foreground-muted text-center mb-6">
        {description}
      </ThemeText>
      {onRetry ? (
        <Button
          text={retryLabel}
          variant="outline"
          size="sm"
          onPress={onRetry}
        />
      ) : null}
    </View>
  );
}
