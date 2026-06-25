import { Grid, Alert } from "@mui/material";
import NotificationCard from "../components/NotificationCard";

function AllNotifications({ notifications, onViewed }) {
  if (notifications.length === 0) {
    return <Alert severity="info">No notifications found.</Alert>;
  }

  return (
    <Grid container spacing={2}>
      {notifications.map((notification) => (
        <Grid item xs={12} sm={6} md={4} key={notification.ID || notification.id}>
          <NotificationCard notification={notification} onViewed={onViewed} />
        </Grid>
      ))}
    </Grid>
  );
}

export default AllNotifications;