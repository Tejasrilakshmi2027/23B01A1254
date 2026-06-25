const BASE_URL = "http://localhost:5000/api/notifications";

export async function fetchNotifications({ token, page = 1, limit = 20, type = "All" }) {
  const cleanToken = token.trim();

  let url = `${BASE_URL}?page=${page}&limit=${limit}`;

  if (type && type !== "All") {
    url += `&notification_type=${type}`;
  }

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${cleanToken}`
    }
  });

  if (!response.ok) {
    throw new Error(`API failed with status ${response.status}`);
  }

  const result = await response.json();

  if (Array.isArray(result.notifications)) {
    return result.notifications;
  }

  return [];
}