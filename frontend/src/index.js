import React, { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { MotionConfig } from 'motion/react';
import './index.css';
import 'react-toastify/dist/ReactToastify.css';
import { ToastContainer } from 'react-toastify';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import LoginPage from './Pages/LoginPage';
import SigninPage from './Pages/SigninPage';
import Restaraunts from './Pages/Restaraunts';
import Foods from './Pages/Foods';
import RestaurantsView from './Pages/RestaurantsView';
import RestaurantAdmin from './Pages/RestaurantAdmin';
import DeliveryPerson from './Pages/DeliveryPerson';
import DeliveryPersonView from './Pages/DeliveryPersonView';
import UserProfile from './Pages/UserProfile';
import Cart from './Pages/Cart';
import Protectedroute from './Pages/Protectedroute';
import ProtectedrouteDelivery from './Pages/ProtectedrouteDelivery';
import ProtectedrouteRestaurant from './Pages/ProtectedrouteRestaurant';
import Orders from './Pages/Orders';
import LiveTracking from './Pages/LiveTracking';
import RestaurantOrder from './Pages/RestaurantOrder';
import Logout from './Pages/Logout';
import RestaurantLogout from './Pages/RestaurantLogout';
import DeliveryLogout from './Pages/DeliveryLogout';
import DeliveryOrders from './Pages/DeliveryOrders';
import AdminLogin from './Pages/AdminLogin';
import AdminDashboard from './Pages/AdminDashboard';
import ProtectedRouteAdmin from './Pages/ProductedRouteAdmin';
import NotFound from './Pages/NotFound';
import Navbar from './components/Navbar';
import AuthPromptModal from './components/AuthPromptModal';
import FlyToCartOverlay from './components/FlyToCartOverlay';
import CookieConsent from './components/CookieConsent';
import CraveDialog from './components/CraveDialog';
import { TopographyBackground } from './components/TopographyBackground';
import api from './config/api';

function KeepAlivePing() {
  useEffect(() => {
    const pingHealth = () => {
      api.get('/health').catch(() => {});
    };

    pingHealth();
    const intervalId = setInterval(pingHealth, 60000);

    return () => clearInterval(intervalId);
  }, []);

  return null;
}

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, search]);
  return null;
}

function GlobalTopography() {
  const location = useLocation();
  const isHome = location.pathname === "/";
  return (
    <TopographyBackground
      unifiedFixed
      fullProminence={isHome}
      lineColor="rgba(255, 82, 0, 0.85)"
      levels={16}
      speed={1.0}
      scale={1.05}
      peak={1.3}
      interactive
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 1,
        pointerEvents: "none",
      }}
    />
  );
}

function PersistentCustomerNavbar() {
  const { pathname } = useLocation();
  const customerRoutes = new Set([
    "/",
    "/login",
    "/user/login",
    "/signup",
    "/user/signup",
    "/restaurants",
    "/foods",
    "/user/update",
    "/user/cart",
    "/user/orders",
  ]);
  const showNavbar = customerRoutes.has(pathname) || pathname.startsWith("/orders/track/");
  return showNavbar ? <Navbar /> : null;
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <MotionConfig reducedMotion="user">
    <Router>
      <ScrollToTop />
      <KeepAlivePing />
      <GlobalTopography />
      <PersistentCustomerNavbar />
      <AuthPromptModal />
      <FlyToCartOverlay />
      <CookieConsent />
      <CraveDialog />
      <ToastContainer
        position="bottom-right"
        autoClose={3200}
        limit={4}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss={false}
        draggable
        pauseOnHover
        theme="light"
      />
    <Routes>
      {/* Public Customer Routes */}
      <Route exact path="/" element={<App />} />
      <Route exact path="/login" element={<LoginPage />} />
      <Route exact path="/user/login" element={<LoginPage />} />
      <Route exact path="/signup" element={<SigninPage />} />
      <Route exact path="/user/signup" element={<SigninPage />} />
      <Route exact path="/restaurants" element={<Restaraunts />} />
      <Route exact path="/foods" element={<Foods />} />
      <Route exact path="/logout" element={<Logout />} />

      {/* Protected Customer Routes */}
      <Route element={<Protectedroute />}>
        <Route exact path="/user/update" element={<UserProfile />} />
        <Route exact path="/user/cart" element={<Cart />} />
        <Route exact path="/user/orders" element={<Orders />} />
        <Route exact path="/orders/track/:orderId" element={<LiveTracking />} />
      </Route>

      {/* Restaurant Partner Routes */}
      <Route exact path="/restaurant/login" element={<RestaurantsView />} />
      <Route exact path="/restaurant/view" element={<RestaurantsView />} />
      <Route exact path="/restaurant/logout" element={<RestaurantLogout />} />
      <Route element={<ProtectedrouteRestaurant />}>
        <Route exact path="/restaurant/admin" element={<RestaurantAdmin />} />
        <Route exact path="/restaurant/admin/order" element={<RestaurantOrder />} />
      </Route>

      {/* Delivery Partner Routes */}
      <Route exact path="/delivery/login" element={<DeliveryPerson />} />
      <Route exact path="/delivery" element={<DeliveryPerson />} />
      <Route exact path="/delivery/logout" element={<DeliveryLogout />} />
      <Route element={<ProtectedrouteDelivery />}>
        <Route exact path="/delivery/view" element={<DeliveryPersonView />} />
        <Route exact path="/delivery/order" element={<DeliveryOrders />} />
      </Route>

      {/* Administration Routes */}
      <Route exact path="/admin" element={<AdminLogin />} />
      <Route exact path="/admin/login" element={<AdminLogin />} />
      <Route element={<ProtectedRouteAdmin />}>
        <Route exact path="/admin/dashboard" element={<AdminDashboard />} />
      </Route>

      {/* 404 Fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  </Router>
  </MotionConfig>
);

reportWebVitals();
