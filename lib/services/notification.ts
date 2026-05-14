// services/notification/MainNotificationService.ts

import * as Application from "expo-application";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import {
  registerExpoPushToken,
  RegisterPushTokenAppId,
  RegisterPushTokenInput,
} from "../../lib/api/notification.query";
import { storageUtil } from "../../lib/storage-util";

/* ---------- Types ---------- */

export type NotificationCategory =
  | "order_update"
  | "delivery_update"
  | "marketing"
  | "earnings_update";

export type NotificationChannel =
  | "order"
  | "marketing"
  | "delivery"
  | "support"
  | "earnings";

export type NotificationCategoryConfig<
  T extends string = NotificationCategory,
> = Record<T, Notifications.NotificationAction[]>;

const defaultCategories: NotificationCategoryConfig = {
  delivery_update: [
    {
      buttonTitle: "View Delivery",
      identifier: "ACTION_VIEW_DELIVERY",
      options: { opensAppToForeground: true, isDestructive: false },
    },
    {
      buttonTitle: "Contact Support",
      identifier: "ACTION_CONTACT_DELIVERY_SUPPORT",
      options: { opensAppToForeground: true, isDestructive: false },
    },
  ],
  order_update: [
    {
      buttonTitle: "View Order",
      identifier: "ACTION_VIEW_ORDER",
      options: { opensAppToForeground: true, isDestructive: false },
    },
    {
      buttonTitle: "Contact Support",
      identifier: "ACTION_CONTACT_ORDER_SUPPORT",
      options: { opensAppToForeground: true, isDestructive: false },
    },
  ],
  marketing: [
    {
      buttonTitle: "View Details",
      identifier: "ACTION_VIEW_OFFER",
      options: { opensAppToForeground: true, isDestructive: false },
    },
    {
      buttonTitle: "Dismiss",
      identifier: "ACTION_DISMISS",
      options: { opensAppToForeground: false, isDestructive: false },
    },
  ],
  earnings_update: [
    {
      buttonTitle: "View Earnings",
      identifier: "ACTION_VIEW_EARNINGS",
      options: { opensAppToForeground: true, isDestructive: false },
    },
  ],
};

export type NotificationChannelConfig<T extends string = NotificationChannel> =
  Record<T, Notifications.NotificationChannelInput>;

