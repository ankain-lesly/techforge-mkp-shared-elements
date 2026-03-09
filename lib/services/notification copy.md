import { registerExpoPushToken } from "@/lib/api/notification.query";
import { log } from "@/lib/utils";
import { IN_APP_NOTIFICATION_TYPE } from "@/types";
import { ANotification } from "@/types/schema.types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { Platform } from "react-native";
import {
  acceptDeliveryRequestFunc,
  rejectDeliveryRequestFunc,
} from "../api/delivery.query";

// Utility logging
const notifyLog = (...data: unknown[]) => log("🎁 NOTIFY: ", ...data);

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    // shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export type NotificationCategoryConfig = {
  id: string;
  actions: Notifications.NotificationAction[];
};

const defaultDriverCategories: NotificationCategoryConfig[] = [
  {
    id: "delivery_request",
    actions: [
      {
        buttonTitle: "Accept",
        identifier: "ACTION_ACCEPT",
        options: { opensAppToForeground: true, isDestructive: false },
      },
      {
        buttonTitle: "Reject",
        identifier: "ACTION_REJECT",
        options: { opensAppToForeground: false, isDestructive: true },
      },
      {
        buttonTitle: "View Details",
        identifier: "ACTION_VIEW",
        options: { opensAppToForeground: true, isDestructive: false },
      },
    ],
  },
  {
    id: "general_notification",
    actions: [
      {
        buttonTitle: "View",
        identifier: "ACTION_VIEW",
        options: { opensAppToForeground: true, isDestructive: false },
      },
      {
        buttonTitle: "Dismiss",
        identifier: "ACTION_DISMISS",
        options: { opensAppToForeground: false, isDestructive: false },
      },
    ],
  },
  {
    id: "logout",
    actions: [
      {
        buttonTitle: "Login",
        identifier: "ACTION_LOGIN",
        options: { opensAppToForeground: true, isDestructive: false },
      },
    ],
  },
];

// Define notification action categories
const setupNotificationCategories = async () => {
  try {
    for (const category of defaultDriverCategories) {
      await Notifications.setNotificationCategoryAsync(
        category.id,
        category.actions
      );
    }
    notifyLog("Notification categories set up successfully");
  } catch (error) {
    console.error("Failed to set up notification categories:", error);
  }
};

export interface DeliveryRequest {
  id: string;
  customerName: string;
  pickupAddress: string;
  deliveryAddress: string;
  distance: string;
  estimatedEarnings: string;
  estimatedTime: string;
  orderItems: string[];
}

class NotificationServiceSetup {
  private isInitialized: boolean = false;
  private expoPushToken: string | null = null;
  private notificationListener: any = null;
  private responseListener: any = null;

  // Motivation messages for daily greetings
  private motivationMessages: string[] = [
    "Every mile you drive brings you closer to your goals! 🚗💪",
    "Today is a great day to earn and serve your community! 🌟",
    "Your dedication makes a difference in people's lives! 🙌",
    "Drive safe, earn well, and make today count! 💰",
    "You're not just delivering packages, you're delivering happiness! 📦😊",
    "Success is just around the corner - keep driving! 🏆",
    "Your hard work today builds a better tomorrow! 🌅",
    "Every delivery is an opportunity to excel! ⭐",
    "Stay focused, stay motivated, stay awesome! 🔥",
    "The road to success is paved with your determination! 🛣️",
  ];

  async initialize() {
    try {
      await setupNotificationCategories();
      await this.registerForPushNotificationsAsync();
      this.setupNotificationListeners();
      notifyLog("NotificationService initialized successfully");
    } catch (error) {
      console.error("Failed to initialize NotificationService:", error);
    }
  }

