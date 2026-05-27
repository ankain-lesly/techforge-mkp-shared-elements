import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { buildLabel, cn, formatDate } from "@/@package/shared/lib/utils";
import { AuditLog } from "@/@package/shared/types/schema";
import { Feather } from "@expo/vector-icons";
import { View } from "react-native";
import { ThemeText } from "../../ui/theme-text";

export function AuditLogList({ activities = [] }: { activities: AuditLog[] }) {
  const { colors } = useThemeColor();

  if (activities.length === 0) {
    return (
      <View className="bg-card p-10 rounded-[32px] border border-border border-dashed items-center justify-center">
        <Feather
          name="activity"
          size={32}
          color={colors.foregroundMuted}
          style={{ opacity: 0.3 }}
        />
        <ThemeText className="text-foreground-muted mt-3 text-sm font-medium">
          No activity recorded yet
        </ThemeText>
      </View>
    );
  }

  return (
    <View className="">
      {activities.map((activity, idx) => (
        <AuditLogCard
          activity={activity}
          key={idx}
          isLast={idx === activities.length - 1}
        />
      ))}
    </View>
  );
}

export function AuditLogCard({
  activity,
  isLast,
}: {
  activity: AuditLog;
  isLast: boolean;
}) {
  const { colors } = useThemeColor();

  const getIcon = () => {
    switch (activity.severity) {
      case "ERROR":
      case "CRITICAL":
        return "alert-circle";
      case "WARN":
        return "alert-triangle";
      default:
        return "activity";
    }
  };

  const getIconColor = () => {
    switch (activity.severity) {
      case "ERROR":
      case "CRITICAL":
        return "#EF4444";
      case "WARN":
        return "#F59E0B";
      default:
        return colors.foregroundMuted;
    }
  };

  const getIconBg = () => {
    switch (activity.severity) {
      case "ERROR":
      case "CRITICAL":
        return "bg-red-500/10 border-red-500/20";
      case "WARN":
        return "bg-amber-500/10 border-amber-500/20";
      default:
        return "bg-foreground/5 border-foreground/10";
    }
  };

  return (
    <View
      className={cn(
        "bg-card p-4 rounded-[32px] border border-border flex-row gap-4",
        !isLast && "mb-3",
      )}
    >
      <View className="items-center">
        <View
          className={cn(
            "size-10 mt-2 rounded-full items-center justify-center border",
            getIconBg(),
          )}
        >
          <Feather name={getIcon()} size={16} color={getIconColor()} />
        </View>
        {!isLast && <View className="w-px flex-1 bg-border/40 my-2" />}
      </View>
      <View className="flex-1 pt-1">
        <View className="flex-row justify-between items-start mb-1">
          <ThemeText className="text-[10px] font-bold text-foreground-muted uppercase tracking-widest">
            {activity.resourceType || "SYSTEM"}
          </ThemeText>
          <ThemeText className="text-[10px] text-foreground-muted font-medium">
            {formatDate(activity.createdAt)}
          </ThemeText>
        </View>
        <ThemeText className="text-base capitalize font-bold text-foreground mb-0.5">
          {buildLabel(activity.action).toLowerCase()}
        </ThemeText>

        {activity?.details && (
          <ThemeText
            className="text-foreground-muted leading-relaxed"
            numberOfLines={2}
          >
            {activity?.details}
          </ThemeText>
        )}

        {(activity.changes || activity.metadata) && (
          <View className="border border-border p-2 rounded-lg bg-background-primary/50 hidden">
            {activity.metadata && (
              <ThemeText
                className="text-xs text-foreground-muted leading-relaxed"
                numberOfLines={2}
              >
                {
                  JSON.stringify(activity.metadata)
                  // .replace(/["{}]/g, "")
                  // .replace(/:/g, ": ")
                }
              </ThemeText>
            )}

            {activity.changes && (
              <ThemeText
                className="text-xs text-foreground-muted leading-relaxed"
                numberOfLines={2}
              >
                {
                  JSON.stringify(activity.changes)
                  // .replace(/["{}]/g, "")
                  // .replace(/:/g, ": ")
                }
              </ThemeText>
            )}
          </View>
        )}
      </View>
    </View>
  );
}
