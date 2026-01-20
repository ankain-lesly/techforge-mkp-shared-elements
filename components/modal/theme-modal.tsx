import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { shadowElevationStyles } from "@/@package/shared/lib/styles.util";
import { Feather } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";
import { CustomModalWrapper } from "../ui/custom-modal";
import { LeeModalProps } from "./core/lee-modal-hook";

interface ThemeOption {
  id: "light" | "dark" | "system" | 'fancy';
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
    {
      id: "fancy",
      title: "Fancy",
      subtitle: "Custom fancy theme",
      icon: "git-branch",
      iconColor: "#10B981",
    },
  ];

  const handleThemeSelect = (themeId: ThemeOption['id']) => {
    setTheme(themeId as any);
    onClose?.();
  };

  const ThemeOption = ({ option }: { option: ThemeOption }) => {
    const isSelected = preference === option.id;

    return (
      <TouchableOpacity
        onPress={() => handleThemeSelect(option.id)}
        style={[
          // shadowElevationStyles[isSelected ? 2 : 1],
          {
            borderWidth: 2,
            borderColor: isSelected ? colors.dark : colors.lightSoft,
          }
        ]}
        className={`rounded-2xl p-4 mb-3 gap-x-4 ${isSelected ? "bg-dark" : "bg-light"
          }`}>
        <View className="flex-row items-center gap-x-4">
          <Feather
            name={option.icon}
            size={20}
            color={isSelected ? colors.theme : colors.dark}
          />

          <View className="flex-1">
            <View className="flex-row items-center justify-between">
              <Text className={`text-lg font-semibold ${isSelected ? "text-light" : "text-dark"}`}>
                {option.title}
              </Text>
              {isSelected && (
                <View className="w-6 h-6 bg-theme rounded-full items-center justify-center">
                  <Feather name="check" size={16} color="white" />
                </View>
              )}
            </View>
            <Text className={`text-sm mt-1 ${isSelected ? "text-light" : "text-muted"}`}>
              {option.subtitle}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <CustomModalWrapper>

      {/* Header */}
      <View className="flex-row items-center mb-6">
        <View className="flex-1">
          <Text className="text-xl font-bold text-dark">Choose Theme</Text>
          <Text className="text-sm text-muted mt-1">
            Select your preferred app appearance
          </Text>
        </View>
      </View>

      {/* Theme Options */}
      <View className="mb-4">
        {themeOptions.map((option) => (
          <ThemeOption key={option.id} option={option} />
        ))}
      </View>

      {/* Quick Toggle */}
      <View
        style={shadowElevationStyles[1]}
        className="bg-light-soft rounded-xl p-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-base font-medium text-dark">
              Quick Toggle
            </Text>
            <Text className="text-sm text-muted mt-1">
              Switch between light and dark
            </Text>
          </View>
          <TouchableOpacity
            onPress={toggleTheme}
            style={shadowElevationStyles[1]}
            className="bg-theme rounded-full p-3">
            <Feather
              name={theme === "dark" ? "sun" : "moon"}
              size={20}
              color="white"
            />
          </TouchableOpacity>
        </View>
      </View>
    </CustomModalWrapper>
  );
};

export default ThemeModal;
