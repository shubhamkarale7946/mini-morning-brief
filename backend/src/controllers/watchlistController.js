
const pool = require("../config/database");
const { z } = require("zod");

const symbolSchema = z.string()
    .trim()
    .min(1)
    .max(20)
    .regex(/^[A-Za-z0-9_-]+$/);

async function getInstruments(req, res) {
    try {
        const result = await pool.query(`
            SELECT id, symbol, name, sector
            FROM instruments
            ORDER BY symbol
        `);

        res.json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to fetch instruments."
        });
    }
}

async function getWatchlist(req, res) {
    try {
        const result = await pool.query(`
            SELECT
                i.id,
                i.symbol,
                i.name,
                i.sector,
                w.created_at
            FROM watchlist w
            JOIN instruments i ON i.id = w.instrument_id
            ORDER BY i.symbol
        `);

        res.json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to fetch watchlist."
        });
    }
}

async function addToWatchlist(req, res) {
    try {
        const validation = symbolSchema.safeParse(req.body.symbol);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "A valid stock symbol is required."
            });
        }

        const symbol = validation.data.toUpperCase();

        const instrument = await pool.query(
            `SELECT id, symbol, name, sector
             FROM instruments
             WHERE symbol = $1`,
            [symbol]
        );

        if (instrument.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Stock symbol not found."
            });
        }

        const result = await pool.query(
            `INSERT INTO watchlist (instrument_id)
             VALUES ($1)
             ON CONFLICT (instrument_id) DO NOTHING
             RETURNING instrument_id`,
            [instrument.rows[0].id]
        );

        return res.status(result.rowCount ? 201 : 200).json({
            success: true,
            message: result.rowCount
                ? "Stock added to watchlist."
                : "Stock is already in watchlist.",
            data: instrument.rows[0]
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to add stock to watchlist."
        });
    }
}

async function removeFromWatchlist(req, res) {
    try {
        const validation = symbolSchema.safeParse(req.params.symbol);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid stock symbol."
            });
        }

        const symbol = validation.data.toUpperCase();

        const result = await pool.query(
            `DELETE FROM watchlist w
             USING instruments i
             WHERE w.instrument_id = i.id
             AND i.symbol = $1
             RETURNING i.symbol`,
            [symbol]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Stock is not in the watchlist."
            });
        }

        return res.json({
            success: true,
            message: `${symbol} removed from watchlist.`
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to remove stock from watchlist."
        });
    }
}

module.exports = {
    getInstruments,
    getWatchlist,
    addToWatchlist,
    removeFromWatchlist
};
