const express = require("express");
require("dotenv").config();
const userSchema = require("../../Models/UserSchema");
const menuSchema = require("../../Models/Menuitems");
const restSchema = require("../../Models/RestaurantSchema");
const cartSchema = require("../../Models/CartSchema");
const deliverySchema = require("../../Models/Deliveryperson");
const orderSchema = require("../../Models/OrderSchema");
const couponModel = require("../../Models/CouponSchema");
const adminSchema = require("../../Models/Admin");
const { signToken } = require("../../config/auth.config");
const { authenticate, enforceOwnership } = require("../../middleware/auth.middleware");
const { sendOrderConfirmation } = require("../../services/email.service");

const userrouter = express.Router();
userrouter.use(express.json());

// Public health / validation check
userrouter.get("/home", (req, res) => {
  res.status(200).json({ message: "validation sucess" });
});

/**
 * User Registration
 */
userrouter.post("/signin", async (req, res) => {
  let user = { ...req.body };

  try {
    const existing = await userSchema.findOne({ email: user.email });
    if (existing) {
      return res.status(400).json({ message: "Email Already Exists. Please login instead." });
    }
    const createdUser = await userSchema.create({ ...user });
    const token = signToken({ email: createdUser.email, id: createdUser._id, role: createdUser.role || "user" });
    return res.status(200).json({
      message: "Signin Success",
      token,
      id: createdUser._id,
      email: createdUser.email,
      name: createdUser.name,
      role: createdUser.role || "user",
    });
  } catch (err) {
    console.error("User signin error:", err.message);
    return res.status(500).json({ message: "Registration Failed: " + err.message });
  }
});

/**
 * User Login
 */
userrouter.post("/login", async (req, res) => {
  const enteredemail = (req.body.email || "").trim().toLowerCase();
  const enteredpassword = req.body.password;

  if (!enteredemail || !enteredpassword) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  try {
    const result = await userSchema.findOne({ email: enteredemail });

    if (result) {
      const comparingpassword = await result.comparepassword(enteredpassword);

      if (comparingpassword) {
        const token = signToken({
          email: result.email,
          id: result._id,
          role: result.role || "user",
        });

        return res.status(200).json({
          message: "Login Success",
          token: token,
          email: result.email,
          id: result._id,
          name: result.name,
          address: result.address,
          role: result.role || "user",
        });
      } else {
        return res.status(400).json({ message: "Invalid Password" });
      }
    } else {
      // Check if user is trying to log in with an Admin, Restaurant, or Delivery account
      const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:3000";
      const isAdmin = await adminSchema.findOne({ email: enteredemail });
      if (isAdmin) {
        return res.status(400).json({
          message: `This is an Admin account. Please log in at ${clientOrigin}/admin`,
        });
      }
      const isRest = await restSchema.findOne({ email: enteredemail });
      if (isRest) {
        return res.status(400).json({
          message: `This is a Restaurant partner account. Please log in at ${clientOrigin}/restaurant/login`,
        });
      }
      const isDelivery = await deliverySchema.findOne({ email: enteredemail });
      if (isDelivery) {
        return res.status(400).json({
          message: `This is a Delivery partner account. Please log in at ${clientOrigin}/delivery/login`,
        });
      }
      return res.status(400).json({ message: "Invalid Email Credentials" });
    }
  } catch (err) {
    return res.status(400).json({ message: "Server Error : " + err.message });
  }
});

/**
 * Search & Discovery: Foods with Rich Filters
 */
