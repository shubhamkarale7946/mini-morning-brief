
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const briefRoutes = require("./routes/briefRoutes");
const watchlistRoutes = require("./routes/watchlistRoutes");
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check API
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Mini Morning Brief API is running"
    });
});

app.use("/brief", briefRoutes);
app.use("/", watchlistRoutes);

// Server configuration
const PORT = process.env.PORT || 5000;

// Start server
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;