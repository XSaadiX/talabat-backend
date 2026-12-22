import { useEffect, useState } from "react";
import { changePassword, getProfile, updateProfile } from "../api/auth";
import FormField from "../components/FormField";
import Spinner from "../components/Spinner";
import { useAuth } from "../context/AuthContext";
import { useNotification } from "../context/NotificationContext";
import { formatDate } from "../utils/format";

const ROLE_LABELS = { Customer: "Customer", RestaurantOwner: "Restaurant owner", Admin: "Admin" };
const EMPTY_PASSWORDS = { currentPassword: "", newPassword: "" };

export default function ProfilePage() {
  const { saveUser } = useAuth();
  const { notify } = useNotification();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ fullName: "", phoneNumber: "" });
  const [passwords, setPasswords] = useState(EMPTY_PASSWORDS);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    getProfile()
      .then((data) => {
        setProfile(data);
        setForm({ fullName: data.fullName, phoneNumber: data.phoneNumber || "" });
      })
      .catch((err) => notify("error", err.message));
  }, [notify]);

  const handleError = (err) => {
    setErrors(err.fieldErrors || {});
    notify("error", err.message);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const updated = await updateProfile({
        fullName: form.fullName.trim(),
        phoneNumber: form.phoneNumber.trim() || null,
      });
      setProfile(updated);
      saveUser(updated); // the navbar shows the new name
      setErrors({});
      notify("success", "Profile saved");
    } catch (err) {
      handleError(err);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      await changePassword(passwords);
      setPasswords(EMPTY_PASSWORDS);
      setErrors({});
      notify("success", "Password changed");
    } catch (err) {
      handleError(err);
    }
  };

  if (!profile) return <Spinner />;

  return (
    <div className="container py-4">
      <h1 className="h3 mb-3">Profile</h1>
      <div className="row g-4">
        <div className="col-lg-6">
          <form className="card" onSubmit={handleSaveProfile} noValidate>
            <div className="card-body">
              <h2 className="h5 mb-3">Your details</h2>
              <dl className="row small">
                <dt className="col-4">Email</dt>
                <dd className="col-8">{profile.email}</dd>
                <dt className="col-4">Account type</dt>
                <dd className="col-8">{ROLE_LABELS[profile.role]}</dd>
                <dt className="col-4">Member since</dt>
                <dd className="col-8 mb-0">{formatDate(profile.createdAt)}</dd>
              </dl>
              <FormField label="Full name" name="fullName" value={form.fullName} error={errors.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
              <FormField label="Phone number" name="phoneNumber" type="tel" value={form.phoneNumber} error={errors.phoneNumber}
                onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} />
              <button className="btn btn-primary">Save details</button>
            </div>
          </form>
        </div>

        <div className="col-lg-6">
          <form className="card" onSubmit={handleChangePassword} noValidate>
            <div className="card-body">
              <h2 className="h5 mb-3">Change password</h2>
              <FormField label="Current password" name="currentPassword" type="password" autoComplete="current-password"
                value={passwords.currentPassword} error={errors.currentPassword}
                onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} />
              <FormField label="New password" name="newPassword" type="password" autoComplete="new-password"
                value={passwords.newPassword} error={errors.newPassword} help="At least 8 characters"
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} />
              <button className="btn btn-outline-primary">Change password</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
