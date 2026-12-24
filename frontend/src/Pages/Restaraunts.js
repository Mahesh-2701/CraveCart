import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import Footer from "../components/Footer";
import DishLoader from "../components/DishLoader";
import AnimatedPagination from "../components/AnimatedPagination";
import api, { getImageUrl } from "../config/api";
import CardRestaurant from "../components/CardRestaurant";
import ShowcaseCarousel from "../components/ShowcaseCarousel";
import AIChatWidget from "../components/AIChatWidget";
import { ToastContainer } from "react-toastify";
import { SPRING_SNAPPY } from "../components/MotionPrimitives";

export default function Restaurant() {
  const [restaurants, setRestaurants] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState("All");
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 9;

  const cities = ["All", "Bangalore", "Mumbai", "Delhi", "Chennai", "Hyderabad"];

  useEffect(() => {
    api
      .get("/user/restaurant")
      .then((res) => {
        setRestaurants(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching restaurants:", err);
        setLoading(false);
      });
  }, []);

  const filteredRestaurants = restaurants.filter((rest) => {
    const matchesSearch =
      rest.name.toLowerCase().includes(search.toLowerCase()) ||
      (rest.cuisine && rest.cuisine.toLowerCase().includes(search.toLowerCase())) ||
      (rest.address && rest.address.toLowerCase().includes(search.toLowerCase()));

    const matchesCity =
      selectedCity === "All" ||
      (rest.city && rest.city.toLowerCase() === selectedCity.toLowerCase());

    return matchesSearch && matchesCity;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedCity]);

  const totalPages = Math.max(1, Math.ceil(filteredRestaurants.length / pageSize));
  const paginatedRestaurants = filteredRestaurants.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="bg-light min-vh-100 d-flex flex-column">
      <section className="container py-4 flex-grow-1">
        {/* Header and Search */}
        <motion.div
          className="row align-items-center mb-4 g-3"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="col-lg-6">
            <span className="badge rounded-pill bg-primary bg-opacity-10 text-primary px-3 py-1 fw-bold small">
              VERIFIED KITCHENS
            </span>
            <h2 className="fw-bold font-heading text-dark mt-1 mb-1">Top Restaurants Near You</h2>
            <p className="text-muted small mb-0">Browse kitchens and discover your next favorite meal</p>
          </div>
          <div className="col-lg-6">
            <div className="crave-search-bar bg-white rounded-pill shadow-xs border p-1">
              <i className="bi bi-search"></i>
              <input
                className="form-control border-0 shadow-none bg-transparent"
                type="search"
                placeholder="Search by restaurant name, cuisine, area..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  className="btn btn-sm text-muted border-0 me-2"
                  onClick={() => setSearch("")}
                  aria-label="Clear Search"
                >
                  <i className="bi bi-x-lg"></i>
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Featured Restaurants Showcase Carousel */}
        {!loading && !search && selectedCity === "All" && restaurants.filter((r) => r.isactive).length > 0 && (
          <div className="mb-4">
            <ShowcaseCarousel
              height="clamp(200px, 34vw, 260px)"
              ctaLabel="Explore Menu"
              ariaLabel="Featured Restaurants Carousel"
              items={restaurants
                .filter((r) => r.isactive)
                .slice(0, 5)
                .map((r) => ({
                  id: r._id,
                  badge: `★ ${r.rating || 4.3} • ${r.cuisine || "Multi-Cuisine"}`,
                  title: r.name,
                  subtitle: `${r.address || "Local Kitchen"}, ${r.city || "Bangalore"}`,
                  image: getImageUrl(r.image, "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=900"),
                  to: `/foods?restaurantId=${encodeURIComponent(r._id)}&restaurantName=${encodeURIComponent(r.name)}`,
                }))}
            />
          </div>
        )}

        {/* City Filter Chips with shared layoutId */}
        <div className="crave-no-scrollbar d-flex flex-nowrap flex-md-wrap overflow-x-auto gap-2 mb-4 pb-1">
          {cities.map((city) => {
            const isSelected = selectedCity === city;
            return (
              <button
                key={city}
                className={`btn btn-sm rounded-pill px-3 font-heading fw-semibold d-inline-flex align-items-center gap-1 position-relative border-0 flex-shrink-0 ${
                  isSelected ? "text-white" : "btn-crave-secondary"
                }`}
                onClick={() => setSelectedCity(city)}
                style={{ zIndex: 1 }}
              >
                {isSelected && (
                  <motion.span
                    layoutId="cityFilterPill"
                    transition={SPRING_SNAPPY}
                    className="position-absolute top-0 start-0 w-100 h-100 rounded-pill"
                    style={{
                      background: "linear-gradient(135deg, #FF5200 0%, #FF7A00 100%)",
                      zIndex: -1,
                    }}
                  />
                )}
                <i className="bi bi-geo-alt" style={{ fontSize: "12px" }}></i>
                <span>{city}</span>
              </button>
            );
          })}
        </div>

        {/* Restaurant List */}
        {loading ? (
          <DishLoader text="Preparing top kitchens near you..." subtext="Discovering verified local restaurants" />
        ) : filteredRestaurants.length === 0 ? (
          <div className="card shadow-xs border-0 rounded-4 text-center py-5 p-4 bg-white my-4">
            <div className="mx-auto text-muted mb-3 p-3 bg-light rounded-circle" style={{ width: "80px", height: "80px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className="bi bi-shop fs-1 text-primary"></i>
            </div>
            <h4 className="fw-bold font-heading text-dark">No restaurants found</h4>
            <p className="text-muted small mx-auto" style={{ maxWidth: "400px" }}>
              We couldn't find matches for "{search}". Try searching for another restaurant or clearing filters.
            </p>
            <div>
              <button
                className="btn btn-crave-primary rounded-pill px-4"
                onClick={() => {
                  setSearch("");
                  setSelectedCity("All");
                }}
              >
                Clear Search
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="row g-4">
              {paginatedRestaurants.map((val, idx) => (
                <motion.div
                  key={val._id}
                  className="col-12 col-sm-6 col-lg-4"
                  initial={{ opacity: 0, y: 18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.3, delay: Math.min(idx * 0.035, 0.25) }}
                >
                  <CardRestaurant
                    id={val._id}
                    name={val.name}
                    image={val.image}
                    address={val.address}
                    phonenumber={val.phonenumber}
                    available={val.isactive}
                    cuisine={val.cuisine}
                    rating={val.rating || 4.3}
                    deliveryTimeMinutes={val.deliveryTimeMinutes || 30}
                  />
                </motion.div>
              ))}
            </div>
            <AnimatedPagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredRestaurants.length}
              pageSize={pageSize}
              onPageChange={(page) => {
                setCurrentPage(page);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          </>
        )}
      </section>

      <AIChatWidget />
<Footer />
    </div>
  );
}