/* Default Notification Channels Config */
export const defaultChannels: NotificationChannelConfig = {
  support: {
    name: "Support",
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    // sound: NOTIFICATION_CHANNELS_KEYS.ORDERS,
    description: "Notifications for suport",
  },
  order: {
    name: "Orders Notifications",
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    // sound: NOTIFICATION_CHANNELS_KEYS.ORDERS,
    description: "Notifications for new orders",
  },
  marketing: {
    name: "Marketing Notifications",
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 250, 250, 250],
    // sound: NOTIFICATION_CHANNELS_KEYS.MARKETING,
    description: "Notifications for new marketing",
  },
  delivery: {
    name: "Delivery Notifications",
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    // sound: NOTIFICATION_CHANNELS_KEYS.DELIVERY,
    description: "Notifications for new delivery",
  },
  earnings: {
    name: "Earnings Notifications",
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    // sound: NOTIFICATION_CHANNELS_KEYS.EARNINGS,
    description: "Notifications for earnings updates",
  },
};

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
    notifyLog("Initializeing Notification");
    if (this.initialized) return notifyLog("App Already initialized");
    if (!this.appId) {
      notifyLog("⚠️⚠️⚠️⚠️⚠️⚠️Please provide platform app id");
      throw new Error("Please provide platform app id");
    }

    try {
      await this.setupAndroidChannels();
      await this.setupCategories();

      // Run push registration in the background.
      // This prevents the app from hanging if the Expo push server is unreachable
      // (e.g., when testing on a local network without internet access).
      this.registerForPushNotifications().catch((e) =>
        notifyLog("Background push registration failed:", e),
      );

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

  protected abstract getCategories(): NotificationCategoryConfig<string>;

  private _getCategories(): NotificationCategoryConfig {
    return { ...(this.getCategories() || {}), ...defaultCategories };
  }

  /**
   * Optional. Override to provide additional custom notification channels.
   */
  // protected getChannels(): NotificationChannelConfig {
  //   return defaultChannels;
  // }
  protected abstract getChannels(): NotificationChannelConfig<string>;

  private _getChannels(): NotificationChannelConfig {
    return { ...(this.getChannels() || {}), ...defaultChannels };
  }

  /**
   * Optional. Override to provide custom motivation messages for greetings.
   */
  protected getMotivationMessages(): string[] {
    return [];
  }

  protected abstract onNotificationResponse(
    response: Notifications.NotificationResponse,
  ): void;

  // Setup notification channels for Android only
  protected async setupAndroidChannels() {
    if (Platform.OS !== "android") return;
    for (const [channelId, channel] of Object.entries(this._getChannels())) {
      // notifyLog({ channelId, channel })
      await Notifications.setNotificationChannelAsync(channelId, {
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
    for (const [identifier, actions] of Object.entries(this._getCategories())) {
      // notifyLog({ identifier, actions })
      await Notifications.setNotificationCategoryAsync(identifier, actions);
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
            greeting,
            userName,
            motivation: randomMotivation,
            timestamp: Date.now(),
          },
          sound: "default",
        },
        { seconds: 2 },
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
        "Push token failed: projectId not found. In dev/production builds ensure app.json has extra.eas.projectId (or run with EAS so it is set).",
      );
      return;
    }

    try {
      // 1. Check if token already registered in storage
      const PUSH_TOKEN_STORAGE_KEY = "expo_push_token";
      const savedToken = await storageUtil.get<string>(PUSH_TOKEN_STORAGE_KEY);

      if (savedToken) {
        this.expoPushToken = savedToken;
        notifyLog(
          "Push token found in storage, skipping Expo and backend calls: ",
          savedToken,
        );
        return savedToken;
      }

      const tokenResponse = await Notifications.getExpoPushTokenAsync({
        projectId,
      });
      const token = tokenResponse.data;

      // Application version (from app.json)
      const appVersion =
        Application.nativeApplicationVersion || Constants.expoConfig?.version;

      // Device ID (Platform-specific)
      let deviceId = null;
      if (Platform.OS === "android") {
        deviceId = Application.getAndroidId(); // Android ID
      } else if (Platform.OS === "ios") {
        deviceId = await Application.getIosIdForVendorAsync(); // IDFV
      }
      // 2. Collect Device Metadata
      const deviceData: RegisterPushTokenInput = {
        deviceName: Device.deviceName, // e.g., "John's iPhone"
        deviceId: deviceId, // Unique ID
        osVersion: Device.osVersion, // e.g., "15.4"
        appVersion: appVersion, // e.g., "1.0.0"
        manufacturer: Device.manufacturer, // e.g., "Apple"
        model: Device.modelName,
        token,
        platform: "mobile",
        appId: this.appId!, // e.g., "iPhone 13"
      };

      // 3. Register with backend
      await registerExpoPushToken(deviceData);

      // 4. Save to storage only ON SUCCESS
      await storageUtil.set(PUSH_TOKEN_STORAGE_KEY, token);

      this.expoPushToken = token;
      notifyLog("Expo push token registered and saved to storage:", token);
      return token;
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      notifyLog("Expo push token failed:", message);
      notifyLog(
        "[Notifications] Dev/production builds need FCM (Android) and APNs (iOS) credentials. Run `eas credentials` or add FCM key + google-services.json for Android. See https://docs.expo.dev/push-notifications/push-notifications-setup",
      );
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
      (n) => notifyLog("Notification received", n),
    );

    // Listener for when user taps on notification
    this.responseListener =
      Notifications.addNotificationResponseReceivedListener((r) =>
        this.onNotificationResponse(r),
      );
  }

  /* ---------- helpers ---------- */

  async schedule(
    content: Notifications.NotificationContentInput,
    config?: Partial<Notifications.NotificationTriggerInput>,
  ) {
    return Notifications.scheduleNotificationAsync({
      content,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 1,
        repeats: false,
        ...config,
      } as any,
    });
  }

  getExpoPushToken() {
    return this.expoPushToken;
  }
}

const notifyLog = (...data: unknown[]) => {
  // log("🔔 NOTIFY: ", ...data);
};
