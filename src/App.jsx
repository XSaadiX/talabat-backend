import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Restaurants from "./pages/Restaurants.jsx";
import RestaurantDetails from "./pages/RestaurantDetails.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";

// All the pages of my part of the project.
// Pages inside <Layout> get the Navbar + Footer.
// Login / Signup are full-screen pages, so they are outside the Layout.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Restaurants />} />
        <Route path="/restaurants/:id" element={<RestaurantDetails />} />
      </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
    </Routes>
  );
}
