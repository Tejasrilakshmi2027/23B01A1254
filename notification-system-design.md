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

# Stage 3

## Query Optimization

In this stage, the existing database has grown to around 50,000 students and 5,000,000 notifications. The given query is used to fetch unread notifications of a student, but it is performing slowly.

---

## Given Query

```sql
SELECT * FROM notifications
WHERE studentID = 1042 AND isRead = false
ORDER BY createdAt ASC;
```

---

## Is This Query Accurate?

The basic intention of the query is correct because it tries to fetch unread notifications for one student.

But the query is not fully ideal for a production system.

There are a few issues:

1. It uses `SELECT *`, which fetches all columns even if the frontend may not need all of them.
2. The column naming is not consistent. It is better to use names like `student_id`, `is_read`, and `created_at`.
3. There is no `LIMIT`, so if the student has many unread notifications, it may return too many rows.
4. It orders by `createdAt ASC`, which shows the oldest notifications first. For a notification inbox, latest notifications are usually more useful.
5. If there is no proper index, the database may scan a large number of rows.

---

## Why This Query Is Slow

The database has 5,000,000 notifications. If there is no suitable index, the database has to check many rows to find notifications where:

```txt
studentID = 1042
isRead = false
```

After filtering, it also has to sort the result by `createdAt`.

Filtering and sorting on a large table without a good index can be slow.

---

## Improved Query

Instead of selecting all columns, I would select only the required columns.

```sql
SELECT
  id,
  notification_type,
  title,
  message,
  created_at
FROM notifications
WHERE student_id = 1042
AND is_read = FALSE
ORDER BY created_at DESC
LIMIT 20;
```

---

## Why This Query Is Better

This query is better because:

1. It avoids `SELECT *`.
2. It uses clear column names.
3. It returns only required columns.
4. It limits the number of rows.
5. It shows the latest notifications first.
6. It can use an index efficiently.

---

## Suggested Index

For this query, I would create a composite index.

```sql
CREATE INDEX idx_notifications_student_read_created
ON notifications (student_id, is_read, created_at DESC);
```

---

## Why This Index Helps

The query filters by:

```txt
student_id
is_read
```

and sorts by:

```txt
created_at
```

So the index should follow the same pattern.

This helps the database quickly find unread notifications of a particular student and return them in sorted order.

---

## Likely Computation Cost

Without an index, the database may scan a large number of rows.

For 5,000,000 notifications, the cost can be close to:

```txt
O(n)
```

where `n` is the number of notifications.

If sorting is also needed, the cost can become more expensive depending on the number of matched rows.

With a proper composite index, the database can directly search the required records. The cost becomes closer to:

```txt
O(log n + k)
```

where:

```txt
n = total number of notifications
k = number of matching unread notifications returned
```

So the indexed query is much faster.

---

## Should We Add Indexes on Every Column?

No, adding indexes on every column is not a good idea.

Indexes improve read performance, but they also have drawbacks.

Problems with too many indexes:

1. Indexes use extra storage.
2. Insert operations become slower.
3. Update operations become slower.
4. Delete operations become slower.
5. Database maintenance becomes harder.
6. Some indexes may never be used.

So indexes should be added only on columns that are frequently used in:

```txt
WHERE
JOIN
ORDER BY
GROUP BY
```

For this notification system, indexing `student_id`, `is_read`, `created_at`, and `notification_type` is useful.

---

## Query to Find Students Who Got Placement Notification in Last 7 Days

The table contains `notification_type` and its values are:

```txt
Event
Result
Placement
```

If the notifications table directly contains `student_id`, then the query is:

```sql
SELECT DISTINCT
  student_id
FROM notifications
WHERE notification_type = 'Placement'
AND created_at >= NOW() - INTERVAL 7 DAY;
```

This is for MySQL.

---

## PostgreSQL Version

If using PostgreSQL, the query is:

```sql
SELECT DISTINCT
  student_id
FROM notifications
WHERE notification_type = 'Placement'
AND created_at >= CURRENT_TIMESTAMP - INTERVAL '7 days';
```

---

## Query Based on My Stage 2 Schema

In Stage 2, I used separate tables:

1. `notifications`
2. `student_notifications`

So the better query for my schema is:

```sql
SELECT DISTINCT
  sn.student_id
FROM student_notifications sn
JOIN notifications n
ON sn.notification_id = n.id
WHERE n.notification_type = 'Placement'
AND n.created_at >= NOW() - INTERVAL 7 DAY;
```

---

## PostgreSQL Version for My Stage 2 Schema

```sql
SELECT DISTINCT
  sn.student_id
FROM student_notifications sn
JOIN notifications n
ON sn.notification_id = n.id
WHERE n.notification_type = 'Placement'
AND n.created_at >= CURRENT_TIMESTAMP - INTERVAL '7 days';
```

---

## Useful Indexes for This Query

```sql
CREATE INDEX idx_notifications_type_created
ON notifications (notification_type, created_at);
```

```sql
CREATE INDEX idx_student_notifications_notification_student
ON student_notifications (notification_id, student_id);
```

The first index helps filter placement notifications created in the last 7 days.

The second index helps join notifications with students efficiently.

---

## Final Summary

The given query is logically understandable, but it is not optimized for a large table. It uses `SELECT *`, does not have a limit, and may become slow without a proper index.

I improved the query by selecting only required columns, adding `LIMIT`, sorting latest notifications first, and suggesting a composite index on `student_id`, `is_read`, and `created_at`.

Adding indexes on every column is not a good approach because indexes increase storage and slow down insert, update, and delete operations. Indexes should be added only where they are useful for frequent filtering, joining, and sorting.
# Stage 3

