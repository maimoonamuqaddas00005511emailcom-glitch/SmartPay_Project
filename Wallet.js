// Import mongoose to create a MongoDB model.
const mongoose = require("mongoose");
// Create the structure for one user's demo wallet.
const walletSchema = new mongoose.Schema({
  // Keep a demo user ID so this beginner project has one wallet.
  userId: { type: String, required: true, unique: true, default: "demo-user" },
  // Store the demo money available in the wallet.
  balance: { type: Number, default: 0, min: 0 },
  // Store the Wi-Fi package fee.
  packageFee: { type: Number, default: 0, min: 0 },
  // Store the package expiry date and time.
  expiryDate: { type: Date, default: null },
  // Store whether automatic payment is enabled.
  autoPay: { type: Boolean, default: false },
  // Store whether this package fee has already been paid.
  packagePaid: { type: Boolean, default: false }
}, { timestamps: true }); // Automatically store created and updated times.
// Create and export the Wallet model.
module.exports = mongoose.model("Wallet", walletSchema);
