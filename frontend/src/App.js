import React, { useState } from "react";
import { motion } from "motion/react";
import Footer from "./components/Footer";
import { Link, useNavigate } from "react-router-dom";
import AIChatWidget from "./components/AIChatWidget";
import MotionCarousel from "./components/MotionCarousel";
import KobraCarousel from "./components/KobraCarousel";
import HeroFoodCardStack from "./components/HeroFoodCardStack";
import TiltedCard, { TiltedCardLayer } from "./components/TiltedCard";
import PartnerShowcaseSection from "./components/PartnerShowcaseSection";
import { GradientBackground } from "./components/GradientBackground";
import { LiquidButton } from "./components/LiquidButton";
import { CursorProvider, CursorContainer, Cursor, CursorFollow } from "./components/CustomCursor";
import { AnimatedAccordion } from "./components/AnimatedAccordion";
import { ScrollReveal, SPRING_SNAPPY } from "./components/MotionPrimitives";

export default function App() {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/foods?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate("/foods");
    }
  };

  const categories = [
    {
      name: "Biryani & Bowls",
      image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500&auto=format&fit=crop&q=60",
      query: "biryani",
    },
    {
      name: "Artisan Pizza",
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop&q=60",
      query: "pizza",
    },
    {
      name: "Craft Burgers",
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=60",
      query: "burger",
    },
    {
      name: "South Indian",
      image: "https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?w=500&auto=format&fit=crop&q=60",
      query: "dosa",
    },
    {
      name: "Desserts & Bakes",
      image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=500&auto=format&fit=crop&q=60",
      query: "cake",
    },
    {
      name: "Fresh Beverages",
      image: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=500&auto=format&fit=crop&q=60",
      query: "juice",
    },
    {
      name: "Tandoori & Kebabs",
      image: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=500&auto=format&fit=crop&q=60",
      query: "kebab",
    },
    {
      name: "Healthy Bowls",
      image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&auto=format&fit=crop&q=60",
      query: "salad",
    },
  ];

  const spotlightCollections = [
    {
      id: "spot-biryani",
      title: "Hyderabadi Dum Biryani",
      subtitle: "Paradise Biryani & Kebabs, Indiranagar",
      image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=900&auto=format&fit=crop&q=80",
      to: "/foods?category=Biryani",
    },
    {
      id: "spot-pizza",
      title: "Wood-Fired Margherita",
      subtitle: "Artisan Crust Kitchen, Koramangala",
      image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=900&auto=format&fit=crop&q=80",
      to: "/foods?category=Pizza",
    },
    {
      id: "spot-burger",
      title: "Double Smash Burger",
      subtitle: "Craft Grill House, HSR Layout",
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900&auto=format&fit=crop&q=80",
      to: "/foods?category=Burger",
    },
    {
      id: "spot-dosa",
      title: "Ghee Roast Masala Dosa",
      subtitle: "Saravana Bhavan, Jayanagar",
      image: "https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?w=900&auto=format&fit=crop&q=80",
      to: "/foods?search=dosa",
    },
    {
      id: "spot-dessert",
      title: "Belgian Chocolate Truffle",
      subtitle: "Sweet Bakehouse, MG Road",
      image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=900&auto=format&fit=crop&q=80",
      to: "/foods?category=Desserts",
    },
  ];

  return (
    <div className="min-vh-100 d-flex flex-column bg-white position-relative">
      {/* Section 1: Hero (Full Viewport extending behind floating Navbar with modern rounded bottom) */}
      <section
        className="position-relative overflow-hidden d-flex align-items-center pb-5 px-3"
        style={{
          minHeight: "100vh",
          paddingTop: "96px",
          borderBottomLeftRadius: "clamp(28px, 5vw, 48px)",
          borderBottomRightRadius: "clamp(28px, 5vw, 48px)",
          boxShadow: "0 20px 44px -16px rgba(255, 82, 0, 0.22)",
        }}
      >
        <GradientBackground variant="warm" style={{ zIndex: 0 }} />
        {/* Soft bottom feather so transition into white section is never harsh */}
        <div
          aria-hidden="true"
          className="position-absolute bottom-0 start-0 end-0"
          style={{
            height: "90px",
            background: "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.45) 100%)",
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
        {/* Ambient Pulsing Glow Orb */}
        <motion.div
          aria-hidden="true"
          className="position-absolute rounded-circle"
          style={{
            width: "420px",
            height: "420px",
            top: "-100px",
            right: "-80px",
            background: "radial-gradient(circle, rgba(255,82,0,0.14) 0%, rgba(255,122,0,0) 70%)",
            pointerEvents: "none",
          }}
          animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0.9, 0.6] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="container py-lg-4 position-relative" style={{ zIndex: 2 }}>
          <div className="row align-items-center g-5">
            {/* Left Hero Content */}
            <motion.div
              className="col-12 col-lg-6"
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <h1 className="display-4 fw-extrabold font-heading text-dark mb-3" style={{ lineHeight: 1.15 }}>
                Savor the Best Dishes <br />
                <span style={{ color: "var(--primary)" }}>Delivered in Minutes.</span>
              </h1>
              <p className="lead text-muted mb-4" style={{ maxWidth: "560px" }}>
                Explore thousands of chef-curated dishes and premium local restaurants.
                Fast delivery, live GPS tracking, and seamless checkout.
              </p>

              {/* Instant Search Bar */}
              <form
                onSubmit={handleSearchSubmit}
                className="d-flex align-items-center p-2 rounded-pill shadow-md mb-4"
                style={{
                  maxWidth: "540px",
                  backgroundColor: "rgba(255, 255, 255, 0.78)",
                  backdropFilter: "blur(14px)",
                  WebkitBackdropFilter: "blur(14px)",
                  border: "1px solid rgba(255, 82, 0, 0.22)",
                }}
              >
                <i className="bi bi-search text-primary fs-5 ms-3 me-2"></i>
                <input
                  type="text"
                  className="form-control border-0 shadow-none bg-transparent px-2 py-2"
                  placeholder="Search for biryani, burgers, pizza or cuisine..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ fontSize: "0.95rem", minWidth: 0 }}
                />
                <LiquidButton
                  type="submit"
                  hoverScale={1.03}
                  className="rounded-pill px-4 py-2 ms-2"
                  style={{
                    "--liquid-button-background-color": "#FF5200",
                    "--liquid-button-color": "#E04800",
                    color: "#FFFFFF",
                  }}
                >
                  Search
                </LiquidButton>
              </form>

              {/* Quick Tags */}
              <div className="d-flex flex-wrap align-items-center gap-2 text-dark small">
                <span className="fw-semibold">Popular Now:</span>
                {[
                  { label: "Biryani", to: "/foods?category=Biryani" },
                  { label: "Pizza", to: "/foods?category=Pizza" },
                  { label: "Burgers", to: "/foods?category=Burger" },
                ].map((tag) => (
                  <motion.button
                    key={tag.label}
                    type="button"
                    whileHover={{ scale: 1.06, y: -1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => navigate(tag.to)}
                    className="btn btn-sm rounded-pill px-3 py-1 text-dark fw-medium"
                    style={{
                      backgroundColor: "rgba(255, 255, 255, 0.65)",
                      backdropFilter: "blur(8px)",
                      border: "1px solid rgba(255, 82, 0, 0.18)",
                    }}
                  >
                    {tag.label}
                  </motion.button>
                ))}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.06, x: 2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate("/restaurants")}
                  className="btn btn-sm rounded-pill px-3 py-1 text-primary fw-semibold"
                  style={{
                    backgroundColor: "rgba(255, 255, 255, 0.72)",
                    backdropFilter: "blur(8px)",
                    border: "1px solid rgba(255, 82, 0, 0.28)",
                  }}
                >
                  Top Restaurants →
                </motion.button>
              </div>
            </motion.div>

            {/* Right Hero Draggable Stacked Food Cards */}
            <motion.div
              className="col-12 col-lg-6"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            >
              <HeroFoodCardStack />
            </motion.div>
          </div>
        </div>
      </section>

      {/* White-Themed Home Sections (2, 3, 4 & Transparent Footer) */}
      <div className="w-100 bg-white">
      {/* Section 2: Category Discovery Carousel + Quick Cravings (Full Viewport) */}
      <section
        className="container d-flex flex-column justify-content-center py-5 position-relative"
        style={{ minHeight: "100vh", zIndex: 2 }}
      >
        <div className="d-flex justify-content-between align-items-end mb-4">
          <div>
            <span className="text-primary fw-bold text-uppercase small" style={{ letterSpacing: "1px" }}>
              Inspiration For Your First Order
            </span>
            <h2 className="fw-bold font-heading text-dark mt-1 mb-0">What's on your mind?</h2>
          </div>
          <Link to="/foods" className="btn btn-sm btn-crave-secondary rounded-pill px-3 d-none d-sm-inline-flex">
            Explore All Dishes <i className="bi bi-arrow-right ms-1"></i>
          </Link>
        </div>

        <MotionCarousel
          items={categories}
          gap={20}
          autoPlay
          autoPlayInterval={4500}
          ariaLabel="Food Categories Carousel"
          renderItem={(cat) => (
            <motion.div
              whileHover={{ y: -6 }}
              whileTap={{ scale: 0.97 }}
              transition={SPRING_SNAPPY}
              className="h-100"
            >
              <Link
                to={`/foods?search=${encodeURIComponent(cat.query)}`}
                draggable={false}
                className="card h-100 border-0 bg-white shadow-sm rounded-4 overflow-hidden text-decoration-none d-flex flex-column"
              >
                <div className="position-relative overflow-hidden" style={{ height: "250px" }}>
                  <motion.img
                    src={cat.image}
                    alt={cat.name}
                    draggable={false}
                    className="w-100 h-100 object-fit-cover"
                    whileHover={{ scale: 1.08 }}
                    transition={SPRING_SNAPPY}
                    loading="lazy"
                  />
                  <div
                    className="position-absolute bottom-0 start-0 end-0 p-2"
                    style={{
                      background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(15,23,42,0.55) 100%)",
                    }}
                  />
                </div>
                <div className="card-body p-3 text-center d-flex flex-column justify-content-between flex-grow-1">
                  <h6 className="fw-bold text-dark mb-1 font-heading" style={{ fontSize: "1.05rem" }}>
                    {cat.name}
                  </h6>
                  <span className="small text-primary fw-semibold">
                    Explore Dishes <i className="bi bi-arrow-right ms-1"></i>
                  </span>
                </div>
              </Link>
            </motion.div>
          )}
        />

        {/* Quick Cravings & Offers Strip to balance viewport */}
        <div className="row g-3 mt-4">
          {[
            {
              title: "100% Pure Veg Picks",
              sub: "Fresh vegetarian kitchens",
              icon: "bi-leaf-fill",
              color: "text-success bg-success",
              to: "/foods?category=All",
            },
            {
              title: "50% OFF • WELCOME50",
              sub: "Up to ₹150 on first order",
              icon: "bi-tag-fill",
              color: "text-primary bg-primary",
              to: "/foods",
            },
            {
              title: "30-Min Express Delivery",
              sub: "Live GPS rider tracking",
              icon: "bi-lightning-charge-fill",
              color: "text-warning bg-warning",
              to: "/restaurants",
            },
            {
              title: "Top Rated Kitchens",
              sub: "4.5★+ verified partners",
              icon: "bi-award-fill",
              color: "text-info bg-info",
              to: "/restaurants",
            },
          ].map((item, idx) => (
            <motion.div
              key={item.title}
              className="col-12 col-sm-6 col-lg-3"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              whileHover={{ y: -4 }}
            >
              <Link
                to={item.to}
                className="card border-0 shadow-xs rounded-4 p-3 bg-white text-decoration-none d-flex flex-row align-items-center gap-3 h-100"
              >
                <div
                  className={`rounded-3 d-flex align-items-center justify-content-center flex-shrink-0 ${item.color} bg-opacity-10`}
                  style={{ width: "44px", height: "44px" }}
                >
                  <i className={`bi ${item.icon} fs-5`}></i>
                </div>
                <div className="overflow-hidden">
                  <div className="fw-bold font-heading text-dark small text-truncate">{item.title}</div>
                  <div className="text-muted text-truncate" style={{ fontSize: "12px" }}>{item.sub}</div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Section 3: Chef's Signature Spotlight Fanned Carousel (Full Viewport with Custom Cursor) */}
      <CursorProvider>
        <CursorContainer>
          <Cursor>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M4 2L20 11L12.5 13.5L9.5 21L4 2Z"
                fill="#FF5200"
                stroke="#FFFFFF"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          </Cursor>
          <CursorFollow>
            <span className="badge rounded-pill bg-dark text-white px-2 py-1 shadow-sm font-heading" style={{ fontSize: "11px" }}>
              Drag or Click
            </span>
          </CursorFollow>

          <section
            className="container d-flex flex-column justify-content-center py-5 overflow-hidden position-relative"
            style={{ minHeight: "100vh", zIndex: 2 }}
          >
            <div className="text-center mb-3">
              <span className="text-primary fw-bold text-uppercase small" style={{ letterSpacing: "1.2px" }}>
                Handpicked Curations
              </span>
              <h2 className="fw-bold font-heading text-dark mt-1 mb-0">Chef's Signature Spotlight</h2>
            </div>

            <KobraCarousel
              items={spotlightCollections}
              autoPlay
              autoPlayInterval={4500}
              ctaLabel="Explore"
              ariaLabel="Chef Signature Spotlight Carousel"
            />
          </section>
        </CursorContainer>
      </CursorProvider>

      {/* Section 4: Feature Showcase Cards (Full Viewport 100vh, Light Topography Theme) */}
      <section
        className="d-flex flex-column justify-content-center position-relative py-5 px-3"
        style={{
          minHeight: "100vh",
          backgroundColor: "transparent",
          zIndex: 2,
        }}
      >
        <div className="container py-4" style={{ maxWidth: "1080px" }}>
          <ScrollReveal>
            <div className="text-center mb-5">
              <span className="text-primary fw-bold text-uppercase small" style={{ letterSpacing: "1.4px" }}>
                Why CraveCart
              </span>
              <h2
                className="fw-bold font-heading text-dark mt-2 mb-3"
                style={{
                  fontSize: "clamp(2rem, 4.2vw, 3rem)",
                  letterSpacing: "-0.03em",
                  lineHeight: 1.1,
                }}
              >
                Crafted for Speed, Safety &amp; Convenience
              </h2>
              <p
                className="text-muted mx-auto mb-0"
                style={{
                  fontSize: "clamp(0.95rem, 1.5vw, 1.08rem)",
                  maxWidth: "560px",
                }}
              >
                Whatever you&apos;re in the mood for, CraveCart brings it hot, verified, and right on time.
              </p>
            </div>
          </ScrollReveal>

          <div className="row g-4">
            {[
              {
                icon: "bi-geo-alt-fill",
                badge: "Real-Time GPS",
                title: "Live Map Telemetry",
                desc: "Track your food order from kitchen preparation to rider pickup with high-precision live route updates.",
                image:
                  "https://images.unsplash.com/photo-1526367790999-0150786686a2?w=800&auto=format&fit=crop&q=80",
                tint: "linear-gradient(155deg, rgba(255, 82, 0, 0.52) 0%, rgba(15, 23, 42, 0.65) 55%, rgba(12, 12, 16, 0.94) 100%)",
              },
              {
                icon: "bi-shield-check",
                badge: "100% Hygienic",
                title: "Verified Kitchens",
                desc: "Every partner restaurant complies with strict food safety standards, tamper-evident sealing, and temperature checks.",
                image:
                  "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=80",
                tint: "linear-gradient(155deg, rgba(16, 185, 129, 0.45) 0%, rgba(15, 23, 42, 0.65) 55%, rgba(12, 12, 16, 0.94) 100%)",
              },
              {
                icon: "bi-wallet2",
                badge: "Instant Checkout",
                title: "Razorpay & UPI Instant",
                desc: "Seamless one-tap UPI, card, and COD payments with instant order confirmations and zero friction.",
                image:
                  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&auto=format&fit=crop&q=80",
                tint: "linear-gradient(155deg, rgba(245, 158, 11, 0.48) 0%, rgba(15, 23, 42, 0.66) 55%, rgba(12, 12, 16, 0.94) 100%)",
              },
            ].map((feat, idx) => (
              <div key={feat.title} className="col-12 col-sm-6 col-lg-4">
                <TiltedCard
                  imageSrc={feat.image}
                  altText={feat.title}
                  captionText={feat.badge}
                  containerWidth="100%"
                  containerHeight="clamp(370px, 48vh, 440px)"
                  imageWidth="100%"
                  imageHeight="clamp(370px, 48vh, 440px)"
                  rotateAmplitude={12}
                  scaleOnHover={1.04}
                  glare={0.5}
                  shadow={0.5}
                  radius={22}
                  introDelay={idx * 110}
                >
                  {/* Color-graded atmospheric overlay + bottom scrim */}
                  <div
                    aria-hidden="true"
                    className="position-absolute top-0 start-0 w-100 h-100"
                    style={{
                      background: feat.tint,
                      pointerEvents: "none",
                    }}
                  />

                  {/* Top-left floating badge */}
                  <TiltedCardLayer depth={22}>
                    <div className="p-4 d-flex align-items-center gap-2">
                      <span
                        className="d-inline-flex align-items-center justify-content-center rounded-circle text-white"
                        style={{
                          width: "26px",
                          height: "26px",
                          backgroundColor: "rgba(255, 255, 255, 0.22)",
                          backdropFilter: "blur(8px)",
                          fontSize: "13px",
                        }}
                      >
                        <i className={`bi ${feat.icon}`}></i>
                      </span>
                      <span
                        className="text-white fw-semibold"
                        style={{ fontSize: "0.8rem", letterSpacing: "0.02em", opacity: 0.94 }}
                      >
                        {feat.badge}
                      </span>
                    </div>
                  </TiltedCardLayer>

                  {/* Bottom floating title + description */}
                  <TiltedCardLayer depth={32}>
                    <div className="position-absolute bottom-0 start-0 end-0 p-4 text-start">
                      <h4
                        className="fw-bold font-heading text-white mb-2"
                        style={{ fontSize: "1.32rem", letterSpacing: "-0.02em" }}
                      >
                        {feat.title}
                      </h4>
                      <p
                        className="mb-0"
                        style={{
                          color: "rgba(255, 255, 255, 0.86)",
                          fontSize: "0.88rem",
                          lineHeight: 1.55,
                        }}
                      >
                        {feat.desc}
                      </p>
                    </div>
                  </TiltedCardLayer>
                </TiltedCard>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: Partner Banners (Full Viewport 100vh) */}
      <div className="d-flex flex-column justify-content-between position-relative" style={{ zIndex: 2 }}>

      <PartnerShowcaseSection />

      {/* Section 6: Interactive FAQ Accordion (Full Viewport 100vh) */}
      <section
        className="container d-flex flex-column justify-content-center py-5"
        style={{ minHeight: "100vh" }}
      >
        <div className="mx-auto w-100" style={{ maxWidth: "820px" }}>
          <ScrollReveal>
            <div className="text-center mb-4">
              <span className="text-primary fw-bold text-uppercase small" style={{ letterSpacing: "1.2px" }}>
                Quick Answers
              </span>
              <h2
                className="fw-bold font-heading text-dark mt-2 mb-2"
                style={{ fontSize: "clamp(1.85rem, 3.8vw, 2.7rem)", letterSpacing: "-0.025em" }}
              >
                Frequently Asked Questions
              </h2>
              <p className="text-muted mx-auto mb-0" style={{ maxWidth: "520px", fontSize: "0.95rem" }}>
                Everything you need to know about ordering, live tracking, payments, and partnering with CraveCart.
              </p>
            </div>
          </ScrollReveal>

          <AnimatedAccordion
            defaultOpenId="faq-1"
            items={[
              {
                id: "faq-1",
                title: "How does live GPS order tracking work?",
                content:
                  "Once a restaurant accepts your order, our autonomous dispatch system assigns the nearest available delivery partner. You can watch your kitchen pipeline and live map coordinates update in real time from preparation to doorstep.",
              },
              {
                id: "faq-2",
                title: "Can I cancel an order after placing it?",
                content:
                  "Yes! Orders can be cancelled with a full instant refund anytime before the restaurant kitchen accepts and begins preparation.",
              },
              {
                id: "faq-3",
                title: "What payment methods & promo codes are supported?",
                content:
                  "CraveCart supports Razorpay (UPI, Credit/Debit Cards, NetBanking) and Cash on Delivery. Try WELCOME50 for 50% off up to ₹150 on your first order!",
              },
              {
                id: "faq-4",
                title: "How fast is the average delivery time?",
                content:
                  "Most orders are freshly prepared and delivered within 25 to 35 minutes, depending on kitchen prep time and your distance from the restaurant.",
              },
              {
                id: "faq-5",
                title: "How does CraveCart ensure food safety and hygiene?",
                content:
                  "Every partner kitchen undergoes strict hygiene verification, uses tamper-evident packaging seals, and hands over orders using a secure delivery OTP verification step.",
              },
              {
                id: "faq-6",
                title: "How can restaurants or delivery riders join CraveCart?",
                content:
                  "Restaurants can sign up via the Merchant Portal to access our Kitchen Display System (KDS) and menu manager, while riders can join through the Delivery Partner portal for flexible shifts and instant trip payouts.",
              },
            ]}
          />
        </div>
      </section>

      {/* Floating AI Concierge */}
      <AIChatWidget />

      {/* Footer */}
      <Footer />
      </div>
      </div>
    </div>
  );
}
