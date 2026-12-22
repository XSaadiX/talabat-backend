// The API sends { status, title } for business errors
// and { title, errors: { Field: ["message"] } } for validation errors.

export function getErrorMessages(error) {
  const response = error.response;
  if (!response) return ["Cannot reach the server. Check your connection."];
  if (response.status === 429) return ["Too many attempts. Wait a minute and try again."];
  if (response.status === 403) return [response.data?.title || "You don't have permission to do this."];
  if (response.data?.errors) return Object.values(response.data.errors).flat();
  return [response.data?.title || "Something went wrong. Please try again."];
}

// { "DeliveryFee": ["msg"] } -> { deliveryFee: "msg" }, to show each message under its field
export function getFieldErrors(error) {
  const errors = error.response?.data?.errors;
  if (!errors) return null;
  return Object.fromEntries(
    Object.entries(errors).map(([field, messages]) => [
      field.charAt(0).toLowerCase() + field.slice(1),
      messages[0],
    ])
  );
}