userrouter.get("/foods", async (req, res) => {
  const { search, cuisine, isVeg, sort, category, minPrice, maxPrice, restaurantId, includeUnavailable } = req.query;

  try {
    const query = {};

    if (includeUnavailable !== "true") {
      query.isAvailable = { $ne: false };
    }

    if (restaurantId && restaurantId.trim()) {
      query.restaurantid = restaurantId.trim();
    }

    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), "i");
      query.$or = [{ name: searchRegex }, { description: searchRegex }, { cuisine: searchRegex }, { category: searchRegex }];
    }

    if (isVeg === "true") {
      query.isVeg = true;
    }

    if (cuisine && cuisine.trim()) {
      query.cuisine = new RegExp(cuisine.trim(), "i");
    }

    if (category && category.trim()) {
      query.category = new RegExp(category.trim(), "i");
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    let sortOptions = {};
    if (sort === "price_asc") sortOptions.price = 1;
    else if (sort === "price_desc") sortOptions.price = -1;
    else if (sort === "rating") sortOptions.rating = -1;

    let result = await menuSchema.find(query).populate("restaurantid").sort(sortOptions);

    // Prioritize foods from currently active / open restaurants
    result.sort((a, b) => {
      const aActive = Boolean(a.restaurantid && a.restaurantid.isactive);
      const bActive = Boolean(b.restaurantid && b.restaurantid.isactive);
      if (aActive && !bActive) return -1;
      if (!aActive && bActive) return 1;
      return 0;
    });

    return res.status(200).json(result);
  } catch (err) {
    console.error("Foods fetch error:", err.message);
    return res.status(500).json({ message: "Server Error fetching dishes: " + err.message });
  }
});

/**
 * Search & Discovery: Restaurants
 */
userrouter.get("/restaurant", async (req, res) => {
  const { search, city, cuisine } = req.query;

  try {
    const query = {};
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), "i");
      query.$or = [{ name: searchRegex }, { address: searchRegex }, { cuisine: searchRegex }];
    }
    if (city && city.trim()) {
      query.city = new RegExp(city.trim(), "i");
    }
    if (cuisine && cuisine.trim()) {
      query.cuisine = new RegExp(cuisine.trim(), "i");
    }

    let result = await restSchema.find(query);
    // Sort active restaurants first
    result.sort((a, b) => (b.isactive ? 1 : 0) - (a.isactive ? 1 : 0));
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({ message: "Server Error: " + err.message });
  }
});

/**
 * Get User Profile
 */
userrouter.get("/view/:id", authenticate, enforceOwnership("id"), async (req, res) => {
  const userid = req.params.id;

  try {
    const result = await userSchema.findById(userid).select("-password");
    if (!result) return res.status(404).json({ message: "User not found" });
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({ message: "Server Error : " + err.message });
  }
});

/**
 * Update User Details (Whitelisted fields prevent privilege escalation)
 */
userrouter.put("/update/:id", authenticate, enforceOwnership("id"), async (req, res) => {
  const userid = req.params.id;
  const allowedFields = ["name", "phonenumber", "address", "city", "pincode"];
  const userUpdates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      userUpdates[field] = req.body[field];
    }
  }
  if (typeof req.body.password === "string" && req.body.password.trim().length > 0) {
    userUpdates.password = req.body.password.trim();
  }

  try {
    await userSchema.findByIdAndUpdate(userid, userUpdates, { runValidators: true });
    return res.status(200).json({ message: "Update Success Please Login to Continue" });
  } catch (err) {
    return res.status(500).json({ message: "Error Try Again Later : " + err.message });
  }
});

/**
 * Add Item to Cart
 */
userrouter.post("/addtocart", authenticate, async (req, res) => {
  const targetUserId = req.body.userid || req.user.id;
  const { menuid } = req.body;
  const qtyToAdd = Math.max(1, parseInt(req.body.quantity, 10) || 1);

  if (targetUserId.toString() !== req.user.id.toString() && req.user.role !== "admin") {
    return res.status(403).json({ message: "Forbidden: Cannot modify another user's cart." });
  }

  if (!menuid) {
    return res.status(400).json({ message: "Menu item ID is required." });
  }

  try {
    const dbItem = await menuSchema.findById(menuid);
    if (!dbItem) {
      return res.status(404).json({ message: "Menu item not found." });
    }
    if (dbItem.isAvailable === false) {
      return res.status(400).json({ message: `${dbItem.name} is currently unavailable.` });
    }

    // Check if this item is already in user's cart; if so, increment quantity
    const existingCartItem = await cartSchema.findOne({ userid: targetUserId, menuid });
    if (existingCartItem) {
      existingCartItem.quantity = (existingCartItem.quantity || 1) + qtyToAdd;
      existingCartItem.price = dbItem.price;
      await existingCartItem.save();
      return res.status(200).json({ message: "Item quantity updated in Cart", cartItem: existingCartItem });
    }

    const created = await cartSchema.create({
      userid: targetUserId,
      menuid,
      price: dbItem.price,
      quantity: qtyToAdd,
    });
    return res.status(200).json({ message: "Item Added to Cart", cartItem: created });
  } catch (err) {
    return res.status(500).json({ message: "Network Error " + err.message });
  }
});