## Query Optimization

In this stage, the existing database has grown to around 50,000 students and 5,000,000 notifications. The given query is used to fetch unread notifications of a student, but it is performing slowly.

---

## Given Query

```sql
SELECT * FROM notifications
WHERE studentID = 1042 AND isRead = false
ORDER BY createdAt ASC;
```

---

## Is This Query Accurate?

The basic intention of the query is correct because it tries to fetch unread notifications for one student.

But the query is not fully ideal for a production system.

There are a few issues:

1. It uses `SELECT *`, which fetches all columns even if the frontend may not need all of them.
2. The column naming is not consistent. It is better to use names like `student_id`, `is_read`, and `created_at`.
3. There is no `LIMIT`, so if the student has many unread notifications, it may return too many rows.
4. It orders by `createdAt ASC`, which shows the oldest notifications first. For a notification inbox, latest notifications are usually more useful.
5. If there is no proper index, the database may scan a large number of rows.

---

## Why This Query Is Slow

The database has 5,000,000 notifications. If there is no suitable index, the database has to check many rows to find notifications where:

```txt
studentID = 1042
isRead = false
```

After filtering, it also has to sort the result by `createdAt`.

Filtering and sorting on a large table without a good index can be slow.

---

## Improved Query

Instead of selecting all columns, I would select only the required columns.

```sql
SELECT
  id,
  notification_type,
  title,
  message,
  created_at
FROM notifications
WHERE student_id = 1042
AND is_read = FALSE
ORDER BY created_at DESC
LIMIT 20;
```

---

## Why This Query Is Better

This query is better because:

1. It avoids `SELECT *`.
2. It uses clear column names.
3. It returns only required columns.
4. It limits the number of rows.
5. It shows the latest notifications first.
6. It can use an index efficiently.

---

## Suggested Index

For this query, I would create a composite index.

```sql
CREATE INDEX idx_notifications_student_read_created
ON notifications (student_id, is_read, created_at DESC);
```

---

## Why This Index Helps

The query filters by:

```txt
student_id
is_read
```

and sorts by:

```txt
created_at
```

So the index should follow the same pattern.

This helps the database quickly find unread notifications of a particular student and return them in sorted order.

---

## Likely Computation Cost

Without an index, the database may scan a large number of rows.

For 5,000,000 notifications, the cost can be close to:

```txt
O(n)
```

where `n` is the number of notifications.

If sorting is also needed, the cost can become more expensive depending on the number of matched rows.

With a proper composite index, the database can directly search the required records. The cost becomes closer to:

```txt
O(log n + k)
```

where:

```txt
n = total number of notifications
k = number of matching unread notifications returned
```

So the indexed query is much faster.

---

## Should We Add Indexes on Every Column?

No, adding indexes on every column is not a good idea.

Indexes improve read performance, but they also have drawbacks.

Problems with too many indexes:

1. Indexes use extra storage.
2. Insert operations become slower.
3. Update operations become slower.
4. Delete operations become slower.
5. Database maintenance becomes harder.
6. Some indexes may never be used.

So indexes should be added only on columns that are frequently used in:

```txt
WHERE
JOIN
ORDER BY
GROUP BY
```

For this notification system, indexing `student_id`, `is_read`, `created_at`, and `notification_type` is useful.

---

## Query to Find Students Who Got Placement Notification in Last 7 Days

The table contains `notification_type` and its values are:

```txt
Event
Result
Placement
```

If the notifications table directly contains `student_id`, then the query is:

```sql
SELECT DISTINCT
  student_id
FROM notifications
WHERE notification_type = 'Placement'
AND created_at >= NOW() - INTERVAL 7 DAY;
```

This is for MySQL.

---

## PostgreSQL Version

If using PostgreSQL, the query is:

```sql
SELECT DISTINCT
  student_id
FROM notifications
WHERE notification_type = 'Placement'
AND created_at >= CURRENT_TIMESTAMP - INTERVAL '7 days';
```

---

## Query Based on My Stage 2 Schema

In Stage 2, I used separate tables:

1. `notifications`
2. `student_notifications`

So the better query for my schema is:

```sql
SELECT DISTINCT
  sn.student_id
FROM student_notifications sn
JOIN notifications n
ON sn.notification_id = n.id
WHERE n.notification_type = 'Placement'
AND n.created_at >= NOW() - INTERVAL 7 DAY;
```

---

## PostgreSQL Version for My Stage 2 Schema

```sql
SELECT DISTINCT
  sn.student_id
FROM student_notifications sn
JOIN notifications n
ON sn.notification_id = n.id
WHERE n.notification_type = 'Placement'
AND n.created_at >= CURRENT_TIMESTAMP - INTERVAL '7 days';
```

---

## Useful Indexes for This Query

```sql
CREATE INDEX idx_notifications_type_created
ON notifications (notification_type, created_at);
```

```sql
CREATE INDEX idx_student_notifications_notification_student
ON student_notifications (notification_id, student_id);
```

The first index helps filter placement notifications created in the last 7 days.

The second index helps join notifications with students efficiently.

---

## Final Summary

The given query is logically understandable, but it is not optimized for a large table. It uses `SELECT *`, does not have a limit, and may become slow without a proper index.

I improved the query by selecting only required columns, adding `LIMIT`, sorting latest notifications first, and suggesting a composite index on `student_id`, `is_read`, and `created_at`.

Adding indexes on every column is not a good approach because indexes increase storage and slow down insert, update, and delete operations. Indexes should be added only where they are useful for frequent filtering, joining, and sorting.