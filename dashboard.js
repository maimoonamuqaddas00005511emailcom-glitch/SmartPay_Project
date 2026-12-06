// Set the backend server address for API requests.
const API_URL = "http://localhost:5000/api/wallet";
// Find the balance label in the HTML page.
const balanceLabel = document.getElementById("balance");
// Find the message paragraph in the HTML page.
const messageLabel = document.getElementById("message");
// Find the package status paragraph in the HTML page.
const statusLabel = document.getElementById("packageStatus");
// Find the add funds form in the HTML page.
const walletForm = document.getElementById("walletForm");
// Find the package settings form in the HTML page.
const packageForm = document.getElementById("packageForm");
// Find the refresh button in the HTML page.
const refreshButton = document.getElementById("refreshButton");

// Show a message to the user.
function showMessage(message, isError = false) {
  // Put the message text into the page.
  messageLabel.textContent = message;
  // Use red for errors and green for normal messages.
  messageLabel.style.color = isError ? "#b91c1c" : "#047857";
}

// Load wallet information from the backend.
async function loadWallet() {
  // Tell the user that data is being loaded.
  statusLabel.textContent = "Loading wallet information...";
  try {
    // Ask the backend for wallet information and trigger a due demo payment check.
    const response = await fetch(`${API_URL}/demo-user/check`, { method: "POST" });
    // Convert the backend response from JSON into JavaScript data.
    const data = await response.json();
    // Stop if the backend reports an error.
    if (!response.ok) throw new Error(data.message || "Could not load wallet.");
    // Show the current demo balance.
    balanceLabel.textContent = `PKR ${Number(data.wallet.balance).toFixed(2)}`;
    // Show package fee, expiry and AutoPay status.
    statusLabel.textContent = data.wallet.packageFee ? `Fee: PKR ${Number(data.wallet.packageFee).toFixed(2)} | Expiry: ${new Date(data.wallet.expiryDate).toLocaleString()} | AutoPay: ${data.wallet.autoPay ? "ON" : "OFF"} | Status: ${data.status}` : "No Wi-Fi package settings saved yet.";
    // Fill the form with the saved package fee if it exists.
    if (data.wallet.packageFee) document.getElementById("packageFee").value = data.wallet.packageFee;
    // Fill the form with the saved expiry if it exists.
    if (data.wallet.expiryDate) document.getElementById("expiryDate").value = new Date(data.wallet.expiryDate).toISOString().slice(0, 16);
    // Set the checkbox to the saved AutoPay value.
    document.getElementById("autoPay").checked = Boolean(data.wallet.autoPay);
    // Show the backend note if it exists.
    if (data.message) showMessage(data.message);
  } catch (error) {
    // Show a clear error when backend or database is not available.
    statusLabel.textContent = "Backend is not connected. Start the backend server and MongoDB.";
    // Display the error text.
    showMessage(error.message, true);
  }
}

// Listen when the user submits the add funds form.
walletForm.addEventListener("submit", async (event) => {
  // Prevent the browser from reloading the page.
  event.preventDefault();
  // Read the amount entered by the user.
  const amount = Number(document.getElementById("addAmount").value);
  try {
    // Send the amount to the backend to add demo funds.
    const response = await fetch(`${API_URL}/demo-user/add-funds`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ amount }) });
    // Read the backend response.
    const data = await response.json();
    // Show any backend error.
    if (!response.ok) throw new Error(data.message || "Could not add demo funds.");
    // Show success message.
    showMessage(data.message);
    // Clear the amount field.
    walletForm.reset();
    // Reload wallet data.
    await loadWallet();
  } catch (error) {
    // Show the error message.
    showMessage(error.message, true);
  }
});

// Listen when the user submits package settings.
packageForm.addEventListener("submit", async (event) => {
  // Prevent the browser from reloading the page.
  event.preventDefault();
  // Read package fee, expiry and AutoPay checkbox.
  const packageFee = Number(document.getElementById("packageFee").value);
  // Read the chosen date and time.
  const expiryDate = document.getElementById("expiryDate").value;
  // Read whether AutoPay is enabled.
  const autoPay = document.getElementById("autoPay").checked;
  try {
    // Send package settings to the backend.
    const response = await fetch(`${API_URL}/demo-user/settings`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ packageFee, expiryDate, autoPay }) });
    // Read the backend response.
    const data = await response.json();
    // Show any backend error.
    if (!response.ok) throw new Error(data.message || "Could not save settings.");
    // Show success message.
    showMessage(data.message);
    // Reload the latest wallet data.
    await loadWallet();
  } catch (error) {
    // Show the error message.
    showMessage(error.message, true);
  }
});

// Listen when the user presses the refresh button.
refreshButton.addEventListener("click", loadWallet);
// Load wallet information as soon as the page opens.
loadWallet();
