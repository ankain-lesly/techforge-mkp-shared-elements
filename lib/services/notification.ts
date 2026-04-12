// services/notification/MainNotificationService.ts

import * as Application from 'expo-application';
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { registerExpoPushToken, RegisterPushTokenAppId, RegisterPushTokenInput } from "../../lib/api/notification.query";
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

const NOTIFICATION_DEFAULT_SOUND = "notification_sound_default.wav";
const NOTIFICATION_CHANNELS_KEYS = {
  DEFAULT: "default",
  DRIVE: "drive",
};

/* Default Notification Channels Config */
export const defaultChannels: NotificationChannelConfig[] = [
  {
    id: NOTIFICATION_CHANNELS_KEYS.DEFAULT,
    name: "Default",
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: "#FF231F7C",
    sound: NOTIFICATION_DEFAULT_SOUND,
  },
  {
    id: NOTIFICATION_CHANNELS_KEYS.DRIVE,
    name: "Drive Notifications",
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    sound: NOTIFICATION_CHANNELS_KEYS.DRIVE,
    description: "Notifications for new drive notifications",
  },
];

/* Utils */
function resolveDefaultProjectId(): string | undefined {
  return (
    Constants?.expoConfig?.extra?.eas?.projectId ??
    Constants?.easConfig?.projectId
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
  appId?: RegisterPushTokenAppId;

  private notificationListener?: Notifications.EventSubscription;
  private responseListener?: Notifications.EventSubscription;

  /* ---------- lifecycle ---------- */

  async initialize() {
    notifyLog("Initializeing Notification")
    if (this.initialized) return;
    if (!this.appId) {
      console.error("Please provide platform app id")
      throw new Error("Please provide platform app id")
    }

    try {
      await this.setupAndroidChannels();
      await this.setupCategories();
      await this.registerForPushNotifications();
      this.setupListeners();
      await this.handleColdStartNotification();

      this.initialized = true;
      notifyLog("Notification service initialized");
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      notifyLog("Error initializing notifications", msg);
    }
  }

  cleanup() {
    this.notificationListener?.remove();
    this.responseListener?.remove();
    this.initialized = false;
    this.expoPushToken = null;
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
  }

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
        messages[Math.floor(Math.random() * messages.length)];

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
        { seconds: 2 }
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

    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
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
    if (!projectId) {
      notifyLog(
        "Push token failed: projectId not found. In dev/production builds ensure app.json has extra.eas.projectId (or run with EAS so it is set)."
      );
      return;
    }

    try {
      const token = (await Notifications.getExpoPushTokenAsync({ projectId }))
        .data;

      // Application version (from app.json)
      const appVersion = Application.nativeApplicationVersion || Constants.expoConfig?.version;

      // Device ID (Platform-specific)
      let deviceId = null;
      if (Platform.OS === 'android') {
        deviceId = Application.getAndroidId(); // Android ID
      } else if (Platform.OS === 'ios') {
        deviceId = await Application.getIosIdForVendorAsync(); // IDFV
      }
      // 2. Collect Device Metadata
      const deviceData: RegisterPushTokenInput = {
        deviceName: Device.deviceName,                 // e.g., "John's iPhone"
        deviceId: deviceId,                           // Unique ID
        osVersion: Device.osVersion,                 // e.g., "15.4"
        appVersion: appVersion,                       // e.g., "1.0.0"
        manufacturer: Device.manufacturer,           // e.g., "Apple"
        model: Device.modelName,
        token,
        platform: "mobile",
        appId: this.appId!,               // e.g., "iPhone 13"
      };

      await registerExpoPushToken(deviceData);

      this.expoPushToken = token;
      notifyLog("Expo push token registered:", token);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      notifyLog("Expo push token failed:", message);
      if (__DEV__) {
        console.warn(
          "[Notifications] Dev/production builds need FCM (Android) and APNs (iOS) credentials. Run `eas credentials` or add FCM key + google-services.json for Android. See https://docs.expo.dev/push-notifications/push-notifications-setup"
        );
      }
    }
  }

  /**
   * Handle notification that opened the app (cold start).
   * Must be called after setupListeners so onNotificationResponse is available.
   */
  private async handleColdStartNotification() {
    try {
      const response = await Notifications.getLastNotificationResponse();
      if (response?.notification) {
        this.onNotificationResponse(response);
      }
    } catch {
      // Ignore; cold start handling is best-effort
    }
  }

  /* ---------- listeners ---------- */

  private setupListeners() {
    // Listener for notifications received while app is foregrounded
    this.notificationListener = Notifications.addNotificationReceivedListener(
      (n) => notifyLog("Notification received", n)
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
    config?: Partial<Notifications.NotificationTriggerInput>
  ) {
    return Notifications.scheduleNotificationAsync({
      content,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 1,
        channelId: config?.channelId ?? NOTIFICATION_CHANNELS_KEYS.DEFAULT,
        ...config,
      },
    });
  }

  getExpoPushToken() {
    return this.expoPushToken;
  }
}

const notifyLog = (...data: unknown[]) => log("🔔 NOTIFY: ", ...data);
