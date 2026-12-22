import { useEffect, useState } from "react";
import {
  createRestaurant,
  getRestaurants,
  setRestaurantActive,
  updateRestaurant,
} from "../../services/adminService";
import { useNotification } from "../../context/NotificationContext";
import SearchBox from "../../components/admin/SearchBox";
import Pagination from "../../components/admin/Pagination";
import RestaurantForm from "../../components/admin/RestaurantForm";
import MenuItemsPanel from "../../components/admin/MenuItemsPanel";
import ConfirmModal from "../../components/ConfirmModal";
import { formatPrice } from "../../utils/constants";

const PAGE_SIZE = 8;

export default function AdminRestaurantsPage() {
  const { notify } = useNotification();

  const [restaurants, setRestaurants] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0); // change it to fetch again

  // Which screen is shown: "list" | "form" | "menu"  (conditional rendering – Lab 6)
  const [view, setView] = useState("list");
  const [selected, setSelected] = useState(null); // restaurant being edited / whose menu is open

  const [toToggle, setToToggle] = useState(null);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    const loadRestaurants = async () => {
      setLoading(true);
      try {
        const data = await getRestaurants(page, PAGE_SIZE, search);
        setRestaurants(data.items);
        setTotalCount(data.totalCount);
      } catch (error) {
        notify("error", error.message);
      } finally {
        setLoading(false);
      }
    };
    loadRestaurants();
  }, [page, search, reloadKey, notify]);

  const handleSearch = (text) => {
    setPage(1);
    setSearch(text);
  };

  const openAdd = () => {
    setSelected(null);
    setView("form");
  };

  const openEdit = (restaurant) => {
    setSelected(restaurant);
    setView("form");
  };

  const openMenu = (restaurant) => {
    setSelected(restaurant);
    setView("menu");
  };

  const handleSave = async (data) => {
    try {
      if (selected) {
        await updateRestaurant(selected.restaurantId, data);
        notify("success", "Restaurant updated");
      } else {
        await createRestaurant(data);
        notify("success", "Restaurant created");
      }
      setView("list");
      setReloadKey(reloadKey + 1);
    } catch (error) {
      notify("error", error.message);
      return error.fieldErrors; // the form shows each message under its field
    }
  };

  const confirmToggle = async () => {
    setToggling(true);
    try {
      const next = !toToggle.isActive;
      await setRestaurantActive(toToggle.restaurantId, next);
      notify("success", `${toToggle.name} ${next ? "activated" : "deactivated"}`);
      setToToggle(null);
      setReloadKey(reloadKey + 1);
    } catch (error) {
      notify("error", error.message);
    } finally {
      setToggling(false);
    }
  };

  // ---- Screen 2: add / edit form ----
  if (view === "form") {
    return (
      <div className="col-lg-8 px-0">
        <h3 className="mb-3">{selected ? "Edit restaurant" : "Add restaurant"}</h3>
        <RestaurantForm restaurant={selected} onSave={handleSave} onCancel={() => setView("list")} />
      </div>
    );
  }

  // ---- Screen 3: menu of one restaurant ----
  if (view === "menu") {
    return <MenuItemsPanel restaurant={selected} onBack={() => setView("list")} />;
  }

  // ---- Screen 1: list ----
  return (
    <>
      <div className="d-flex flex-wrap gap-3 justify-content-between align-items-center mb-3">
        <h3 className="mb-0">Restaurants</h3>
        <button type="button" className="btn btn-talabat" onClick={openAdd}>
          + Add restaurant
        </button>
      </div>

      <div className="mb-3 col-md-6 px-0">
        <SearchBox placeholder="Search by name or cuisine..." onSearch={handleSearch} />
      </div>

      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Name</th>
                <th>Cuisine</th>
                <th>Delivery fee</th>
                <th>ETA</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-4">
                    <div className="spinner-border spinner-border-sm text-warning" role="status" />
                  </td>
                </tr>
              ) : restaurants.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center text-muted py-4">
                    No restaurants found.
                  </td>
                </tr>
              ) : (
                restaurants.map((r) => (
                  <tr key={r.restaurantId}>
                    <td className="fw-semibold">{r.name}</td>
                    <td>{r.cuisineCategory}</td>
                    <td>{formatPrice(r.deliveryFee)}</td>
                    <td>{r.estimatedDeliveryMinutes} min</td>
                    <td>
                      <span className={r.isActive ? "badge bg-success" : "badge bg-secondary"}>
                        {r.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="text-end">
                      <div className="btn-group btn-group-sm">
                        <button type="button" className="btn btn-outline-dark" onClick={() => openMenu(r)}>
                          Menu
                        </button>
                        <button type="button" className="btn btn-outline-primary" onClick={() => openEdit(r)}>
                          Edit
                        </button>
                        <button
                          type="button"
                          className={r.isActive ? "btn btn-outline-danger" : "btn btn-outline-success"}
                          onClick={() => setToToggle(r)}
                        >
                          {r.isActive ? "Deactivate" : "Activate"}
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
        show={Boolean(toToggle)}
        title={toToggle && toToggle.isActive ? "Deactivate restaurant?" : "Activate restaurant?"}
        message={
          toToggle
            ? toToggle.isActive
              ? `${toToggle.name} will be hidden from customers.`
              : `${toToggle.name} will become visible to customers.`
            : ""
        }
        confirmText={toToggle && toToggle.isActive ? "Deactivate" : "Activate"}
        loading={toggling}
        onConfirm={confirmToggle}
        onCancel={() => setToToggle(null)}
      />
    </>
  );
}
