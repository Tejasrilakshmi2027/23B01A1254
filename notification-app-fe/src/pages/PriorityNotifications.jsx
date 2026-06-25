import { Grid, Alert } from "@mui/material";
import NotificationCard from "../components/NotificationCard";
import {
  getNotificationId,
  isViewed,
  sortByPriority
} from "../utils/notificationUtils";

function PriorityNotifications({ notifications, limit, onViewed }) {
  const priorityList = [...notifications]
    .filter((item) => !isViewed(getNotificationId(item)))
    .sort(sortByPriority)
    .slice(0, Number(limit));

  if (priorityList.length === 0) {
    return <Alert severity="info">No priority notifications found.</Alert>;
  }

  return (
    <Grid container spacing={2}>
      {priorityList.map((notification) => (
        <Grid item xs={12} sm={6} md={4} key={notification.ID || notification.id}>
          <NotificationCard notification={notification} onViewed={onViewed} />
        </Grid>
      ))}
    </Grid>
  );
}

export default PriorityNotifications;