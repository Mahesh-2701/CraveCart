import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useLocation } from "react-router-dom";
import Footer from "../components/Footer";
import DishLoader from "../components/DishLoader";
import AnimatedPagination from "../components/AnimatedPagination";
import Card from "../components/Card";
import api, { getSocket, getImageUrl } from "../config/api";
import AIChatWidget from "../components/AIChatWidget";
import ShowcaseCarousel from "../components/ShowcaseCarousel";
import { AnimatedSwitch } from "../components/AnimatedSwitch";
import { ToastContainer } from "react-toastify";
import GooeyNav from "../components/GooeyNav";

export default function Foods() {
  const location = useLocation();
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 12;

  // Filters & Search
  const queryParams = new URLSearchParams(location.search);
  const initialSearch = queryParams.get("search") || "";
  const initialCategory = queryParams.get("category") || "All";
  const initialRestaurantId = queryParams.get("restaurantId") || "";
  const initialRestaurantName = queryParams.get("restaurantName") || "";

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [isVegOnly, setIsVegOnly] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState(initialRestaurantId);
  const [selectedRestaurantName, setSelectedRestaurantName] = useState(initialRestaurantName);
  const [sortOption, setSortOption] = useState("");

  const categories = ["All", "Biryani", "Pizza", "Burger", "Main Course", "Fast Food", "Desserts"];

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    if (q.get("search")) setSearchQuery(q.get("search"));
    if (q.get("category")) setSelectedCategory(q.get("category"));
    setSelectedRestaurantId(q.get("restaurantId") || "");
    setSelectedRestaurantName(q.get("restaurantName") || "");
  }, [location.search]);

  const fetchFoods = () => {
    setLoading(true);
    const params = {};
    if (searchQuery.trim()) params.search = searchQuery.trim();
    if (isVegOnly) params.isVeg = "true";
    if (selectedCategory !== "All") params.category = selectedCategory;
    if (selectedRestaurantId) params.restaurantId = selectedRestaurantId;
    if (sortOption) params.sort = sortOption;

    api
      .get("/user/foods", { params })
      .then((res) => {
        setFoods(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Foods fetch error:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchFoods();

    const socket = getSocket();
    socket.on("foodsData", (updatedFoods) => {
      setFoods(updatedFoods);
    });

    return () => {
      socket.off("foodsData");
    };
  }, [searchQuery, isVegOnly, selectedCategory, selectedRestaurantId, sortOption]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, isVegOnly, selectedCategory, selectedRestaurantId, sortOption]);

  const totalPages = Math.max(1, Math.ceil(foods.length / pageSize));
  const paginatedFoods = foods.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="bg-light min-vh-100 d-flex flex-column">
      <div className="container py-4 flex-grow-1">
        {/* Header and Search */}
        <motion.div
          className="row align-items-center mb-4 g-3"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="col-lg-6">
            <h2 className="fw-bold font-heading text-dark mb-1">Explore Delicious Dishes</h2>
            <p className="text-muted small mb-0">
              Freshly prepared by verified restaurant chefs and delivered hot
            </p>
          </div>
          <div className="col-lg-6">
            <div className="crave-search-bar bg-white rounded-pill shadow-xs border p-1">
              <i className="bi bi-search"></i>
              <input
                type="text"
                className="form-control border-0 shadow-none bg-transparent"
                placeholder="Search for biryani, pizza, rolls, pasta..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="btn btn-sm text-muted border-0 me-2"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear Search"
                >
                  <i className="bi bi-x-lg"></i>
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Top Rated Dishes Showcase Carousel */}
        {!loading && !searchQuery && selectedCategory === "All" && !selectedRestaurantId && foods.length > 0 && (
          <div className="mb-4">
            <ShowcaseCarousel
              height="clamp(200px, 34vw, 260px)"
              ctaLabel="View Kitchen"
              ariaLabel="Top Rated Dishes Carousel"
              items={foods.slice(0, 5).map((f) => ({
                id: f._id,
                badge: `₹${f.price} • ★ ${f.rating || 4.2}`,
                title: f.name,
                subtitle: f.restaurantid?.name || "CraveCart Partner Kitchen",
                image: getImageUrl(f.image, "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=900"),
                to: f.restaurantid?._id
                  ? `/foods?restaurantId=${encodeURIComponent(f.restaurantid._id)}&restaurantName=${encodeURIComponent(f.restaurantid.name || "")}`
                  : undefined,
              }))}
            />
          </div>
        )}

        {/* Filter & Category Bar */}
        <div className="card border-0 shadow-xs rounded-4 p-3 mb-4 bg-white">
          {selectedRestaurantId && (
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 bg-primary bg-opacity-10 border border-primary border-opacity-25 rounded-3 px-3 py-2 mb-3">
              <span className="small fw-semibold text-primary font-heading">
                <i className="bi bi-shop me-2"></i>
                Showing menu for: <strong>{selectedRestaurantName || "Selected Restaurant"}</strong>
              </span>
              <button
                type="button"
                className="btn btn-sm btn-outline-primary rounded-pill px-3 py-0 font-heading flex-shrink-0"
                onClick={() => {
                  setSelectedRestaurantId("");
                  setSelectedRestaurantName("");
                }}
              >
                Show All Kitchens
              </button>
            </div>
          )}
          <div className="d-flex flex-column flex-xl-row align-items-stretch align-items-xl-center justify-content-between gap-3">
            {/* GooeyNav Category Filter Bar (no visible scrollbar) */}
            <div className="crave-no-scrollbar overflow-x-auto py-1" style={{ maxWidth: "100%" }}>
              <GooeyNav
                items={categories.map((cat) => ({ label: cat }))}
                activeIndex={Math.max(0, categories.indexOf(selectedCategory))}
                theme="light"
                color="#FF5200"
                activeTextColor="#ffffff"
                colors={["#FF5200", "#FF7A33", "#FFB085"]}
                size="sm"
                frame
                particleCount={15}
                spread={56}
                animationTime={600}
                timeVariance={300}
                gooeyness={0.5}
                wobble={0.5}
                hoverEffect
                onChange={(_, item) => {
                  if (item?.label) setSelectedCategory(item.label);
                }}
              />
            </div>

            {/* Quick Toggles: Animated Pure Veg Switch & Sorting */}
            <div className="d-flex flex-wrap align-items-center justify-content-between justify-content-xl-end gap-2 gap-sm-3 flex-shrink-0">
              <div className="px-3 py-1 rounded-pill border bg-light d-flex align-items-center">
                <AnimatedSwitch
                  checked={isVegOnly}
                  onChange={setIsVegOnly}
                  label="Pure Veg"
                  activeColor="#10B981"
                />
              </div>

              <select
                className="form-select form-select-sm rounded-pill shadow-none border font-heading flex-grow-1 flex-sm-grow-0"
                style={{ width: "auto" }}
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
              >
                <option value="">Sort: Recommended</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top Rated Only</option>
              </select>
            </div>
          </div>
        </div>

        {/* Dishes Grid */}
        {loading ? (
          <DishLoader text="Your dish is getting ready..." subtext="Fetching freshly curated dishes and chef specials" />
        ) : foods.length === 0 ? (
          <div className="card shadow-xs border-0 rounded-4 text-center py-5 p-4 bg-white my-4">
            <div className="mx-auto text-muted mb-3 p-3 bg-light rounded-circle" style={{ width: "80px", height: "80px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className="bi bi-search fs-1 text-primary"></i>
            </div>
            <h4 className="fw-bold font-heading text-dark">No culinary matches found</h4>
            <p className="text-muted small mx-auto" style={{ maxWidth: "400px" }}>
              We couldn't find any dishes matching your current selection. Try resetting filters or exploring other categories.
            </p>
            <div>
              <button
                className="btn btn-crave-primary rounded-pill px-4"
                onClick={() => {
                  setSearchQuery("");
                  setIsVegOnly(false);
                  setSelectedCategory("All");
                  setSelectedRestaurantId("");
                  setSelectedRestaurantName("");
                  setSortOption("");
                }}
              >
                Reset All Filters
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="row g-4">
              {paginatedFoods.map((food, idx) => (
                <motion.div
                  key={food._id}
                  className="col-12 col-sm-6 col-lg-4 col-xl-3"
                  initial={{ opacity: 0, y: 18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.3, delay: Math.min(idx * 0.03, 0.25) }}
                >
                  <Card
                    name={food.name}
                    price={food.price}
                    image={food.image}
                    restaurantname={food.restaurantid?.name}
                    id={food._id}
                    isVeg={food.isVeg}
                    rating={food.rating}
                    isRestaurantActive={food.restaurantid?.isactive}
                  />
                </motion.div>
              ))}
            </div>
            <AnimatedPagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={foods.length}
              pageSize={pageSize}
              onPageChange={(page) => {
                setCurrentPage(page);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          </>
        )}
      </div>

      <AIChatWidget />
<Footer />
    </div>
  );
}
