// Import Express to create API routes.
const express = require("express");
// Import the Wallet database model.
const Wallet = require("../models/Wallet");
// Import the input validation middleware.
const { validateAmount, validatePackage } = require("../middleware/validateWallet");
// Create a router for wallet APIs.
const router = express.Router();
// Set the demo user ID used by this learning project.
const DEMO_USER_ID = "demo-user";

// Find the demo user's wallet or create it if it does not exist.
async function getWallet() {
  // Search by demo user ID and create a default wallet if needed.
  return Wallet.findOneAndUpdate({ userId: DEMO_USER_ID }, { $setOnInsert: { userId: DEMO_USER_ID } }, { new: true, upsert: true });
}

// POST route to add demo funds to the wallet.
router.post("/:userId/add-funds", validateAmount, async (req, res, next) => {
  try {
    // Only allow the fixed demo user in this sample project.
    if (req.params.userId !== DEMO_USER_ID) return res.status(404).json({ message: "Demo wallet user was not found." });
    // Find or create the user's wallet.
    const wallet = await getWallet();
    // Add the provided demo amount to the wallet balance.
    wallet.balance += req.body.amount;
    // Save the updated wallet in MongoDB.
    await wallet.save();
    // Return the new balance and a success message.
    res.json({ message: "Demo funds added successfully.", wallet });
  } catch (error) {
    // Send any unexpected error to the common error handler.
    next(error);
  }
});

// PUT route to save package fee, expiry date and AutoPay setting.
router.put("/:userId/settings", validatePackage, async (req, res, next) => {
  try {
    // Only allow the fixed demo user in this sample project.
    if (req.params.userId !== DEMO_USER_ID) return res.status(404).json({ message: "Demo wallet user was not found." });
    // Find or create the user's wallet.
    const wallet = await getWallet();
    // Save the package fee entered by the user.
    wallet.packageFee = req.body.packageFee;
    // Save the selected expiry date.
    wallet.expiryDate = req.body.expiryDate;
    // Save whether AutoPay is ON or OFF.
    wallet.autoPay = req.body.autoPay;
    // Mark the newly configured package as unpaid.
    wallet.packagePaid = false;
    // Save the updated wallet to MongoDB.
    await wallet.save();
    // Return the updated wallet and success message.
    res.json({ message: "Wi-Fi package settings saved.", wallet });
  } catch (error) {
    // Send any unexpected error to the common error handler.
    next(error);
  }
});

// POST route to check the package expiry and simulate AutoPay if it is due.
router.post("/:userId/check", async (req, res, next) => {
  try {
    // Only allow the fixed demo user in this sample project.
    if (req.params.userId !== DEMO_USER_ID) return res.status(404).json({ message: "Demo wallet user was not found." });
    // Find or create the user's wallet.
    const wallet = await getWallet();
    // Set a default status for the package.
    let status = "Package settings not configured";
    // Set a default message for this wallet check.
    let message = "Wallet information loaded.";
    // Check that the package fee and expiry date have been set.
    if (wallet.packageFee > 0 && wallet.expiryDate) {
      // Check whether the current time has reached the expiry date.
      const isExpired = new Date() >= wallet.expiryDate;
      // If the package has not expired yet, show its active state.
      if (!isExpired) {
        // Tell the user that the package has not expired.
        status = "Active until expiry";
      } else if (!wallet.autoPay) {
        // AutoPay is off, so do not deduct any money.
        status = "Expired - AutoPay OFF";
        // Explain why no demo payment happened.
        message = "Package expired, but AutoPay is OFF. No demo deduction was made.";
      } else if (wallet.packagePaid) {
        // Avoid deducting the same package fee a second time.
        status = "Expired - Fee already simulated as paid";
        // Explain that this package was already paid in the demo.
        message = "This package fee was already simulated as paid.";
      } else if (wallet.balance >= wallet.packageFee) {
        // Deduct the package fee from the demo balance.
        wallet.balance -= wallet.packageFee;
        // Mark this package fee as paid to prevent another deduction.
        wallet.packagePaid = true;
        // Save the deduction in MongoDB.
        await wallet.save();
        // Show the completed demo deduction status.
        status = "Expired - AutoPay demo deduction completed";
        // Explain that this is only a simulated payment.
        message = "AutoPay demo deduction completed. No real money was used.";
      } else {
        // Show that the wallet does not have enough demo balance.
        status = "Expired - Not enough demo balance";
        // Explain how the user can resolve this in the demo.
        message = "Not enough demo funds. Add demo funds to cover the package fee.";
      }
    }
    // Send wallet data, status and message back to the frontend.
    res.json({ wallet, status, message });
  } catch (error) {
    // Send any unexpected error to the common error handler.
    next(error);
  }
});

// Export the wallet API router.
module.exports = router;
