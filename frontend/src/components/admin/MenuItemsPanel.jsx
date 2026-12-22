import { useEffect, useState } from "react";
import {
  createMenuItem,
  deleteMenuItem,
  getMenuItems,
  updateMenuItem,
} from "../../api/admin";
import { useNotification } from "../../context/NotificationContext";
import SearchBox from "./SearchBox";
import Pagination from "../Pagination";
import MenuItemForm from "./MenuItemForm";
import ConfirmModal from "../ConfirmModal";
import { formatPrice } from "../../utils/format";

const PAGE_SIZE = 8;

// Menu management for ONE restaurant (the restaurant comes in as a prop).
export default function MenuItemsPanel({ restaurant, onBack }) {
  const { notify } = useNotification();

  const [items, setItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0); // change it to fetch again

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null); // null = adding a new item
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const loadItems = async () => {
      setLoading(true);
      try {
        const data = await getMenuItems(restaurant.restaurantId, page, PAGE_SIZE, search);
        setItems(data.items);
        setTotalCount(data.totalCount);
      } catch (error) {
        notify("error", error.message);
      } finally {
        setLoading(false);
      }
    };
    loadItems();
  }, [restaurant.restaurantId, page, search, reloadKey, notify]);

  const handleSearch = (text) => {
    setPage(1);
    setSearch(text);
  };

  const openAdd = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setShowForm(true);
  };

  const handleSave = async (data) => {
    try {
      if (editing) {
        await updateMenuItem(editing.menuItemId, data);
        notify("success", "Menu item updated");
      } else {
        await createMenuItem(restaurant.restaurantId, data);
        notify("success", "Menu item created");
      }
      setShowForm(false);
      setReloadKey(reloadKey + 1);
    } catch (error) {
      notify("error", error.message);
      return error.fieldErrors; // the form shows each message under its field
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteMenuItem(toDelete.menuItemId);
      notify("success", `${toDelete.title} deleted`);
      setToDelete(null);
      // if that was the last item on this page, go back one page
      if (items.length === 1 && page > 1) setPage(page - 1);
      else setReloadKey(reloadKey + 1);
    } catch (error) {
      notify("error", error.message);
    } finally {
      setDeleting(false);
    }
  };

  // ---- Add / edit form view ----
  if (showForm) {
    return (
      <div className="col-lg-8 px-0">
        <h3 className="mb-3">{editing ? "Edit menu item" : "Add menu item"}</h3>
        <MenuItemForm menuItem={editing} onSave={handleSave} onCancel={() => setShowForm(false)} />
      </div>
    );
  }

  // ---- List view ----
  return (
    <>
      <button type="button" className="btn btn-link px-0 mb-2" onClick={onBack}>
        ← Back to restaurants
      </button>

      <div className="d-flex flex-wrap gap-3 justify-content-between align-items-center mb-3">
        <h3 className="mb-0">
          Menu <small className="text-muted fs-6">{restaurant.name}</small>
        </h3>
        <button type="button" className="btn btn-primary" onClick={openAdd}>
          + Add menu item
        </button>
      </div>

      <div className="mb-3 col-md-6 px-0">
        <SearchBox initialText={search} placeholder="Search menu items..." onSearch={handleSearch} />
      </div>

      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Image</th>
                <th>Title</th>
                <th>Price</th>
                <th>Availability</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="text-center py-4">
                    <div className="spinner-border spinner-border-sm text-primary" role="status" />
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center text-muted py-4">
                    No menu items found.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.menuItemId}>
                    <td>
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.title} className="table-thumb rounded" />
                      ) : (
                        <div className="table-thumb rounded bg-light border" />
                      )}
                    </td>
                    <td>
                      <div className="fw-semibold">{item.title}</div>
                      <small className="text-muted">{item.description}</small>
                    </td>
                    <td>{formatPrice(item.price)}</td>
                    <td>
                      <span className={item.isAvailable ? "badge bg-success" : "badge bg-secondary"}>
                        {item.isAvailable ? "Available" : "Unavailable"}
                      </span>
                    </td>
                    <td className="text-end">
                      <div className="btn-group btn-group-sm">
                        <button type="button" className="btn btn-outline-primary" onClick={() => openEdit(item)}>
                          Edit
                        </button>
                        <button type="button" className="btn btn-outline-danger" onClick={() => setToDelete(item)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination page={page} totalCount={totalCount} pageSize={PAGE_SIZE} onChange={setPage} />

      <ConfirmModal
        show={Boolean(toDelete)}
        title="Delete menu item?"
        message={toDelete ? `"${toDelete.title}" will be permanently removed from the menu.` : ""}
        confirmText="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
