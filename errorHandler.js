// Create a common middleware to handle unexpected errors.
function errorHandler(error, req, res, next) {
  // Print error details in the backend terminal for debugging.
  console.error(error.message);
  // Send a safe error message to the client.
  res.status(500).json({ message: "Something went wrong on the server." });
}
// Export the error middleware.
module.exports = errorHandler;