/**
 * Update Cart Item Quantity
 */
userrouter.patch("/cart/:id", authenticate, async (req, res) => {
  const cartItemId = req.params.id;
  const quantity = parseInt(req.body.quantity, 10);

  if (!quantity || quantity < 1) {
    return res.status(400).json({ message: "Quantity must be at least 1." });
  }

  try {
    const cartItem = await cartSchema.findById(cartItemId);
    if (!cartItem) {
      return res.status(404).json({ message: "Cart item not found." });
    }

    if (cartItem.userid.toString() !== req.user.id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden: You do not own this cart item." });
    }

    cartItem.quantity = quantity;
    await cartItem.save();
    return res.status(200).json({ message: "Cart quantity updated", cartItem });
  } catch (err) {
    return res.status(500).json({ message: "Server Error : " + err.message });
  }
});

/**
 * Cart Display
 */
userrouter.get("/cartdisplay/:id", authenticate, enforceOwnership("id"), async (req, res) => {
  const userid = req.params.id;

  try {
    const result = await cartSchema
      .find({ userid: userid })
      .populate("userid", "-password")
      .populate({ path: "menuid", populate: { path: "restaurantid", select: "name address coordinates isactive" } });
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({ message: "Server Error : " + err.message });
  }
});

/**
 * Delete Item from Cart
 */
userrouter.delete("/cartdelete/:id", authenticate, async (req, res) => {
  const deleteid = req.params.id;

  try {
    const cartItem = await cartSchema.findById(deleteid);
    if (!cartItem) {
      return res.status(404).json({ message: "Cart item not found." });
    }
    if (cartItem.userid.toString() !== req.user.id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden: You do not own this cart item." });
    }
    await cartSchema.deleteOne({ _id: deleteid });
    return res.status(200).json({ message: "Item Deleted" });
  } catch (err) {
    return res.status(500).json({ message: "Server Error : " + err.message });
  }
});

/**
 * Refresh / Clear Cart after ordering
 */
userrouter.delete("/cartrefresh/:id", authenticate, enforceOwnership("id"), async (req, res) => {
  const userid = req.params.id;

  try {
    await cartSchema.deleteMany({ userid: userid });
    return res.status(200).json({ message: "Cart Items Refreshed Continue Shopping" });
  } catch (err) {
    return res.status(500).json({ message: "Server Error : " + err.message });
  }
});

/**
 * Place Order (Supports single items and multi-item orders)
 */
