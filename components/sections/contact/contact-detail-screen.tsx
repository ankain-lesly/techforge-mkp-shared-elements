import { useLeeModal } from "@/@package/shared/components/modal/core/lee-modal-hook";
import Button from "@/@package/shared/components/ui/button";
import { CustomHeader } from "@/@package/shared/components/ui/custom-header";
import { ThemeText } from "@/@package/shared/components/ui/theme-text";
import { CONTACT_OPTIONS } from "@/@package/shared/constants";
import useAppStoreActions from "@/@package/shared/hooks/useAppStoreActions";
import { useThemeColor } from "@/@package/shared/hooks/useThemeColor";
import { openSupportTicket } from "@/@package/shared/lib/support/open-ticket-modal";
import { cn } from "@/@package/shared/lib/utils";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Linking, ScrollView, TouchableOpacity, View } from "react-native";

export function ContactDetailScreen() {
  const { colors } = useThemeColor();
  const router = useRouter();
  const modal = useLeeModal();
  const { online } = useAppStoreActions();

  const handleStartChat = () => {
    openSupportTicket(modal);
  };

  const handleCall = () => {
    Linking.openURL(`tel:${CONTACT_OPTIONS.phoneSupport.phoneNumber}`);
  };

  const handleWhatsApp = () => {
    Linking.openURL(
      `whatsapp://send?phone=${CONTACT_OPTIONS.whatsapp.phoneNumber}`,
    );
  };

  const handleEmail = () => {
    Linking.openURL(`mailto:${CONTACT_OPTIONS.emailSupport.email}`);
  };

  return (
    <View className="flex-1 bg-background">
      {/* Top Header Bar */}
      <CustomHeader
        back
        title="Contact Options"
        contentRight={
          <View className="flex-row items-center gap-2">
            <Feather
              name={online.isOnline ? "wifi" : "wifi-off"}
              size={15}
              color={online.isOnline ? colors.foreground : colors.destructive}
            />
            <ThemeText
              className={cn(
                "text-primary font-bold text-sm",
                !online.isOnline && "text-destructive",
              )}>
              {online.isOnline ? "Online" : "Offline"}
            </ThemeText>
          </View>
        }
      />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 40 }}>
        {/* Back Button */}
        {/* <Button
          onPress={() => router.back()}
          label="BACK"
          size="md"
          variant="ghost"
          className="flex-row items-center mt-6"
          leftIcon={
            <Feather name="arrow-left" size={20} color={colors.primary} />
          }
        /> */}

        {/* Title Section */}
        <View className="mt-4 mb-8">
          <ThemeText className="text-2xl font-medium text-foreground">
            Talk to us
          </ThemeText>
          <ThemeText className="text-foreground-muted mt-1">
            We&apos;re here to help you stay on the road.
          </ThemeText>
        </View>

        {/* Live Chat Card */}
        {CONTACT_OPTIONS.liveChat.enabled && (
          <View className="bg-card rounded-4xl p-6 mb-4 border border-border">
            <View className="flex-row items-center mb-6">
              <View className="w-14 h-14 rounded-2xl bg-primary/10 items-center justify-center border border-border">
                <MaterialCommunityIcons
                  name="chat-processing-outline"
                  size={28}
                  color={colors.primary}
                />
              </View>
              <View className="ml-4">
                <ThemeText className="text-lg font-bold text-foreground">
                  Live Chat
                </ThemeText>
                <View className="flex-row items-center mt-0.5">
                  <View
                    className={cn(
                      "w-2 h-2 rounded-full mr-2",
                      CONTACT_OPTIONS.liveChat.isAvailable
                        ? "bg-primary"
                        : "bg-foreground-muted",
                    )}
                  />
                  <ThemeText
                    className={cn(
                      "text-sm font-medium",
                      CONTACT_OPTIONS.liveChat.isAvailable
                        ? "text-primary"
                        : "text-foreground-muted",
                    )}>
                    {CONTACT_OPTIONS.liveChat.statusText}
                  </ThemeText>
                </View>
              </View>
            </View>
            <Button
              disabled={!CONTACT_OPTIONS.liveChat.isAvailable}
              onPress={handleStartChat}
              label={"Start Chat"}
              size="lg"
              className="rounded-full"
              variant="theme"
              leftIcon={
                <MaterialCommunityIcons
                  name="chat-outline"
                  size={24}
                  color={
                    CONTACT_OPTIONS.liveChat.isAvailable
                      ? "white"
                      : colors.foregroundMuted
                  }
                />
              }
            />
          </View>
        )}

        {/* Phone Support Card */}
        {CONTACT_OPTIONS.phoneSupport.enabled && (
          <View className="bg-card rounded-4xl p-6 mb-4 border border-border">
            <View className="flex-row items-center mb-6">
              <View className="w-14 h-14 rounded-2xl bg-background-primary items-center justify-center border border-border">
                <Feather
                  name="phone"
                  size={24}
                  color={colors.foregroundMuted}
                />
              </View>
              <View className="ml-4">
                <ThemeText className="text-lg font-bold text-foreground">
                  Phone Support
                </ThemeText>
              </View>
            </View>

            <View className="bg-background-secondary rounded-2xl p-5 mb-6 items-center">
              <ThemeText className="text-xl font-bold text-foreground">
                {CONTACT_OPTIONS.phoneSupport.phoneNumber}
              </ThemeText>
              <ThemeText className="text-foreground-muted text-xs font-medium mt-1">
                {CONTACT_OPTIONS.phoneSupport.description}
              </ThemeText>
            </View>

            <Button
              onPress={handleCall}
              label="Call Now"
              size="lg"
              variant="outline"
              className="rounded-full mb-3 border-primary"
              leftIcon={
                <MaterialCommunityIcons
                  name="phone-outgoing-outline"
                  size={24}
                  color={colors.primary}
                />
              }
              textClassName="text-primary font-bold"
            />

            {CONTACT_OPTIONS.whatsapp.enabled && (
              <Button
                onPress={handleWhatsApp}
                label="WhatsApp"
                size="lg"
                variant="secondary"
                className="rounded-full"
                style={{ backgroundColor: "#25D3661A" }}
                leftIcon={
                  <MaterialCommunityIcons
                    name="whatsapp"
                    size={24}
                    color="#25D366"
                  />
                }
                textClassName="text-[#25D366] font-bold"
              />
            )}
          </View>
        )}

        {/* Email Support Card */}
        {CONTACT_OPTIONS.emailSupport.enabled && (
          <View className="bg-card rounded-4xl p-6 mb-4 border border-border">
            <View className="flex-row items-center mb-4">
              <View className="w-14 h-14 rounded-2xl items-center justify-center border border-border">
                <MaterialCommunityIcons
                  name="email-outline"
                  size={28}
                  color={colors.foreground}
                />
              </View>
              <View className="ml-4">
                <ThemeText className="text-lg font-bold text-foreground">
                  Email Support
                </ThemeText>
              </View>
            </View>

            <ThemeText className="text-base text-foreground-muted mb-6 leading-5">
              {CONTACT_OPTIONS.emailSupport.description}
            </ThemeText>

            <Button
              onPress={handleEmail}
              label="Compose Email"
              size="lg"
              variant="primary"
              className="rounded-full"
              leftIcon={
                <Feather
                  name="at-sign"
                  size={22}
                  color={colors.foregroundMuted}
                />
              }
              textClassName="text-foreground-muted font-bold"
            />
          </View>
        )}

        {/* Help Center Link Card */}
        {CONTACT_OPTIONS.helpCenter.enabled && (
          <TouchableOpacity
            onPress={() => router.push("/support/faq")}
            activeOpacity={0.7}
            className="bg-background-secondary rounded-3xl p-5 flex-row items-center justify-between mb-10">
            <View className="flex-row items-center flex-1">
              <View className="w-14 h-14 rounded-2xl bg-card items-center justify-center">
                <Feather
                  name="help-circle"
                  size={28}
                  color={colors.foreground}
                />
              </View>
              <View className="ml-4 flex-1">
                <ThemeText className="text-lg font-bold text-foreground">
                  Help Center
                </ThemeText>
                <ThemeText className="text-foreground-muted text-xs font-medium">
                  {CONTACT_OPTIONS.helpCenter.description}
                </ThemeText>
              </View>
            </View>
            <Feather
              name="chevron-right"
              size={24}
              color={colors.foregroundMuted}
            />
          </TouchableOpacity>
        )}

        {/* Footer */}
        <View className="items-center">
          <ThemeText className="text-center text-foreground-muted leading-5 mb-4">
            Your safety is our priority. In case of emergency, always contact
            local authorities first.
          </ThemeText>
          <View className="flex-row justify-center gap-x-6">
            <TouchableOpacity>
              <ThemeText className="text-primary font-bold text-xs">
                Privacy Policy
              </ThemeText>
            </TouchableOpacity>
            <TouchableOpacity>
              <ThemeText className="text-primary font-bold text-xs">
                Terms of Service
              </ThemeText>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
