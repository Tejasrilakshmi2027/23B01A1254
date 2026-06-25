import { useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Button,
  Stack,
  TextField,
  MenuItem,
  Alert,
  CircularProgress,
  Box,
  Paper,
  Grid
} from "@mui/material";

import { fetchNotifications } from "./api/notificationApi";
import { markAsViewed } from "./utils/notificationUtils";
import AllNotifications from "./pages/AllNotifications";
import PriorityNotifications from "./pages/PriorityNotifications";
import "./App.css";

function App() {
  const [token, setToken] = useState(localStorage.getItem("auth_token") || "");
  const [notifications, setNotifications] = useState([]);
  const [page, setPage] = useState("all");
  const [filterType, setFilterType] = useState("All");
  const [limit, setLimit] = useState(10);
  const [apiPage, setApiPage] = useState(1);
  const [apiLimit, setApiLimit] = useState(20);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadNotifications() {
    if (!token.trim()) {
      setError("Please enter authorization token to fetch notifications.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      localStorage.setItem("auth_token", token);

      const data = await fetchNotifications({
        token,
        page: apiPage,
        limit: apiLimit,
        type: filterType
      });

      setNotifications(data);
    } catch (err) {
      setError(
        err.message || "Unable to load notifications. Please check token or try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleViewed(id) {
    markAsViewed(id);
    setNotifications([...notifications]);
  }

  function getType(item) {
    return item.Type || item.type || item.notificationType || item.notification_type;
  }

  const placementCount = notifications.filter(
    (item) => getType(item) === "Placement"
  ).length;

  const resultCount = notifications.filter(
    (item) => getType(item) === "Result"
  ).length;

  const eventCount = notifications.filter(
    (item) => getType(item) === "Event"
  ).length;

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6">
            Campus Notification Platform
          </Typography>
        </Toolbar>
      </AppBar>

      <Container className="main-container">
        <Paper className="top-panel">
          <Typography variant="h5" className="page-heading">
            Student Notifications
          </Typography>

          <Typography variant="body2" color="text.secondary">
            View all campus notifications and check priority updates based on
            placement, result, and event importance.
          </Typography>

          <Stack spacing={2} className="control-section">
            <TextField
              label="Authorization Token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              fullWidth
              size="small"
              placeholder="Paste your token here"
            />

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <Button
                variant={page === "all" ? "contained" : "outlined"}
                onClick={() => setPage("all")}
              >
                All Notifications
              </Button>

              <Button
                variant={page === "priority" ? "contained" : "outlined"}
                onClick={() => setPage("priority")}
              >
                Priority Notifications
              </Button>

              <TextField
                select
                label="Notification Type"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                size="small"
                className="small-input"
              >
                <MenuItem value="All">All</MenuItem>
                <MenuItem value="Placement">Placement</MenuItem>
                <MenuItem value="Result">Result</MenuItem>
                <MenuItem value="Event">Event</MenuItem>
              </TextField>

              <TextField
                label="Page"
                type="number"
                value={apiPage}
                onChange={(e) => setApiPage(e.target.value)}
                size="small"
                className="tiny-input"
              />

              <TextField
                label="API Limit"
                type="number"
                value={apiLimit}
                onChange={(e) => setApiLimit(e.target.value)}
                size="small"
                className="tiny-input"
              />

              {page === "priority" && (
                <TextField
                  label="Top N"
                  type="number"
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                  size="small"
                  className="tiny-input"
                />
              )}

              <Button variant="contained" onClick={loadNotifications}>
                Fetch
              </Button>
            </Stack>
          </Stack>
        </Paper>

        {notifications.length > 0 && (
          <Grid container spacing={2} className="summary-row">
            <Grid item xs={12} sm={6} md={3}>
              <Box className="summary-card">
                <div className="summary-title">Total Notifications</div>
                <div className="summary-value">{notifications.length}</div>
              </Box>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Box className="summary-card">
                <div className="summary-title">Placements</div>
                <div className="summary-value">{placementCount}</div>
              </Box>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Box className="summary-card">
                <div className="summary-title">Results</div>
                <div className="summary-value">{resultCount}</div>
              </Box>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Box className="summary-card">
                <div className="summary-title">Events</div>
                <div className="summary-value">{eventCount}</div>
              </Box>
            </Grid>
          </Grid>
        )}

        {loading && (
          <Box className="center-box">
            <CircularProgress />
          </Box>
        )}

        {error && (
          <Alert severity="error" className="message-box">
            {error}
          </Alert>
        )}

        {!loading && !error && page === "all" && (
          <AllNotifications
            notifications={notifications}
            onViewed={handleViewed}
          />
        )}

        {!loading && !error && page === "priority" && (
          <PriorityNotifications
            notifications={notifications}
            limit={limit}
            onViewed={handleViewed}
          />
        )}
      </Container>
    </>
  );
}

export default App;