userrouter.post("/order/:id", authenticate, enforceOwnership("id"), async (req, res) => {
  const userid = req.params.id;

  if (!req.body.address || !String(req.body.address).trim()) {
    return res.status(400).json({ message: "Delivery address is required." });
  }

  try {
    // 1. Authoritative pricing calculation & restaurant discovery
    let calculatedSubtotal = 0;
    const items = req.body.items || [];
    if (items.length === 0 && !req.body.menuid) {
      return res.status(400).json({ message: "Order must contain at least one menu item." });
    }
    let detectedRestaurantId = null;
    let detectedRestCoordinates = { lat: 12.9784, lng: 77.6408 };

    if (items.length > 0) {
      for (const it of items) {
        const m = await menuSchema.findById(it.menuid).populate("restaurantid");
        if (m) {
          calculatedSubtotal += m.price * (it.quantity || 1);
          if (!detectedRestaurantId && m.restaurantid) {
            detectedRestaurantId = m.restaurantid._id || m.restaurantid;
            if (m.restaurantid.coordinates) {
              detectedRestCoordinates = m.restaurantid.coordinates;
            }
          }
        }
      }
    } else if (req.body.menuid) {
      const m = await menuSchema.findById(req.body.menuid).populate("restaurantid");
      calculatedSubtotal = (m ? m.price : req.body.price) * (req.body.quantity || 1);
      if (m && m.restaurantid) {
        detectedRestaurantId = m.restaurantid._id || m.restaurantid;
        if (m.restaurantid.coordinates) {
          detectedRestCoordinates = m.restaurantid.coordinates;
        }
      }
    }

    const deliveryFee = 60;
    let discountAmount = 0;

    if (req.body.couponCode) {
      const coupon = await couponModel.findOne({ code: req.body.couponCode.trim().toUpperCase() });
      if (coupon) {
        const evalResult = coupon.calculateDiscount(calculatedSubtotal);
        if (evalResult.valid) {
          discountAmount = evalResult.discountAmount;
          coupon.usedCount = (coupon.usedCount || 0) + 1;
          await coupon.save();
        }
      }
    }

    const finalTotal = Math.max(0, calculatedSubtotal + deliveryFee - discountAmount);

    // Initial state: PLACED order, delivery NOT_REQUESTED, no rider assigned yet
    const orderData = {
      userid,
      menuid: req.body.menuid || (items[0] && items[0].menuid),
      price: req.body.price || calculatedSubtotal,
      quantity: req.body.quantity || 1,
      items: items.length > 0 ? items : undefined,
      subtotal: calculatedSubtotal,
      deliveryFee,
      discountAmount,
      couponCode: req.body.couponCode || null,
      totalAmount: finalTotal,
      paymentmethod: req.body.paymentmethod || "COD",
      paymentStatus: "Pending",
      address: req.body.address,
      restaurantId: detectedRestaurantId,
      restaurantCoordinates: detectedRestCoordinates,
      customerCoordinates: req.body.coordinates || { lat: 12.9345, lng: 77.6256 },
      // Strict decoupling: Delivery is NOT requested or assigned until restaurant accepts!
      deliverypersonid: null,
      orderStatus: "PLACED",
      status: "Placed",
      deliveryStatus: "NOT_REQUESTED",
      deliveryLocation: {
        lat: detectedRestCoordinates.lat,
        lng: detectedRestCoordinates.lng,
        updatedAt: new Date(),
      },
      statusHistory: [
        {
          status: "Placed",
          timestamp: new Date(),
          comment: "Order placed by customer. Waiting for kitchen acceptance.",
          updatedBy: "customer",
        },
      ],
      deliveryTimeline: [
        {
          status: "NOT_REQUESTED",
          timestamp: new Date(),
          comment: "Delivery not yet requested. Awaiting restaurant acceptance.",
          updatedBy: "system",
        },
      ],
    };

    const newOrder = await orderSchema.create(orderData);
    const populatedOrder = await orderSchema
      .findById(newOrder._id)
      .populate("userid", "-password")
      .populate({ path: "menuid", populate: { path: "restaurantid" } })
      .populate("restaurantId");

    const restaurantId = detectedRestaurantId || populatedOrder?.menuid?.restaurantid?._id;

    // Scoped Real-time Events
    if (req.io) {
      if (restaurantId) {
        req.io.to(`restaurant_${restaurantId}`).emit("newKitchenOrder", populatedOrder);
        req.io.to(`restaurant_${restaurantId}`).emit("updatingRestOrder", [populatedOrder]);
      }
      req.io.to(`user_${userid}`).emit("orderPlaced", populatedOrder);
    }

    // Trigger transactional order confirmation email
    const userDoc = await userSchema.findById(userid);
    sendOrderConfirmation(populatedOrder, userDoc);

    return res.status(200).json({
      message: "Order placed successfully! Waiting for kitchen acceptance.",
      orderId: newOrder._id,
      order: populatedOrder,
    });
  } catch (err) {
    console.error("Order placement error:", err.message);
    return res.status(500).json({ message: "Server Error Try Again Later: " + err.message });
  }
});

