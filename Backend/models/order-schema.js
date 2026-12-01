const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  userEmail: {
    type: String,
    required: true,
  },
  fullName: {
    type: String,
    trim: true,
  },
  phone: {
    type: String,
    trim: true,
  },
  address: {
    type: String,
    trim: true,
  },
  city: {
    type: String,
    trim: true,
  },
  paymentMethod: {
    type: String,
    default: "Cash on Delivery",
  },
  products: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "products",
    required: true,
  }],
  price: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    default: "Pending", // Shuru me hamesha Pending
  },
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);