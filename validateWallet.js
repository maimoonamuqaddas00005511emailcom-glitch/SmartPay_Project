// Create middleware that checks the add-funds amount.
function validateAmount(req, res, next) {
  // Read the amount from the request body.
  const amount = Number(req.body.amount);
  // Reject amount values that are not positive numbers.
  if (!Number.isFinite(amount) || amount <= 0) {
    // Send a clear validation error to the client.
    return res.status(400).json({ message: "Amount must be a number greater than zero." });
  }
  // Save the clean number back into the request body.
  req.body.amount = amount;
  // Continue to the next middleware or route.
  next();
}
// Create middleware that checks the Wi-Fi package settings.
function validatePackage(req, res, next) {
  // Convert the package fee into a number.
  const packageFee = Number(req.body.packageFee);
  // Read the expiry date entered by the user.
  const expiryDate = new Date(req.body.expiryDate);
  // Check if the fee is a valid positive number and date is valid.
  if (!Number.isFinite(packageFee) || packageFee <= 0 || Number.isNaN(expiryDate.getTime())) {
    // Send a validation error to the client.
    return res.status(400).json({ message: "Enter a valid package fee and expiry date." });
  }
  // Store the validated package fee.
  req.body.packageFee = packageFee;
  // Store the validated date as a Date object.
  req.body.expiryDate = expiryDate;
  // Convert AutoPay into a true or false value.
  req.body.autoPay = req.body.autoPay === true;
  // Continue to the route.
  next();
}
// Export both validation functions.
module.exports = { validateAmount, validatePackage };