/**
 * Customer Order Cancellation (Only allowed before restaurant accepts)
 */
userrouter.post("/order/cancel/:orderId", authenticate, async (req, res) => {
  const { orderId } = req.params;
  const reason = req.body?.reason || "Cancelled by customer";

  try {
    const order = await orderSchema.findById(orderId);
    if (!order) return res.status(404).json({ message: "Order not found." });

    if (order.userid?.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden: You do not own this order." });
    }

    if (order.orderStatus !== "PLACED") {
      return res.status(400).json({
        message: `Order cannot be cancelled because the kitchen has already accepted it (Current Status: ${order.orderStatus}). Please contact support.`,
      });
    }

    const now = new Date();
    order.orderStatus = "CANCELLED";
    order.status = "Cancelled";
    order.deliveryStatus = "CANCELLED";
    order.rejectionReason = reason;

    if (order.paymentmethod === "Online" && order.paymentStatus === "Paid") {
      order.paymentStatus = "Refunded";
    }

    if (!order.statusHistory) order.statusHistory = [];
    order.statusHistory.push({
      status: "Cancelled",
      timestamp: now,
      comment: `Order cancelled by customer before restaurant acceptance: ${reason}`,
      updatedBy: "customer",
    });

    if (!order.deliveryTimeline) order.deliveryTimeline = [];
    order.deliveryTimeline.push({
      status: "CANCELLED",
      timestamp: now,
      comment: "Delivery request cancelled.",
      updatedBy: "customer",
    });

    await order.save();

    if (order.couponCode) {
      await couponModel
        .updateOne({ code: order.couponCode, usedCount: { $gt: 0 } }, { $inc: { usedCount: -1 } })
        .catch(() => {});
    }

    if (req.io) {
      req.io.to(`order_${orderId}`).emit("order:cancelled", { orderId, reason });
      if (order.restaurantId) {
        req.io.to(`restaurant_${order.restaurantId}`).emit("order:cancelled", { orderId, reason });
      }
    }

    return res.status(200).json({
      message: "Order cancelled successfully.",
      order,
    });
  } catch (err) {
    console.error("Cancel order error:", err.message, err.stack);
    return res.status(500).json({ message: "Failed to cancel order: " + err.message });
  }
});

/**
 * Display User Order History
 */
userrouter.get("/orders/:id", authenticate, enforceOwnership("id"), async (req, res) => {
  const userid = req.params.id;

  try {
    const result = await orderSchema
      .find({ userid: userid })
      .populate("userid", "-password")
      .populate("restaurantId", "name address image")
      .populate({ path: "menuid", populate: { path: "restaurantid", select: "name address image" } })
      .populate("deliverypersonid")
      .sort({ createdAt: -1 });

    return res.status(200).json(result);
  } catch (err) {
    return res.status(400).json({ message: "Server Error " + err.message });
  }
});

/**
 * Live Delivery Tracking Detail for Single Order
 */
