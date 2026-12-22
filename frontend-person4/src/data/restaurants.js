// Fake data, shaped like the database tables in the project details
// (Restaurants + MenuItems). Later this comes from the API instead.
export const restaurants = [
  {
    restaurantId: 1, name: "Koshary El Tahrir", cuisineCategory: "Egyptian",
    deliveryFee: 15, estimatedDeliveryMinutes: 30, rating: 4.6, isActive: true, emoji: "🍲",
    menu: [
      { menuItemId: 101, title: "Koshary Large", description: "Rice, lentils, pasta, crispy onions and tomato sauce", price: 45, isAvailable: true, emoji: "🍝" },
      { menuItemId: 102, title: "Koshary Medium", description: "The classic medium plate", price: 35, isAvailable: true, emoji: "🍝" },
      { menuItemId: 103, title: "Rice Pudding", description: "Creamy rice pudding with cinnamon", price: 20, isAvailable: true, emoji: "🍮" },
      { menuItemId: 104, title: "Hawawshi", description: "Baladi bread stuffed with spiced meat", price: 60, isAvailable: false, emoji: "🥙" },
    ],
  },
  {
    restaurantId: 2, name: "Pizza Napoli", cuisineCategory: "Italian",
    deliveryFee: 25, estimatedDeliveryMinutes: 40, rating: 4.3, isActive: true, emoji: "🍕",
    menu: [
      { menuItemId: 201, title: "Margherita", description: "Tomato, mozzarella, fresh basil", price: 120, isAvailable: true, emoji: "🍕" },
      { menuItemId: 202, title: "Pepperoni", description: "Mozzarella and spicy pepperoni", price: 150, isAvailable: true, emoji: "🍕" },
      { menuItemId: 203, title: "Pasta Alfredo", description: "Creamy white sauce with chicken", price: 110, isAvailable: true, emoji: "🍝" },
    ],
  },
  {
    restaurantId: 3, name: "Burger Hub", cuisineCategory: "Burgers",
    deliveryFee: 20, estimatedDeliveryMinutes: 25, rating: 4.1, isActive: true, emoji: "🍔",
    menu: [
      { menuItemId: 301, title: "Classic Burger", description: "Beef patty, lettuce, tomato, cheese", price: 95, isAvailable: true, emoji: "🍔" },
      { menuItemId: 302, title: "Double Cheese", description: "Two patties and double cheddar", price: 135, isAvailable: true, emoji: "🍔" },
      { menuItemId: 303, title: "French Fries", description: "Crispy salted fries", price: 35, isAvailable: true, emoji: "🍟" },
      { menuItemId: 304, title: "Chicken Burger", description: "Crispy chicken fillet with mayo", price: 90, isAvailable: true, emoji: "🍔" },
    ],
  },
  {
    restaurantId: 4, name: "Sushi Zen", cuisineCategory: "Japanese",
    deliveryFee: 40, estimatedDeliveryMinutes: 50, rating: 4.8, isActive: true, emoji: "🍣",
    menu: [
      { menuItemId: 401, title: "Salmon Nigiri (4 pcs)", description: "Fresh salmon over seasoned rice", price: 180, isAvailable: true, emoji: "🍣" },
      { menuItemId: 402, title: "California Roll (8 pcs)", description: "Crab, avocado and cucumber", price: 160, isAvailable: true, emoji: "🍱" },
    ],
  },
  {
    restaurantId: 5, name: "Shawarma King", cuisineCategory: "Middle Eastern",
    deliveryFee: 10, estimatedDeliveryMinutes: 20, rating: 3.9, isActive: true, emoji: "🌯",
    menu: [
      { menuItemId: 501, title: "Chicken Shawarma", description: "Garlic sauce, pickles and fries inside", price: 70, isAvailable: true, emoji: "🌯" },
      { menuItemId: 502, title: "Beef Shawarma", description: "Tahini sauce, tomato and parsley", price: 85, isAvailable: true, emoji: "🌯" },
      { menuItemId: 503, title: "Hummus Plate", description: "Hummus with olive oil and bread", price: 40, isAvailable: true, emoji: "🥣" },
    ],
  },
  {
    restaurantId: 6, name: "Old Grill House", cuisineCategory: "Egyptian",
    deliveryFee: 30, estimatedDeliveryMinutes: 45, rating: 4.4, isActive: false, emoji: "🍖",
    menu: [],
  },
];
