
const express = require("express");

const {
    getInstruments,
    getWatchlist,
    addToWatchlist,
    removeFromWatchlist
} = require("../controllers/watchlistController");

const router = express.Router();

router.get("/instruments", getInstruments);
router.get("/watchlist", getWatchlist);
router.post("/watchlist", addToWatchlist);
router.delete("/watchlist/:symbol", removeFromWatchlist);

module.exports = router;