userrouter.get("/order-tracking/:orderId", authenticate, async (req, res) => {
  const { orderId } = req.params;

  try {
    const order = await orderSchema
      .findById(orderId)
      .populate("userid", "name email phonenumber address")
      .populate("restaurantId", "name address coordinates image")
      .populate({ path: "menuid", populate: { path: "restaurantid", select: "name address coordinates image" } })
      .populate("deliverypersonid", "name phonenumber vehicleType rating");

    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    // Authorization: User must own the order or be an Admin, Restaurant owner, or Delivery partner
    const isOwner = order.userid?._id?.toString() === req.user.id || order.userid?.toString() === req.user.id;
    const isDelivery = order.deliverypersonid?._id?.toString() === req.user.id || order.deliverypersonid?.toString() === req.user.id;
    const isRest =
      order.menuid?.restaurantid?._id?.toString() === req.user.id ||
      order.restaurantId?._id?.toString() === req.user.id ||
      order.restaurantId?.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isDelivery && !isRest && !isAdmin) {
      return res.status(403).json({ message: "Forbidden: Not authorized to view tracking for this order." });
    }

    const restData = order.restaurantId || order.menuid?.restaurantid;

    return res.status(200).json({
      orderId: order._id,
      orderStatus: order.orderStatus || "PLACED",
      deliveryStatus: order.deliveryStatus || "NOT_REQUESTED",
      status: order.status,
      statusHistory: order.statusHistory,
      deliveryTimeline: order.deliveryTimeline,
      deliveryLocation: order.deliveryLocation,
      customerCoordinates: order.customerCoordinates,
      restaurantCoordinates: order.restaurantCoordinates || restData?.coordinates,
      estimatedDeliveryMinutes: order.estimatedDeliveryMinutes,
      isSimulated: order.isSimulated,
      address: order.address,
      paymentmethod: order.paymentmethod,
      totalAmount: order.totalAmount || order.price,
      restaurant: restData,
      deliveryPerson: order.deliverypersonid,
      item: order.menuid,
      deliveryOtp: isOwner || isAdmin ? order.deliveryOtp : undefined,
      rejectionReason: order.rejectionReason,
    });
  } catch (err) {
    return res.status(500).json({ message: "Error fetching tracking data: " + err.message });
  }
});

/**
 * Helper: Find or create OAuth user and issue CraveCart JWT
 */
async function upsertOAuthUser({ provider, providerId, email, name, avatar }) {
  const normalizedEmail = email.trim().toLowerCase();
  let user = await userSchema.findOne({ email: normalizedEmail });

  if (!user) {
    const crypto = require("crypto");
    const randomPassword = crypto.randomBytes(24).toString("hex");
    user = await userSchema.create({
      name: name || normalizedEmail.split("@")[0],
      email: normalizedEmail,
      password: randomPassword,
      role: "user",
      authProvider: provider,
      providerId: providerId ? String(providerId) : null,
      avatar: avatar || null,
    });
  } else if (!user.providerId && providerId) {
    user.authProvider = provider;
    user.providerId = String(providerId);
    if (avatar) user.avatar = avatar;
    await user.save();
  }

  const token = signToken({
    email: user.email,
    id: user._id,
    role: user.role || "user",
  });

  return { user, token };
}

/**
 * Check configured OAuth providers
 */
userrouter.get("/auth/providers", (req, res) => {
  return res.status(200).json({
    google: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    github: Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET),
  });
});

/**
 * Google OAuth 2.0 Redirect
 */
