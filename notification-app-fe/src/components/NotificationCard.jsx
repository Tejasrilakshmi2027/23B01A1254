import {
  Card,
  CardContent,
  Typography,
  Chip,
  Button,
  Stack,
  Box
} from "@mui/material";

import {
  getNotificationId,
  getNotificationType,
  getNotificationMessage,
  getNotificationTime,
  isViewed
} from "../utils/notificationUtils";

function NotificationCard({ notification, onViewed }) {
  const id = getNotificationId(notification);
  const type = getNotificationType(notification);
  const message = getNotificationMessage(notification);
  const time = getNotificationTime(notification);
  const viewed = isViewed(id);

  let chipColor = "warning";

  if (type === "Placement") {
    chipColor = "success";
  } else if (type === "Result") {
    chipColor = "primary";
  }

  return (
    <Card className={viewed ? "notification-card viewed-card" : "notification-card"}>
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Chip label={type} color={chipColor} size="small" />
          <Chip
            label={viewed ? "Viewed" : "New"}
            color={viewed ? "default" : "error"}
            size="small"
            variant={viewed ? "outlined" : "filled"}
          />
        </Stack>

        <Typography variant="h6" className="notification-message">
          {message}
        </Typography>

        <Typography className="notification-time">
          {time}
        </Typography>

        <Box>
          <Button
            variant={viewed ? "outlined" : "contained"}
            size="small"
            className="view-button"
            onClick={() => onViewed(id)}
          >
            {viewed ? "Viewed" : "Mark as Viewed"}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}

export default NotificationCard;