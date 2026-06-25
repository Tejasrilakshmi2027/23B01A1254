# Stage 1

## Notification System Design

This document explains the REST API design for a campus notification platform. The platform is used to show important updates to students after they log in. These updates can be about placements, events, or results.

The main goal of this design is to help the frontend developer understand what APIs are available, what request data should be sent, and what response data will be received.

For this task, I am assuming that login and authentication are already handled. So the backend will already know which student is using the application.

---

## Basic Idea

When a student opens the application, they should be able to see all their notifications. They should also be able to filter notifications based on type, check unread notifications, and mark notifications as read.

The system should also support real-time notifications, so that students can receive new updates without refreshing the page again and again.

---

## Base URL

```txt
/api
```

---

## Common Headers

```txt
Content-Type: application/json
Accept: application/json
Authorization: Bearer <token>
```

The `Authorization` header is used because notifications are private to each student. One student should not be able to see another student's notifications.

---

## Notification Object Structure

A notification object can look like this:

```json
{
  "id": "notif_101",
  "studentId": "stu_101",
  "notificationType": "Placement",
  "title": "Placement Drive",
  "message": "Intuit placement drive is scheduled today",
  "isRead": false,
  "createdAt": "2026-06-25T10:00:00Z"
}
```

---

## Field Details

| Field | Type | Meaning |
|---|---|---|
| id | string | Unique ID of the notification |
| studentId | string | ID of the student who receives the notification |
| notificationType | string | Type of notification |
| title | string | Short heading of the notification |
| message | string | Actual notification message |
| isRead | boolean | Shows whether the notification is read or unread |
| createdAt | string | Time when the notification was created |

---

## Notification Types

The platform will mainly support these notification types:

```txt
Placement
Event
Result
```

---

## Core Actions Needed

The notification system should support the following actions:

1. Get all notifications of a student.
2. Get only unread notifications.
3. Get notification details by ID.
4. Mark one notification as read.
5. Mark all notifications as read.
6. Create a notification.
7. Filter notifications by type.
8. Support pagination.
9. Support real-time notification updates.

