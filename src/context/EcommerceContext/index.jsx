import React, { createContext, useEffect, useState } from "react";

// Create Context
export const ProductContext = createContext({});

// Static Products Data
const STATIC_PRODUCTS = [
  {
    id: 1,
    title: "Men T-Shirt",
    category: ["Clothing"],
    price: 499,
    gender: "Men",
    colors: ["Red", "Blue"],
    discount: 10,
    created: "2024-01-10"
  },
  {
    id: 2,
    title: "Women Kurti",
    category: ["Ethnic"],
    price: 999,
    gender: "Women",
    colors: ["Green", "Black"],
    discount: 20,
    created: "2024-02-15"
  }
];

// Provider Component
export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState(STATIC_PRODUCTS);
  const [searchProduct, setSearchProduct] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [priceRange, setPriceRange] = useState("All");
  const [selectedGender, setSelectedGender] = useState("All");
  const [selectedColor, setSelectedColor] = useState("All");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [cartItems, setCartItems] = useState(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("cartItems");
      return stored ? JSON.parse(stored) : [];
    }
    return [];
  });

  // Persist cart to localStorage
  useEffect(() => {
    localStorage.setItem("cartItems", JSON.stringify(cartItems));
  }, [cartItems]);

  // Product Filters
  const filterProducts = (product) => {
    const matchesSearch = product.title
      .toLowerCase()
      .includes(searchProduct.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      product.category.includes(selectedCategory);

    const withinPriceRange =
      priceRange === "All" ||
      (priceRange === "0-50" && product.price <= 50) ||
      (priceRange === "50-100" && product.price > 50 && product.price <= 100) ||
      (priceRange === "100-200" && product.price > 100 && product.price <= 200) ||
      (priceRange === "200-99999" && product.price > 200);

    const matchesGender =
      selectedGender === "All" || product.gender === selectedGender;

    const matchesColor =
      selectedColor === "All" || product.colors.includes(selectedColor);

    return (
      matchesSearch &&
      matchesCategory &&
      withinPriceRange &&
      matchesGender &&
      matchesColor
    );
  };

  // Sorting
  const sortProducts = (list) => {
    switch (sortBy) {
      case "newest":
        return [...list].sort(
          (a, b) => new Date(b.created) - new Date(a.created)
        );
      case "priceDesc":
        return [...list].sort((a, b) => b.price - a.price);
      case "priceAsc":
        return [...list].sort((a, b) => a.price - b.price);
      case "discount":
        return [...list].sort(
          (a, b) => (b.discount || 0) - (a.discount || 0)
        );
      default:
        return list;
    }
  };

  const filteredAndSortedProducts = sortProducts(
    products.filter(filterProducts)
  );

  // Cart Operations (Static)
  const addToCart = (productId) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === productId);
      if (existing) {
        return prev.map((i) =>
          i.id === productId ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const incrementQuantity = (id) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, qty: item.qty + 1 } : item
      )
    );
  };

  const decrementQuantity = (id) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id && item.qty > 1
          ? { ...item, qty: item.qty - 1 }
          : item
      )
    );
  };

  const getProductById = (id) =>
    products.find((p) => p.id === Number(id));

  const filterReset = () => {
    setSelectedCategory("All");
    setSelectedColor("All");
    setSelectedGender("All");
    setPriceRange("All");
    setSortBy("newest");
  };

  return (
    <ProductContext.Provider
      value={{
        products,
        cartItems,
        loading,
        error,
        searchProduct,
        selectedCategory,
        sortBy,
        priceRange,
        selectedGender,
        selectedColor,
        filteredAndSortedProducts,
        setSearchProduct,
        setSelectedCategory,
        setSortBy,
        setPriceRange,
        setSelectedGender,
        setSelectedColor,
        addToCart,
        removeFromCart,
        incrementQuantity,
        decrementQuantity,
        filterReset,
        getProductById
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};
