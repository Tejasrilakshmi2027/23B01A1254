const express = require("express");
const cors = require("cors");

const app = express();

const AFFORDMED_API = "http://4.224.186.213/evaluation-service/notifications";

app.use(cors({
  origin: "http://localhost:3000"
}));

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Notification backend proxy is running");
});

app.get("/api/notifications", async (req, res) => {
  try {
    const token = req.headers.authorization;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authorization token is required"
      });
    }

    const response = await fetch(AFFORDMED_API, {
      method: "GET",
      headers: {
        Authorization: token
      }
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    let notifications = [];

    if (Array.isArray(data.notifications)) {
      notifications = data.notifications;
    } else if (Array.isArray(data.data)) {
      notifications = data.data;
    } else if (Array.isArray(data)) {
      notifications = data;
    }

    const notificationType = req.query.notification_type || "All";
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;

    if (notificationType !== "All") {
      notifications = notifications.filter((item) => {
        const type =
          item.Type ||
          item.type ||
          item.notificationType ||
          item.notification_type;

        return type === notificationType;
      });
    }

    const start = (page - 1) * limit;
    const end = start + limit;

    const paginatedData = notifications.slice(start, end);

    res.status(200).json({
      success: true,
      notifications: paginatedData,
      total: notifications.length,
      page,
      limit
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch notifications from external API"
    });
  }
});

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Backend proxy running on http://localhost:${PORT}`);
});