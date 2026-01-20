// services/notification/MainNotificationService.ts

import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { registerExpoPushToken } from "../../lib/api/notification.query";
import { storageUtil } from "../../lib/storage-util";
import { log } from "../../lib/utils";

/* ---------- Types ---------- */

export type NotificationCategoryConfig = {
  id: string;
  actions: Notifications.NotificationAction[];
};

export type NotificationChannelConfig = {
  id: string;
  name: string;
  importance: Notifications.AndroidImportance;
  vibrationPattern?: number[];
  lightColor?: string;
  sound?: string;
  description?: string;
};

/* Default Notification Channels Config */
export const defaultChannels: NotificationChannelConfig[] = [
  {
    id: "default",
    name: "Default",
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: "#FF231F7C",
    sound: "default",
  },
  {
    id: "drive",
    name: "Drive Notifications",
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    sound: "drive",
    description: "Notifications for new drive notifications",
  },
]

/* Utils */
function resolveDefaultProjectId(): string | undefined {
  return (
    Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId
  );
}

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowList: true,
    shouldShowBanner: true,
    // shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export abstract class NotificationServiceCore {
  protected expoPushToken: string | null = null;
  protected initialized = false;

  private notificationListener?: Notifications.Subscription;
  private responseListener?: Notifications.Subscription;

  /* ---------- lifecycle ---------- */

  async initialize() {
    if (this.initialized) return;
    try {
      await this.setupAndroidChannels();
      await this.setupCategories();
      await this.registerForPushNotifications();
      this.setupListeners();

      this.initialized = true;
      notifyLog("Notification service initialized");

    } catch (error: any) {
      notifyLog("Error initialized", error?.message);
    }
  }

  cleanup() {
    this.notificationListener?.remove();
    this.responseListener?.remove();
  }

  /* ---------- configuration hooks ---------- */

  protected abstract getCategories(): NotificationCategoryConfig[];
  /**
   * Optional. Override to provide additional custom notification channels.
   */
  protected getChannels(): NotificationChannelConfig[] {
    return defaultChannels;
  }

  /**
   * Optional. Override to provide custom motivation messages for greetings.
   */
  protected getMotivationMessages(): string[] {
    return [];
  };

  protected abstract onNotificationResponse(
    response: Notifications.NotificationResponse
  ): void;

  // Setup notification channels for Android only
  protected async setupAndroidChannels() {
    if (Platform.OS !== "android") return;
    for (const channel of this.getChannels()) {
      await Notifications.setNotificationChannelAsync(channel.id, {
        name: channel.name,
        importance: channel.importance,
        vibrationPattern: channel.vibrationPattern,
        lightColor: channel.lightColor,
        sound: channel.sound,
        description: channel.description,
      });
    }
  }

  protected async setupCategories() {
    for (const category of this.getCategories()) {
      await Notifications.setNotificationCategoryAsync(
        category.id,
        category.actions
      );
    }
  }

  // 1. Send greeting notification on app open
  async sendGreetingNotification(userName: string) {
    try {
      const GREETINGS_ST_KEY = "lastGreetingDate";
      const today = new Date().toDateString();
      const lastGreetingDate = await storageUtil.get(GREETINGS_ST_KEY);

      // Only send greeting once per day
      if (lastGreetingDate === today) {
        return;
      }

      let messages = this.getMotivationMessages();

      const randomMotivation =
        messages[
        Math.floor(Math.random() * messages.length)
        ];

      const hour = new Date().getHours();
      let greeting = "Hello";

      if (hour < 12) {
        greeting = "Good Morning";
      } else if (hour < 17) {
        greeting = "Good Afternoon";
      } else {
        greeting = "Good Evening";
      }

      await this.schedule(
        {
          title: `${greeting}, ${userName}! 👋`,
          body: randomMotivation,
          data: {
            type: "greeting",
            userName,
            motivation: randomMotivation,
          },
          sound: "default",
        },
        2
      );

      // Save the date to prevent multiple greetings per day
      await storageUtil.set("lastGreetingDate", today);

      notifyLog("Greeting notification scheduled");
    } catch (error) {
      console.error("Failed to send greeting notification:", error);
    }
  }
  /* ---------- push registration ---------- */

  private async registerForPushNotifications() {
    if (this.expoPushToken && this.initialized) return this.expoPushToken;

    if (!Device.isDevice) {
      notifyLog("Physical device required for push notifications");
      return;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      notifyLog("Push permission denied");
      return;
    }

    const projectId = resolveDefaultProjectId();

    const token = (
      await Notifications.getExpoPushTokenAsync({ projectId })
    ).data;

    await registerExpoPushToken({ token, platform: "mobile" });

    this.expoPushToken = token;
    notifyLog("Expo push token registered:", token);
  }

  /* ---------- listeners ---------- */

  private setupListeners() {
    // Listener for notifications received while app is foregrounded
    this.notificationListener =
      Notifications.addNotificationReceivedListener((n) =>
        notifyLog("Notification received", n)
      );

    // Listener for when user taps on notification
    this.responseListener =
      Notifications.addNotificationResponseReceivedListener((r) =>
        this.onNotificationResponse(r)
      );
  }

  /* ---------- helpers ---------- */

  async schedule(
    content: Notifications.NotificationContentInput,
    seconds = 1
  ) {
    return Notifications.scheduleNotificationAsync({
      content,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds,
      },
    });
  }

  getExpoPushToken() {
    return this.expoPushToken;
  }
}

const notifyLog = (...data: unknown[]) => log("🔔🔔🔔 NOTIFY: ", ...data);
