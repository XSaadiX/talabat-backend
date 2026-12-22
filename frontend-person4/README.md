# Talabat Frontend (React)

Tech: React 18, Vite, React Router, Bootstrap 5.

## Run it
```
npm install
npm run dev
```
Open the link it prints (usually http://localhost:5173).

## Folder map (what each part does)
```
src/
  main.jsx                 starts the app (Router + AuthProvider)
  App.jsx                  list of pages / URLs
  components/              small reusable pieces
    Navbar.jsx             top bar (Login/Signup or "Hi, name" + Logout)
    Layout.jsx             Navbar + page + footer
    SearchBar.jsx          search text + delivery fee + rating filters
    RestaurantCard.jsx     one restaurant in the list
    MenuItemCard.jsx       one menu item
    AuthField.jsx          one input row of login/signup (icon + input)
    Spinner.jsx            loading circle
  pages/
    Login.jsx, Signup.jsx  your forms, now in React
    Restaurants.jsx        list + search
    RestaurantDetails.jsx  restaurant info + menu
  context/AuthContext.jsx  "who is logged in" shared by all components
  services/                where data comes from (fake for now)
    authService.js         fake login/signup (localStorage)
    restaurantService.js   fake restaurants API (search + filters)
  data/restaurants.js      fake restaurants + menus
  styles/                  app.css (small) and auth.css (your old style.css)
```

## Connecting to the real backend later
Only the two files in `src/services/` need to change: replace the fake code
with `fetch("https://your-api/...")` calls. Pages stay the same.
