
const { z } = require("zod");
const { getBrief } = require("../services/briefService");
const pool = require("../config/database");
const dateSchema = z.string().regex(
    /^\d{4}-\d{2}-\d{2}$/,
    "Date must be in YYYY-MM-DD format"
);

async function getBriefController(req, res) {
    try {
        let date = req.query.date;

        if (!date) {
            const result = await pool.query(`
                    SELECT TO_CHAR(MAX(price_date), 'YYYY-MM-DD') AS latest_date
                    FROM daily_prices
                `);

            date = result.rows[0].latest_date;

            if (!date) {
                return res.status(404).json({
                    success: false,
                    message: "No stock data available."
                });
            }
        }

        const validation = dateSchema.safeParse(date);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid date. Use YYYY-MM-DD format."
            });
        }

        const result = await getBrief(date);

        return res.status(200).json({
            success: true,
            data: result
        });

    } catch (error) {
        console.error("Brief API error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to generate Morning Brief."
        });
    }
}

module.exports = { getBriefController };
