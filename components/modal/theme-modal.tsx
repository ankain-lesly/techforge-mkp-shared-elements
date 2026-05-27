import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { getBoxShadowStyle } from "@/@package/shared/lib/styles.util";
import { Feather } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";
import { cn } from "../../lib/utils";
import { CustomModalWrapper } from "../ui/custom-modal";
import { LeeModalProps } from "./core/lee-modal-hook";

interface ThemeOption {
  id: "light" | "dark" | "system" | "fancy";
  title: string;
  subtitle: string;
  icon: keyof typeof Feather.glyphMap;
  iconColor: string;
}

const ThemeModal = ({ onClose }: LeeModalProps) => {
  const { colors, theme, preference, setTheme, toggleTheme } = useThemeColor();

  const themeOptions: ThemeOption[] = [
    {
      id: "light",
      title: "Light",
      subtitle: "Always use light theme",
      icon: "sun",
      iconColor: "#F59E0B",
    },
    {
      id: "dark",
      title: "Dark",
      subtitle: "Always use dark theme",
      icon: "moon",
      iconColor: "#6366F1",
    },
    {
      id: "system",
      title: "System",
      subtitle: "Follow system settings",
      icon: "smartphone",
      iconColor: "#10B981",
    },
    // {
    //   id: "fancy",
    //   title: "Fancy",
    //   subtitle: "Custom fancy theme",
    //   icon: "git-branch",
    //   iconColor: "#10B981",
    // },
  ];

  const handleThemeSelect = (themeId: ThemeOption["id"]) => {
    setTheme(themeId);
    onClose?.();
  };

  const ThemeOption = ({ option }: { option: ThemeOption }) => {
    const isSelected = preference === option.id;

    return (
      <TouchableOpacity
        onPress={() => handleThemeSelect(option.id)}
        className={cn(
          `rounded-2xl p-4 mb-3 gap-x-4 border border-border`,
          isSelected ? "bg-foreground" : "bg-background",
        )}
      >
        <View className="flex-row items-center gap-x-4">
          <Feather
            name={option.icon}
            size={20}
            color={isSelected ? colors.primary : colors.foreground}
          />

          <View className="flex-1">
            <View className="flex-row items-center justify-between">
              <Text
                className={`text-base font-semibold ${isSelected ? "text-background" : "text-foreground"}`}
              >
                {option.title}
              </Text>
              {isSelected && (
                <View className="w-6 h-6 bg-primary rounded-full items-center justify-center">
                  <Feather name="check" size={16} color="white" />
                </View>
              )}
            </View>
            <Text
              className={`text-sm -mt-1 ${isSelected ? "text-background" : "text-foreground-muted"}`}
            >
              {option.subtitle}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <CustomModalWrapper
      closeBtn
      title="Choose Theme"
      // subTitle="Select your preferred app appearance"
    >
      {/* Theme Options */}
      <View className="">
        {themeOptions.map((option) => (
          <ThemeOption key={option.id} option={option} />
        ))}
      </View>

      {/* Quick Toggle */}
      <TouchableOpacity
        onPress={toggleTheme}
        style={getBoxShadowStyle(1)}
        className="bg-background-primary rounded-xl p-4"
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-base font-bold text-foreground">
              Quick Toggle
            </Text>
            <Text className="text-sm text-foreground-muted mt-1">
              Switch between light and dark
            </Text>
          </View>
          <View className="bg-primary rounded-full p-3">
            <Feather
              name={theme === "dark" ? "sun" : "moon"}
              size={20}
              color="white"
            />
          </View>
        </View>
      </TouchableOpacity>
    </CustomModalWrapper>
  );
};

export default ThemeModal;
