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

# Stage 2

## Database Design for Notification System

For this notification system, I would use a relational database like PostgreSQL or MySQL.

I am choosing a relational database because the data is structured. We have students, notifications, and the relationship between students and notifications. A student can receive many notifications, and one notification can be sent to many students. This type of relationship can be handled clearly using tables and foreign keys.

A relational database is also useful because we need filtering, sorting, pagination, and queries like unread notifications, placement notifications, and recently created notifications.

---

## Why I Chose SQL Database

I would prefer PostgreSQL or MySQL for this system because:

1. The data has a clear structure.
2. Students and notifications have relationships.
3. SQL makes it easy to filter notifications by type, read status, and date.
4. Data consistency is important.
5. Indexes can be added to improve performance when data grows.
6. SQL queries are easier for reports and analytics.

---

## Database Tables

I would create three main tables:

1. students
2. notifications
3. student_notifications

The reason for using `student_notifications` separately is that one notification can be sent to many students. Instead of storing the same message again and again for every student, we can store the notification once and map it to many students.

---

## 1. Students Table

This table stores student details.

```sql
CREATE TABLE students (
  id BIGINT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  department VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 2. Notifications Table

This table stores the actual notification message.

```sql
CREATE TABLE notifications (
  id BIGINT PRIMARY KEY,
  notification_type VARCHAR(20) NOT NULL,
  title VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

The `notification_type` value can be:

```txt
Placement
Event
Result
```

---

## 3. Student Notifications Table

This table stores which student received which notification. It also stores whether the student has read the notification or not.

```sql
CREATE TABLE student_notifications (
  id BIGINT PRIMARY KEY,
  student_id BIGINT NOT NULL,
  notification_id BIGINT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (notification_id) REFERENCES notifications(id)
);
```

---

## Why I Used This Structure

If a placement notification has to be sent to 50,000 students, storing the same title and message 50,000 times is not a good design.

So I store the notification message once in the `notifications` table. Then I store student-wise mapping in the `student_notifications` table.

This reduces duplicate data and makes the system easier to maintain.

