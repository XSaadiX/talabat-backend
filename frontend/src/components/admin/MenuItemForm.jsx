import { useState } from "react";
import FormField from "../FormField";

const EMPTY_FORM = {
  title: "",
  description: "",
  price: "",
  imageUrl: "",
  isAvailable: true,
};

function validate(form) {
  const errors = {};
  if (!form.title.trim()) errors.title = "Title is required";
  else if (form.title.trim().length > 100) errors.title = "Title must be 100 characters or fewer";

  if (form.price === "" || Number(form.price) <= 0) errors.price = "Price must be greater than 0";

  if (form.description.length > 500)
    errors.description = "Description must be 500 characters or fewer";

  if (form.imageUrl.trim() && !/^https?:\/\/.+/i.test(form.imageUrl.trim()))
    errors.imageUrl = "Image URL must start with http:// or https://";

  return errors;
}

// Used for both "Add" (menuItem = null) and "Edit" (menuItem = the row to edit).
export default function MenuItemForm({ menuItem, onSave, onCancel }) {
  const [form, setForm] = useState(menuItem ? { ...EMPTY_FORM, ...menuItem } : EMPTY_FORM);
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
        title: form.title.trim(),
        description: (form.description || "").trim(),
        price: Number(form.price),
        imageUrl: (form.imageUrl || "").trim(),
        isAvailable: form.isAvailable,
      });
      if (serverErrors) setErrors(serverErrors); // 400 validation errors from the API
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="card shadow-sm">
      <div className="card-body">
        <FormField label="Title" name="title" value={form.title} onChange={handleChange} error={errors.title} />
        <FormField
          label="Description"
          name="description"
          as="textarea"
          rows="3"
          value={form.description || ""}
          onChange={handleChange}
          error={errors.description}
        />
        <div className="row">
          <div className="col-md-6">
            <FormField
              label="Price (EGP)"
              name="price"
              type="number"
              min="0"
              step="0.5"
              value={form.price}
              onChange={handleChange}
              error={errors.price}
            />
          </div>
          <div className="col-md-6">
            <FormField
              label="Image URL"
              name="imageUrl"
              type="url"
              value={form.imageUrl || ""}
              onChange={handleChange}
              error={errors.imageUrl}
              placeholder="https://..."
            />
          </div>
        </div>
        {form.imageUrl && !errors.imageUrl && (
          <img src={form.imageUrl} alt="Preview" className="menu-preview-img rounded mb-3" />
        )}
        <FormField
          label="Available for ordering"
          name="isAvailable"
          type="checkbox"
          value={form.isAvailable}
          onChange={handleChange}
        />
      </div>
      <div className="card-footer d-flex gap-2 justify-content-end">
        <button type="button" className="btn btn-outline-secondary" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving..." : menuItem ? "Save changes" : "Create menu item"}
        </button>
      </div>
    </form>
  );
}
