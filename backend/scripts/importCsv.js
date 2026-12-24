
const fs = require("fs");
const path = require("path");
const { parse } = require("csv-parse/sync");
const pool = require("../src/config/database");

const CSV_FILE = path.join(__dirname, "../data/stock-data.csv");

async function importCsv() {
    const client = await pool.connect();

    let imported = 0;
    let skipped = 0;

    try {
        const fileContent = fs.readFileSync(CSV_FILE, "utf8");

        const records = parse(fileContent, {
            columns: true,
            skip_empty_lines: true,
            trim: true
        });

        await client.query("BEGIN");

        for (const [index, row] of records.entries()) {
            try {
                // Create a savepoint for this individual row.
                await client.query("SAVEPOINT row_import");

                const symbol = row.symbol?.trim().toUpperCase();
                const name = row.name?.trim();
                const sector = row.sector?.trim() || null;
                const priceDate = row.date?.trim();

                const open = Number(row.open);
                const high = Number(row.high);
                const low = Number(row.low);
                const close = Number(row.close);
                const volume = Number(row.volume);

                // Validate CSV values.
                if (
                    !symbol ||
                    !name ||
                    !priceDate ||
                    !/^\d{4}-\d{2}-\d{2}$/.test(priceDate) ||
                    ![open, high, low, close, volume].every(Number.isFinite) ||
                    open <= 0 ||
                    high <= 0 ||
                    low <= 0 ||
                    close <= 0 ||
                    volume < 0 ||
                    high < Math.max(open, close, low) ||
                    low > Math.min(open, close)
                ) {
                    throw new Error("Invalid stock data");
                }

                // Insert the stock if it does not already exist.
                const instrumentResult = await client.query(
                    `INSERT INTO instruments (symbol, name, sector)
                     VALUES ($1, $2, $3)
                     ON CONFLICT (symbol)
                     DO UPDATE SET
                        name = EXCLUDED.name,
                        sector = EXCLUDED.sector
                     RETURNING id`,
                    [symbol, name, sector]
                );

                const instrumentId = instrumentResult.rows[0].id;

                // Insert daily price. Ignore duplicate stock/date records.
                const priceResult = await client.query(
                    `INSERT INTO daily_prices
                     (instrument_id, price_date, open, high, low, close, volume)
                     VALUES ($1, $2, $3, $4, $5, $6, $7)
                     ON CONFLICT (instrument_id, price_date)
                     DO NOTHING
                     RETURNING id`,
                    [
                        instrumentId,
                        priceDate,
                        open,
                        high,
                        low,
                        close,
                        volume
                    ]
                );

                if (priceResult.rowCount > 0) {
                    imported++;
                } else {
                    skipped++;
                    console.log(
                        `Duplicate ignored: ${symbol} on ${priceDate}`
                    );
                }

                await client.query("RELEASE SAVEPOINT row_import");

            } catch (error) {
                // Roll back only this row, not the entire import.
                await client.query("ROLLBACK TO SAVEPOINT row_import");
                await client.query("RELEASE SAVEPOINT row_import");

                skipped++;

                console.error(
                    `Row ${index + 2} skipped: ${error.message}`,
                    row
                );
            }
        }

        await client.query("COMMIT");

        console.log("\nCSV import completed successfully");
        console.log("New price records inserted:", imported);
        console.log("Skipped rows:", skipped);
        console.log("Total CSV rows:", records.length);

    } catch (error) {
        await client.query("ROLLBACK");
        console.error("CSV import failed:", error.message);

    } finally {
        client.release();
        await pool.end();
    }
}

importCsv();
