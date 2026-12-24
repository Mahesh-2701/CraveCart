const request = require("supertest");
const mongoose = require("mongoose");
const { app } = require("../index");
const { signToken } = require("../config/auth.config");
const userModel = require("../Models/UserSchema");
const restModel = require("../Models/RestaurantSchema");
const menuModel = require("../Models/Menuitems");
const cartModel = require("../Models/CartSchema");
const couponModel = require("../Models/CouponSchema");

describe("CraveCart Hardened Security & Feature Completeness Suite", () => {
  let custAId, custBId, restAId, restBId, adminId;
  let custAToken, custBToken, restAToken, restBToken, adminToken;
  let menuItem;
  let cartItemId;
  let testCouponId;

  beforeAll(async () => {
    custAId = new mongoose.Types.ObjectId();
    custBId = new mongoose.Types.ObjectId();
    restAId = new mongoose.Types.ObjectId();
    restBId = new mongoose.Types.ObjectId();
    adminId = new mongoose.Types.ObjectId();

    custAToken = signToken({ id: custAId.toString(), email: "custa@test.com", role: "user" });
    custBToken = signToken({ id: custBId.toString(), email: "custb@test.com", role: "user" });
    restAToken = signToken({ id: restAId.toString(), email: "resta@test.com", role: "restaurant" });
    restBToken = signToken({ id: restBId.toString(), email: "restb@test.com", role: "restaurant" });
    adminToken = signToken({ id: adminId.toString(), email: "admin@test.com", role: "admin" });

    await userModel.create({
      _id: custAId,
      name: "Customer A",
      email: `custa_${Date.now()}@test.com`,
      password: "password123",
      role: "user",
    });

    await restModel.create({
      _id: restAId,
      name: `Rest A ${Date.now()}`,
      email: `resta_${Date.now()}@test.com`,
      password: "password123",
      image: "/uploads/restaurants/default.jpg",
      isactive: true,
    });

    menuItem = await menuModel.create({
      name: "Hardened Paneer Tikka",
      price: 250,
      category: "Main Course",
      isVeg: true,
      isAvailable: true,
      restaurantid: restAId,
      image: "/uploads/restaurants/default-food.jpg",
    });
  });

  afterAll(async () => {
    await userModel.deleteOne({ _id: custAId });
    await restModel.deleteOne({ _id: restAId });
    await menuModel.deleteOne({ _id: menuItem._id });
    if (cartItemId) await cartModel.deleteOne({ _id: cartItemId });
    if (testCouponId) await couponModel.deleteOne({ _id: testCouponId });
  });

  it("should enforce authoritative DB price on addtocart and support PATCH quantity", async () => {
    // Attempt to tamper price to 1 rupee
    const addRes = await request(app)
      .post("/user/addtocart")
      .set("Authorization", `Bearer ${custAToken}`)
      .send({ userid: custAId.toString(), menuid: menuItem._id.toString(), price: 1, quantity: 2 });

    expect(addRes.status).toBe(200);
    expect(addRes.body.cartItem.price).toBe(250);
    expect(addRes.body.cartItem.quantity).toBe(2);
    cartItemId = addRes.body.cartItem._id;

    // Update quantity via PATCH
    const patchRes = await request(app)
      .patch(`/user/cart/${cartItemId}`)
      .set("Authorization", `Bearer ${custAToken}`)
      .send({ quantity: 4 });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.cartItem.quantity).toBe(4);

    // Customer B cannot modify or delete Customer A's cart item
    const idorPatch = await request(app)
      .patch(`/user/cart/${cartItemId}`)
      .set("Authorization", `Bearer ${custBToken}`)
      .send({ quantity: 10 });
    expect(idorPatch.status).toBe(403);

    const idorDelete = await request(app)
      .delete(`/user/cartdelete/${cartItemId}`)
      .set("Authorization", `Bearer ${custBToken}`);
    expect(idorDelete.status).toBe(403);
  });

  it("should prevent role escalation on user profile update", async () => {
    const res = await request(app)
      .put(`/user/update/${custAId}`)
      .set("Authorization", `Bearer ${custAToken}`)
      .send({ name: "Updated Customer A", role: "admin" });

    expect(res.status).toBe(200);
    const updatedUser = await userModel.findById(custAId);
    expect(updatedUser.name).toBe("Updated Customer A");
    expect(updatedUser.role).toBe("user");
  });

  it("should allow restaurant owner to edit menu item and block other restaurants/customers", async () => {
    // Customer blocked
    const custAttempt = await request(app)
      .patch(`/restaurant/menu/${menuItem._id}`)
      .set("Authorization", `Bearer ${custAToken}`)
      .send({ price: 10 });
    expect(custAttempt.status).toBe(403);

    // Other restaurant blocked
    const otherRestAttempt = await request(app)
      .patch(`/restaurant/menu/${menuItem._id}`)
      .set("Authorization", `Bearer ${restBToken}`)
      .send({ price: 10 });
    expect(otherRestAttempt.status).toBe(403);

    // Owner allowed
    const ownerUpdate = await request(app)
      .patch(`/restaurant/menu/${menuItem._id}`)
      .set("Authorization", `Bearer ${restAToken}`)
      .send({ price: 299, isAvailable: false });
    expect(ownerUpdate.status).toBe(200);
    expect(ownerUpdate.body.item.price).toBe(299);
    expect(ownerUpdate.body.item.isAvailable).toBe(false);

    // Unavailable item cannot be added to cart
    const addUnavailable = await request(app)
      .post("/user/addtocart")
      .set("Authorization", `Bearer ${custAToken}`)
      .send({ userid: custAId.toString(), menuid: menuItem._id.toString() });
    expect(addUnavailable.status).toBe(400);
  });

  it("should filter foods by restaurantId", async () => {
    await menuModel.findByIdAndUpdate(menuItem._id, { isAvailable: true });
    const res = await request(app).get(`/user/foods?restaurantId=${restAId}`);
    expect(res.status).toBe(200);
    expect(res.body.some((f) => f._id === menuItem._id.toString())).toBe(true);
  });

  it("should enforce coupon usageLimit and support admin toggle/delete", async () => {
    const code = `LIMIT_${Date.now()}`;
    const createRes = await request(app)
      .post("/coupons")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        code,
        title: "Limited Offer",
        discountType: "flat",
        discountValue: 50,
        minOrderAmount: 100,
        usageLimit: 1,
        usedCount: 1,
      });

    expect(createRes.status).toBe(201);
    testCouponId = createRes.body.coupon._id;

    // Usage limit reached -> rejected
    const applyRes = await request(app).post("/coupons/apply").send({ code, subtotal: 300 });
    expect(applyRes.status).toBe(400);
    expect(applyRes.body.message).toMatch(/usage limit/i);

    // Admin toggle
    const toggleRes = await request(app)
      .patch(`/coupons/${testCouponId}/toggle`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(toggleRes.status).toBe(200);
    expect(toggleRes.body.coupon.isActive).toBe(false);

    // Admin delete
    const delRes = await request(app)
      .delete(`/coupons/${testCouponId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(delRes.status).toBe(200);
    testCouponId = null;
  });

  it("should expose OAuth providers status and support Google/GitHub OAuth login/signup", async () => {
    const providersRes = await request(app).get("/user/auth/providers");
    expect(providersRes.status).toBe(200);
    expect(typeof providersRes.body.google).toBe("boolean");
    expect(typeof providersRes.body.github).toBe("boolean");

    const oauthEmail = `oauth_test_${Date.now()}@example.com`;
    const googleRes = await request(app)
      .post("/user/auth/oauth")
      .send({
        provider: "google",
        email: oauthEmail,
        name: "OAuth Test User",
        providerId: `google-${Date.now()}`,
      });
    expect(googleRes.status).toBe(200);
    expect(googleRes.body.token).toBeTruthy();
    expect(googleRes.body.email).toBe(oauthEmail);
    expect(googleRes.body.role).toBe("user");

    // Subsequent login with GitHub for the same email should succeed and return a valid JWT
    const githubRes = await request(app)
      .post("/user/auth/oauth")
      .send({
        provider: "github",
        email: oauthEmail,
        name: "OAuth Test User",
      });
    expect(githubRes.status).toBe(200);
    expect(githubRes.body.token).toBeTruthy();
    expect(githubRes.body.id).toBe(googleRes.body.id);

    await userModel.findByIdAndDelete(googleRes.body.id);
  });
});
