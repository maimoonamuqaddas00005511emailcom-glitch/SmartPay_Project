// Import Express to make the backend web server.
const express = require("express");
// Import Mongoose to connect with MongoDB.
const mongoose = require("mongoose");
// Import CORS so the frontend can call this backend.
const cors = require("cors");
// Import the wallet API routes.
const walletRoutes = require("./routes/walletRoutes");
// Import the common error middleware.
const errorHandler = require("./middleware/errorHandler");
// Create the Express application.
const app = express();
// Set the port number for the server.
const PORT = 5000;
// Set the MongoDB connection address for this project.
const MONGO_URL = "mongodb://127.0.0.1:27017/smartpayDB";

// Allow frontend requests to reach this backend.
app.use(cors());
// Allow Express to read JSON request data.
app.use(express.json());
// Add a simple welcome route for checking the server.
app.get("/", (req, res) => res.send("SmartPay demo backend is running."));
// Use the wallet routes under the API path.
app.use("/api/wallet", walletRoutes);
// Use error middleware after the API routes.
app.use(errorHandler);

// Connect to MongoDB and start the backend server.
mongoose.connect(MONGO_URL)
  // Run this code when MongoDB connects successfully.
  .then(() => {
    // Print a message that MongoDB is connected.
    console.log("MongoDB connected successfully.");
    // Start listening for requests on the selected port.
    app.listen(PORT, () => console.log(`SmartPay server is running at http://localhost:${PORT}`));
  })
  // Run this code if MongoDB connection fails.
  .catch((error) => {
    // Print the database connection error in the terminal.
    console.error("MongoDB connection failed:", error.message);
  });