userrouter.get("/auth/google", (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const callbackBase = process.env.OAUTH_CALLBACK_BASE_URL || `${req.protocol}://${req.get("host")}`;
  const frontendUrl = process.env.CLIENT_ORIGIN || "http://localhost:3000";

  if (!clientId || !process.env.GOOGLE_CLIENT_SECRET) {
    return res.redirect(`${frontendUrl}/user/login?oauthError=${encodeURIComponent("Google OAuth client keys not configured. Using quick sandbox sign-in instead.")}`);
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `${callbackBase}/user/auth/google/callback`,
    response_type: "code",
    scope: "openid email profile",
    access_type: "offline",
    prompt: "select_account",
  });

  return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

/**
 * Google OAuth 2.0 Callback
 */
userrouter.get("/auth/google/callback", async (req, res) => {
  const { code, error } = req.query;
  const frontendUrl = process.env.CLIENT_ORIGIN || "http://localhost:3000";
  const callbackBase = process.env.OAUTH_CALLBACK_BASE_URL || `${req.protocol}://${req.get("host")}`;

  if (error || !code) {
    return res.redirect(`${frontendUrl}/user/login?oauthError=${encodeURIComponent("Google sign-in was cancelled.")}`);
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: `${callbackBase}/user/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });
    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      throw new Error("Failed to obtain Google access token");
    }

    const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const profile = await profileRes.json();
    if (!profile.email) {
      throw new Error("Google account did not return an email address");
    }

    const { user, token } = await upsertOAuthUser({
      provider: "google",
      providerId: profile.sub,
      email: profile.email,
      name: profile.name,
      avatar: profile.picture,
    });

    const redirectParams = new URLSearchParams({
      token,
      id: user._id.toString(),
      email: user.email,
      name: user.name || "",
      role: user.role || "user",
      provider: "google",
    });

    return res.redirect(`${frontendUrl}/user/login?${redirectParams.toString()}`);
  } catch (err) {
    console.error("Google OAuth callback error:", err.message);
    return res.redirect(`${frontendUrl}/user/login?oauthError=${encodeURIComponent(err.message)}`);
  }
});

/**
 * GitHub OAuth 2.0 Redirect
 */
userrouter.get("/auth/github", (req, res) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const callbackBase = process.env.OAUTH_CALLBACK_BASE_URL || `${req.protocol}://${req.get("host")}`;
  const frontendUrl = process.env.CLIENT_ORIGIN || "http://localhost:3000";

  if (!clientId || !process.env.GITHUB_CLIENT_SECRET) {
    return res.redirect(`${frontendUrl}/user/login?oauthError=${encodeURIComponent("GitHub OAuth client keys not configured. Using quick sandbox sign-in instead.")}`);
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `${callbackBase}/user/auth/github/callback`,
    scope: "read:user user:email",
  });

  return res.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
});

/**
 * GitHub OAuth 2.0 Callback
 */
userrouter.get("/auth/github/callback", async (req, res) => {
  const { code, error } = req.query;
  const frontendUrl = process.env.CLIENT_ORIGIN || "http://localhost:3000";

  if (error || !code) {
    return res.redirect(`${frontendUrl}/user/login?oauthError=${encodeURIComponent("GitHub sign-in was cancelled.")}`);
  }

  try {
    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      }),
    });
    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      throw new Error("Failed to obtain GitHub access token");
    }

    const userRes = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        "User-Agent": "CraveCart-App",
      },
    });
    const profile = await userRes.json();

    let email = profile.email;
    if (!email) {
      const emailsRes = await fetch("https://api.github.com/user/emails", {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          "User-Agent": "CraveCart-App",
        },
      });
      const emails = await emailsRes.json();
      const primary = Array.isArray(emails)
        ? emails.find((e) => e.primary && e.verified) || emails.find((e) => e.verified) || emails[0]
        : null;
      email = primary?.email;
    }

    if (!email) {
      throw new Error("GitHub account did not expose a verified email address");
    }

    const { user, token } = await upsertOAuthUser({
      provider: "github",
      providerId: profile.id,
      email,
      name: profile.name || profile.login,
      avatar: profile.avatar_url,
    });

    const redirectParams = new URLSearchParams({
      token,
      id: user._id.toString(),
      email: user.email,
      name: user.name || "",
      role: user.role || "user",
      provider: "github",
    });

    return res.redirect(`${frontendUrl}/user/login?${redirectParams.toString()}`);
  } catch (err) {
    console.error("GitHub OAuth callback error:", err.message);
    return res.redirect(`${frontendUrl}/user/login?oauthError=${encodeURIComponent(err.message)}`);
  }
});

/**
 * Sandbox / Instant OAuth Sign-In (for local dev when OAuth keys are unset)
 */
userrouter.post("/auth/oauth", async (req, res) => {
  const { provider, email, name } = req.body;
  if (!["google", "github"].includes(provider)) {
    return res.status(400).json({ message: "Unsupported OAuth provider." });
  }
  if (!email || !String(email).includes("@")) {
    return res.status(400).json({ message: "Valid email is required for OAuth sign-in." });
  }

  try {
    const { user, token } = await upsertOAuthUser({
      provider,
      providerId: `sandbox_${provider}_${Date.now()}`,
      email,
      name,
    });

    return res.status(200).json({
      message: `Signed in with ${provider === "google" ? "Google" : "GitHub"}`,
      token,
      id: user._id,
      email: user.email,
      name: user.name,
      address: user.address,
      role: user.role || "user",
    });
  } catch (err) {
    return res.status(500).json({ message: "OAuth sign-in failed: " + err.message });
  }
});

module.exports = userrouter;