const API_URL = "http://4.224.186.213/evaluation-service/notifications";

const priorityValue = {
  Placement: 3,
  Result: 2,
  Event: 1
};

function getLimit() {
  const inputLimit = Number(process.argv[2]);

  if (!inputLimit || inputLimit <= 0) {
    return 10;
  }

  return inputLimit;
}

function getToken() {
  return process.argv[3] || "";
}

function getId(notification) {
  return notification.ID || notification.id || notification.notificationId;
}

function getType(notification) {
  return (
    notification.Type ||
    notification.type ||
    notification.notificationType ||
    notification.notification_type
  );
}

function getMessage(notification) {
  return notification.Message || notification.message || notification.title || "";
}

function getTime(notification) {
  return (
    notification.Timestamp ||
    notification.createdAt ||
    notification.created_at ||
    notification.time
  );
}

function isUnread(notification) {
  if (notification.isRead !== undefined) {
    return notification.isRead === false;
  }

  if (notification.is_read !== undefined) {
    return notification.is_read === false;
  }

  // The given API response does not clearly provide read status.
  // So, by default, I am treating fetched notifications as unread.
  return true;
}

function compareNotifications(a, b) {
  const typeA = getType(a);
  const typeB = getType(b);

  const priorityA = priorityValue[typeA] || 0;
  const priorityB = priorityValue[typeB] || 0;

  if (priorityA !== priorityB) {
    return priorityB - priorityA;
  }

  const timeA = new Date(getTime(a)).getTime();
  const timeB = new Date(getTime(b)).getTime();

  return timeB - timeA;
}

async function fetchNotifications(token) {
  const headers = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(API_URL, {
    method: "GET",
    headers
  });

  if (!response.ok) {
    throw new Error(`API failed with status ${response.status}`);
  }

  const result = await response.json();

  if (Array.isArray(result.notifications)) {
    return result.notifications;
  }

  if (Array.isArray(result.data)) {
    return result.data;
  }

  if (Array.isArray(result)) {
    return result;
  }

  return [];
}

function getPriorityNotifications(notifications, limit) {
  const unreadList = [];

  for (let i = 0; i < notifications.length; i++) {
    if (isUnread(notifications[i])) {
      unreadList.push(notifications[i]);
    }
  }

  unreadList.sort(compareNotifications);

  return unreadList.slice(0, limit);
}

function displayNotifications(notifications) {
  console.log("Top Priority Notifications");
  console.log("--------------------------");

  if (notifications.length === 0) {
    console.log("No notifications found");
    return;
  }

  for (let i = 0; i < notifications.length; i++) {
    const item = notifications[i];

    console.log(`${i + 1}. ${getType(item)}`);
    console.log(`   ID      : ${getId(item)}`);
    console.log(`   Message : ${getMessage(item)}`);
    console.log(`   Time    : ${getTime(item)}`);
    console.log("");
  }
}

async function main() {
  try {
    const limit = getLimit();
    const token = getToken();

    const notifications = await fetchNotifications(token);
    const priorityNotifications = getPriorityNotifications(notifications, limit);

    displayNotifications(priorityNotifications);
  } catch (error) {
    console.log("Unable to fetch priority notifications");
    console.log(error.message);
  }
}

main();