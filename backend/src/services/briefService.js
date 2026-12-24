
const pool = require("../config/database");

async function getBrief(date) {
    // Get all watchlist stocks and their historical prices.
    const result = await pool.query(
        `
        SELECT
            i.symbol,
            i.name,
            i.sector,
            TO_CHAR(dp.price_date, 'YYYY-MM-DD') AS price_date,
            dp.close,
            dp.volume
        FROM watchlist w
        JOIN instruments i
            ON i.id = w.instrument_id
        JOIN daily_prices dp
            ON dp.instrument_id = i.id
        WHERE dp.price_date <= $1
        ORDER BY i.symbol, dp.price_date DESC
        `,
        [date]
    );

    // Group historical records by stock.
    const stocks = {};

    for (const row of result.rows) {
        if (!stocks[row.symbol]) {
            stocks[row.symbol] = {
                symbol: row.symbol,
                name: row.name,
                sector: row.sector,
                records: []
            };
        }

        stocks[row.symbol].records.push({
            date: row.price_date,
            close: Number(row.close),
            volume: Number(row.volume)
        });
    }

    const brief = [];

    for (const stock of Object.values(stocks)) {
        const records = stock.records;

        // The latest record is the selected brief date
        // or the latest available date before it.
        const current = records[0];

        // Need current + 20 previous records.
        if (records.length < 21) {
            brief.push({
                symbol: stock.symbol,
                name: stock.name,
                sector: stock.sector,
                date: current.date,
                status: "Not enough history",
                flags: []
            });

            continue;
        }

        const previous = records[1];
        const previous20 = records.slice(1, 21);

        // Day change percentage.
        const dayChange =
            ((current.close - previous.close) / previous.close) * 100;

        // Average volume of previous 20 trading days.
        const averageVolume =
            previous20.reduce((sum, item) => sum + item.volume, 0) / 20;

        const volumeRatio = current.volume / averageVolume;

        // Previous 20-day closing high and low.
        const high20 = Math.max(
            ...previous20.map(item => item.close)
        );

        const low20 = Math.min(
            ...previous20.map(item => item.close)
        );

        const flags = [];

        // Critical: absolute day change >= 5%.
        if (Math.abs(dayChange) >= 5) {
            flags.push({
                type: "Critical",
                message: `Day change is ${dayChange.toFixed(2)}%`
            });
        }

        // Caution: absolute day change >= 2% and < 5%.
        if (Math.abs(dayChange) >= 2 && Math.abs(dayChange) < 5) {
            flags.push({
                type: "Caution",
                message: `Day change is ${dayChange.toFixed(2)}%`
            });
        }

        // Caution: volume ratio >= 2.
        if (volumeRatio >= 2) {
            flags.push({
                type: "Caution",
                message: `Volume is ${volumeRatio.toFixed(2)}x average`
            });
        }

        // Info: close above previous 20-day high.
        if (current.close > high20) {
            flags.push({
                type: "Info",
                message: "Close is above the previous 20-day high"
            });
        }

        // Info: close below previous 20-day low.
        if (current.close < low20) {
            flags.push({
                type: "Info",
                message: "Close is below the previous 20-day low"
            });
        }

        // Factual sentence generated using a code template.
        const summary =
            `${stock.name} closed at ${current.close.toFixed(2)}, ` +
            `with a ${dayChange.toFixed(2)}% day change and ` +
            `volume ${volumeRatio.toFixed(2)}x its 20-day average.`;

        brief.push({
            symbol: stock.symbol,
            name: stock.name,
            sector: stock.sector,
            date: current.date,
            close: current.close,
            previousClose: previous.close,
            dayChange: Number(dayChange.toFixed(2)),
            averageVolume: Number(averageVolume.toFixed(2)),
            volumeRatio: Number(volumeRatio.toFixed(2)),
            high20,
            low20,
            flags,
            summary
        });
    }

    // Sort by highest severity, then absolute day change.
    const severity = {
        Critical: 3,
        Caution: 2,
        Info: 1
    };

    brief.sort((a, b) => {
        const severityA = Math.max(
            0,
            ...a.flags.map(flag => severity[flag.type])
        );

        const severityB = Math.max(
            0,
            ...b.flags.map(flag => severity[flag.type])
        );

        if (severityA !== severityB) {
            return severityB - severityA;
        }

        return Math.abs(b.dayChange || 0) -
            Math.abs(a.dayChange || 0);
    });

    return {
        date,
        totalStocks: brief.length,
        stocks: brief
    };
}

module.exports = { getBrief };
