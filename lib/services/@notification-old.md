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

// Define notification action categories
const setupNotificationCategories = async () => {
  try {
    // Delivery Request Actions
    await Notifications.setNotificationCategoryAsync("delivery_request", [
      {
        buttonTitle: "Accept",
        identifier: "ACTION_ACCEPT",
        options: {
          opensAppToForeground: true,
          isDestructive: false,
        },
      },
      {
        buttonTitle: "Reject",
        identifier: "ACTION_REJECT",
        options: {
          opensAppToForeground: false,
          isDestructive: true,
        },
      },
      {
        buttonTitle: "View Details",
        identifier: "ACTION_VIEW",
        options: {
          opensAppToForeground: true,
          isDestructive: false,
        },
      },
    ]);

    // General Notification Actions
    await Notifications.setNotificationCategoryAsync("general_notification", [
      {
        buttonTitle: "View",
        identifier: "ACTION_VIEW",
        options: {
          opensAppToForeground: true,
          isDestructive: false,
        },
      },
      {
        buttonTitle: "Dismiss",
        identifier: "ACTION_DISMISS",
        options: {
          opensAppToForeground: false,
          isDestructive: false,
        },
      },
    ]);

    // Logout Actions
    await Notifications.setNotificationCategoryAsync("logout", [
      {
        buttonTitle: "Login",
        identifier: "ACTION_LOGIN",
        options: {
          opensAppToForeground: true,
          isDestructive: false,
        },
      },
    ]);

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
  private motivationMessages = [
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
      // Set up notification categories first
      await setupNotificationCategories();

      // Register for push notifications
      await this.registerForPushNotificationsAsync();

      // Set up notification listeners
      this.setupNotificationListeners();

      notifyLog("NotificationService initialized successfully");
    } catch (error) {
      console.error("Failed to initialize NotificationService:", error);
    }
  }

  private async registerForPushNotificationsAsync() {
    if (this.expoPushToken && this.isInitialized) return this.expoPushToken;

    let token;

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#FF231F7C",
        sound: "default",
      });

      // Create driver notifications channel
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
        // token = (await Notifications.getExpoPushTokenAsync()).data;
        notifyLog(" 🍟 Expo push token:", token);
      } catch (e) {
        console.error("Error getting expo push token:", token, "Error: ", e);
        return;
      }
    } else {
      notifyLog("Must use physical device for Push Notifications");
    }

    // Save token to server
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
    // Listener for notifications received while app is foregrounded
    this.notificationListener = Notifications.addNotificationReceivedListener(
      (notification) => {
        notifyLog("🎨 Notification received:");
        notifyLog(notification);
      }
    );

    // Listener for when user taps on notification
    this.responseListener =
      Notifications.addNotificationResponseReceivedListener((response) => {
        // notifyLog("Notification response:", response);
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

    // Handle action button taps
    if (actionIdentifier) {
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

  private handleDeliveryActionTap(actionIdentifier: string, data: any) {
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
    // Navigate to delivery request screen
    // This will be handled by the navigation service
    router.push(`/requests/${data.id}`);
    notifyLog("Handling delivery request response:", data);
  }

  private handleLogoutReminderResponse() {
    // Navigate to login screen
    router.push("/(auth)/login");
    notifyLog("Handling logout reminder response");
  }

  // Action button handlers
  private async handleAcceptDeliveryRequest(data: any) {
    notifyLog("Accepting delivery request:", data);

    try {
      const deliveryId = data.deliveryId || data.id;

      if (!deliveryId) {
        notifyLog("No delivery ID found in notification data");
        return;
      }

      // Call API to accept delivery request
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
      const deliveryId = data.deliveryId || data.id;

      if (!deliveryId) {
        notifyLog("No delivery ID found in notification data");
        return;
      }

      // Call API to reject delivery request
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

      // Only send greeting once per day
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
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 2, // Send after 2 seconds
        },
      });

      // Save the date to prevent multiple greetings per day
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
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 1,
        },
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
            categoryId: "delivery_request", // This links to the action category
            deliveryRequest,
            id: deliveryRequest.id,
          },
          sound: "default",
          priority: Notifications.AndroidNotificationPriority.HIGH,
          categoryIdentifier: "delivery_request", // iOS specific
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 3,
        },
      });

      notifyLog("Delivery request notification sent");
    } catch (error) {
      console.error("Failed to send delivery request notification:", error);
    }
  }

  // Simulate random delivery requests
  async startDeliveryRequestSimulation() {
    // const deliveryRequests: DeliveryRequest[] = [
    //   {
    //     id: "1",
    //     customerName: "Sarah Johnson",
    //     pickupAddress: "123 Restaurant Ave, Downtown",
    //     deliveryAddress: "456 Oak Street, Residential Area",
    //     distance: "2.3 miles",
    //     estimatedEarnings: "1250 xaf",
    //     estimatedTime: "25 mins",
    //     orderItems: ["Burger Combo", "Fries", "Soda"],
    //   },
    //   {
    //     id: "2",
    //     customerName: "Mike Chen",
    //     pickupAddress: "789 Pizza Place, Mall District",
    //     deliveryAddress: "321 Pine Road, Suburbs",
    //     distance: "4.1 miles",
    //     estimatedEarnings: "1875 xaf",
    //     estimatedTime: "35 mins",
    //     orderItems: ["Large Pizza", "Garlic Bread", "Wings"],
    //   },
    //   {
    //     id: "3",
    //     customerName: "Emily Davis",
    //     pickupAddress: "555 Coffee Shop, Business District",
    //     deliveryAddress: "888 Elm Street, University Area",
    //     distance: "1.8 miles",
    //     estimatedEarnings: "825 xaf",
    //     estimatedTime: "18 mins",
    //     orderItems: ["Latte", "Sandwich", "Pastry"],
    //   },
    // ];
    // // Send a random delivery request every 30-60 seconds
    // const sendRandomRequest = () => {
    //   const randomRequest =
    //     deliveryRequests[Math.floor(Math.random() * deliveryRequests.length)];
    //   this.sendDeliveryRequestNotification({
    //     ...randomRequest,
    //     id: `${randomRequest.id}_${Date.now()}`, // Make ID unique
    //   });
    // };
    // // Initial request after 10 seconds
    // setTimeout(sendRandomRequest, 10000);
    // // Then send requests at random intervals
    // setInterval(() => {
    //   const randomDelay = Math.random() * 30000 + 30000; // 30-60 seconds
    //   setTimeout(sendRandomRequest, randomDelay);
    // }, 60000);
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
      this.notificationListener.remove(this.notificationListener);
    }
    if (this.responseListener) {
      this.responseListener.remove(this.responseListener);
    }
  }

  // Send In App Notification

  // 2. Send logout notification
  async sendInAppNotification(
    notification: ANotification,
    type: IN_APP_NOTIFICATION_TYPE = "notification"
  ) {
    try {
      // Determine category based on notification type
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
          categoryIdentifier: categoryId, // iOS specific
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 1,
        },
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

const notifyLog = (...data: unknown[]) => log("🎁 NOTIFY: ", ...data);
