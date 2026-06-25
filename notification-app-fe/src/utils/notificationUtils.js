const priorityValue = {
  Placement: 3,
  Result: 2,
  Event: 1
};

export function getNotificationId(notification) {
  return notification.ID || notification.id || notification.notificationId;
}

export function getNotificationType(notification) {
  return (
    notification.Type ||
    notification.type ||
    notification.notificationType ||
    notification.notification_type
  );
}

export function getNotificationMessage(notification) {
  return notification.Message || notification.message || notification.title || "";
}

export function getNotificationTime(notification) {
  return notification.Timestamp || notification.createdAt || notification.created_at || "";
}

export function isViewed(notificationId) {
  const saved = localStorage.getItem("viewed_notifications");
  const viewedList = saved ? JSON.parse(saved) : [];

  return viewedList.includes(notificationId);
}

export function markAsViewed(notificationId) {
  const saved = localStorage.getItem("viewed_notifications");
  const viewedList = saved ? JSON.parse(saved) : [];

  if (!viewedList.includes(notificationId)) {
    viewedList.push(notificationId);
    localStorage.setItem("viewed_notifications", JSON.stringify(viewedList));
  }
}

export function sortByPriority(first, second) {
  const firstType = getNotificationType(first);
  const secondType = getNotificationType(second);

  const firstPriority = priorityValue[firstType] || 0;
  const secondPriority = priorityValue[secondType] || 0;

  if (firstPriority !== secondPriority) {
    return secondPriority - firstPriority;
  }

  const firstTime = new Date(getNotificationTime(first)).getTime();
  const secondTime = new Date(getNotificationTime(second)).getTime();

  return secondTime - firstTime;
}