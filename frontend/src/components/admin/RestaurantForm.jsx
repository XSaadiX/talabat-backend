import { useState } from "react";
import FormField from "../FormField";

const EMPTY_FORM = {
  name: "",
  cuisineCategory: "",
  deliveryFee: "",
  estimatedDeliveryMinutes: "",
  isActive: true,
};

// Returns an object that only contains the fields that have a problem.
function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Name is required";
  else if (form.name.trim().length > 100) errors.name = "Name must be 100 characters or fewer";

  if (!form.cuisineCategory.trim()) errors.cuisineCategory = "Cuisine category is required";

  if (form.deliveryFee === "" || Number(form.deliveryFee) < 0)
    errors.deliveryFee = "Delivery fee must be 0 or more";

  const minutes = Number(form.estimatedDeliveryMinutes);
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 240)
    errors.estimatedDeliveryMinutes = "Enter a whole number between 1 and 240";

  return errors;
}

// Used for both "Add" (restaurant = null) and "Edit" (restaurant = the row to edit).
export default function RestaurantForm({ restaurant, onSave, onCancel }) {
  const [form, setForm] = useState(restaurant ? { ...EMPTY_FORM, ...restaurant } : EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
    setErrors({ ...errors, [name]: undefined });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      const serverErrors = await onSave({
        name: form.name.trim(),
        cuisineCategory: form.cuisineCategory.trim(),
        deliveryFee: Number(form.deliveryFee),
        estimatedDeliveryMinutes: Number(form.estimatedDeliveryMinutes),
        isActive: form.isActive,
      });
      if (serverErrors) setErrors(serverErrors); // 400 validation errors from the API
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="card shadow-sm">
      <div className="card-body">
        <FormField label="Restaurant name" name="name" value={form.name} onChange={handleChange} error={errors.name} />
        <FormField
          label="Cuisine category"
          name="cuisineCategory"
          value={form.cuisineCategory}
          onChange={handleChange}
          error={errors.cuisineCategory}
          placeholder="e.g. Italian, Burgers, Seafood"
        />
        <div className="row">
          <div className="col-md-6">
            <FormField
              label="Delivery fee (EGP)"
              name="deliveryFee"
              type="number"
              min="0"
              step="0.5"
              value={form.deliveryFee}
              onChange={handleChange}
              error={errors.deliveryFee}
            />
          </div>
          <div className="col-md-6">
            <FormField
              label="Estimated delivery (minutes)"
              name="estimatedDeliveryMinutes"
              type="number"
              min="1"
              step="1"
              value={form.estimatedDeliveryMinutes}
              onChange={handleChange}
              error={errors.estimatedDeliveryMinutes}
            />
          </div>
        </div>
        <FormField
          label="Active (visible to customers)"
          name="isActive"
          type="checkbox"
          value={form.isActive}
          onChange={handleChange}
        />
      </div>
      <div className="card-footer d-flex gap-2 justify-content-end">
        <button type="button" className="btn btn-outline-secondary" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving..." : restaurant ? "Save changes" : "Create restaurant"}
        </button>
      </div>
    </form>
  );
}
