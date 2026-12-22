export const money = (n) => `${Number(n ?? 0).toFixed(2)} EGP`;

export const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

// Turns an axios error into messages to show the user (matches the backend error format).
export function getErrorMessages(err) {
  const data = err?.response?.data;
  if (!err?.response) return ["Cannot reach the server. Check your connection."];
  if (err.response.status === 429) return ["Too many attempts. Wait a minute and try again."];
  if (err.response.status === 403) return ["You don't have permission to do this."];
  if (data?.errors && typeof data.errors === "object") {
    return Object.values(data.errors).flat();
  }
  if (data?.title) return [data.title];
  return ["Something went wrong. Please try again."];
}
