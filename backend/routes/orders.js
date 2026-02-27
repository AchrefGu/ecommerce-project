const router = require("express").Router();
const Order = require("../models/Order");
const auth = require("../middleware/authMiddleware");

router.post("/", auth, async (req, res) => {
  const order = await Order.create({
    userId: req.user.id,
    products: req.body.products,
    total: req.body.total
  });

  res.json(order);
});

module.exports = router;