  private async registerForPushNotificationsAsync() {
    if (this.expoPushToken && this.isInitialized) return this.expoPushToken;

    let token: string | undefined;

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#FF231F7C",
        sound: "default",
      });

      await Notifications.setNotificationChannelAsync("drive", {
        name: "Drive Notifications",
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        sound: "drive",
        description: "Notifications for new drive notifications",
      });
    }

    if (Device.isDevice) {
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== "granted") {
        notifyLog("Failed to get push token for push notification!");
        return;
      }
      try {
        const projectId =
          Constants?.expoConfig?.extra?.eas?.projectId ??
          Constants?.easConfig?.projectId;
        if (!projectId) {
          throw new Error("Project ID not found");
        }
        token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
        notifyLog(" 🍟 Expo push token:", token);
      } catch (e) {
        console.error("Error getting expo push token:", token, "Error: ", e);
        return;
      }
    } else {
      notifyLog("Must use physical device for Push Notifications");
    }

    try {
      await registerExpoPushToken({ token, platform: "mobile" });
      this.isInitialized = true;
    } catch (error) {
      console.error("Failed to register push token:", error);
      this.isInitialized = false;
    }

    this.expoPushToken = token!;
    return token;
  }

  private setupNotificationListeners() {
    this.notificationListener = Notifications.addNotificationReceivedListener(
      (notification) => {
        notifyLog("🎨 Notification received:", notification);
      }
    );

    this.responseListener =
      Notifications.addNotificationResponseReceivedListener((response) => {
        this.handleNotificationResponse(response);
      });
  }

  private handleNotificationResponse(
    response: Notifications.NotificationResponse
  ) {
    const { actionIdentifier, notification } = response;
    const data = notification.request.content.data;

    notifyLog("Notification response received:", {
      actionIdentifier,
      notificationType: data?.type,
      data,
    });

    // Handle action button taps (ignore "expo.default")
    if (actionIdentifier && actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) {
      this.handleActionButtonTap(actionIdentifier, data);
      return;
    }

    // Handle notification body taps (no action button)
    switch (data?.type) {
      case "delivery_request":
        this.handleDeliveryRequestResponse(data);
        break;
      case "logout":
        this.handleLogoutReminderResponse();
        break;
      case "greeting":
        router.push(`/dashboard`);
        break;
      case "notification":
        router.push(`/messages?tab=notification`);
        break;
      default:
        notifyLog("Unknown notification type:", data?.type);
        router.push(`/dashboard`);
    }
  }

  private handleActionButtonTap(actionIdentifier: string, data: any) {
    switch (actionIdentifier) {
      case "ACTION_ACCEPT":
        this.handleAcceptDeliveryRequest(data);
        break;
      case "ACTION_REJECT":
        this.handleRejectDeliveryRequest(data);
        break;
      case "ACTION_VIEW":
        this.handleViewDetails(data);
        break;
      case "ACTION_DISMISS":
        this.handleDismissNotification(data);
        break;
      case "ACTION_LOGIN":
        this.handleLoginAction(data);
        break;
      default:
        notifyLog("Unknown action identifier:", actionIdentifier);
    }
  }

  private handleDeliveryRequestResponse(data: any) {
    if (data?.id) {
      router.push(`/requests/${data.id}`);
      notifyLog("Handling delivery request response:", data);
    }
  }

  private handleLogoutReminderResponse() {
    router.push("/(auth)/login");
    notifyLog("Handling logout reminder response");
  }

  // Action button handlers
  private async handleAcceptDeliveryRequest(data: any) {
    notifyLog("Accepting delivery request:", data);
    try {
      const deliveryId = data?.deliveryId || data?.id;
      if (!deliveryId) {
        notifyLog("No delivery ID found in notification data");
        return;
      }
      await acceptDeliveryRequestFunc({ requestId: deliveryId });
      notifyLog("Delivery request accepted successfully");
      router.push(`/delivery/${deliveryId}/pickup`);
    } catch (error) {
      notifyLog("Error accepting delivery request:", error);
      router.push("/requests");
    }
  }

  private async handleRejectDeliveryRequest(data: any) {
    notifyLog("Rejecting delivery request:", data);
    try {
      const deliveryId = data?.deliveryId || data?.id;
      if (!deliveryId) {
        notifyLog("No delivery ID found in notification data");
        return;
      }
      await rejectDeliveryRequestFunc({ requestId: deliveryId });
      notifyLog("Delivery request rejected successfully");
      router.push("/requests");
    } catch (error) {
      notifyLog("Error rejecting delivery request:", error);
      router.push("/requests");
    }
  }

  private handleViewDetails(data: any) {
    notifyLog("Viewing details for:", data);
    if (data?.type === "delivery_request") {
      router.push(`/requests/${data.deliveryId || data.id}`);
    } else {
      router.push(`/messages?tab=notification`);
    }
  }

  private handleDismissNotification(data: any) {
    notifyLog("Dismissing notification:", data);
  }

  private handleLoginAction(data: any) {
    notifyLog("Login action triggered:", data);
    router.push("/(auth)/login");
  }

  // 1. Send greeting notification on app open
  async sendGreetingNotification(userName: string) {
    try {
      const today = new Date().toDateString();
      const lastGreetingDate = await AsyncStorage.getItem("lastGreetingDate");
      if (lastGreetingDate === today) {
        return;
      }

      const randomMotivation =
        this.motivationMessages[
          Math.floor(Math.random() * this.motivationMessages.length)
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

      await Notifications.scheduleNotificationAsync({
        content: {
          title: `${greeting}, ${userName}! 👋`,
          body: randomMotivation,
          data: {
            type: "greeting",
            userName,
            motivation: randomMotivation,
          },
          sound: "default",
        },
        trigger: { seconds: 2 },
      });

      await AsyncStorage.setItem("lastGreetingDate", today);

      notifyLog("Greeting notification scheduled");
    } catch (error) {
      console.error("Failed to send greeting notification:", error);
    }
  }

  // 2. Send logout notification
  async sendLogoutNotification() {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "You've been logged out 🔐",
          body: "Delivery requests are now disabled. Tap to login again and start earning!",
          data: {
            type: "logout",
            action: "login",
          },
          sound: "default",
        },
        trigger: { seconds: 1 },
      });

      notifyLog("Logout notification sent");
    } catch (error) {
      console.error("Failed to send logout notification:", error);
    }
  }

  // 3. Send delivery request notification
  async sendDeliveryRequestNotification(deliveryRequest: DeliveryRequest) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "New Delivery Request!",
          body: `${deliveryRequest.distance} • ${deliveryRequest.estimatedEarnings} • ${deliveryRequest.estimatedTime}`,
          data: {
            type: "delivery_request",
            categoryId: "delivery_request",
            deliveryRequest,
            id: deliveryRequest.id,
          },
          sound: "default",
          priority: Notifications.AndroidNotificationPriority.HIGH,
          categoryIdentifier: "delivery_request",
        },
        trigger: { seconds: 3 },
      });

      notifyLog("Delivery request notification sent");
    } catch (error) {
      console.error("Failed to send delivery request notification:", error);
    }
  }

  // Simulate random delivery requests (commented out)
  async startDeliveryRequestSimulation() {
    // This method is intentionally left empty / mocked as in original
  }

  // Cancel all notifications
  async cancelAllNotifications() {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      notifyLog("All notifications cancelled");
    } catch (error) {
      console.error("Failed to cancel notifications:", error);
    }
  }

  // Clean up listeners
  cleanup() {
    if (this.notificationListener) {
      this.notificationListener.remove();
      this.notificationListener = null;
    }
    if (this.responseListener) {
      this.responseListener.remove();
      this.responseListener = null;
    }
  }

  // Send In App Notification
  async sendInAppNotification(
    notification: ANotification,
    type: IN_APP_NOTIFICATION_TYPE = "notification"
  ) {
    try {
      let categoryId = "general_notification";
      if (type === "delivery_request") {
        categoryId = "delivery_request";
      } else if (type === "logout") {
        categoryId = "logout";
      }

      await Notifications.scheduleNotificationAsync({
        content: {
          title: notification.title,
          body: notification.message,
          data: {
            type: type,
            categoryId: categoryId,
            action: type,
            data: notification,
          },
          sound: "default",
          categoryIdentifier: categoryId,
        },
        trigger: { seconds: 1 },
      });

      notifyLog(`${type} notification sent`);
    } catch (error) {
      console.error(`Failed to send ${type} notification:`, error);
    }
  }

  getExpoPushToken() {
    return this.expoPushToken;
  }
}

const NotificationService = new NotificationServiceSetup();
export default NotificationService;
