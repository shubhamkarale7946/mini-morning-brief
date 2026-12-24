
exports.up = (pgm) => {
    // 1. Store stock information
    pgm.createTable("instruments", {
        id: "id",
        symbol: {
            type: "varchar(20)",
            notNull: true,
            unique: true
        },
        name: {
            type: "varchar(150)",
            notNull: true
        },
        sector: {
            type: "varchar(100)"
        },
        created_at: {
            type: "timestamp",
            default: pgm.func("current_timestamp")
        }
    });

    // 2. Store daily stock prices
    pgm.createTable("daily_prices", {
        id: "id",
        instrument_id: {
            type: "integer",
            notNull: true,
            references: "instruments(id)",
            onDelete: "CASCADE"
        },
        price_date: {
            type: "date",
            notNull: true
        },
        open: {
            type: "numeric(14,4)",
            notNull: true
        },
        high: {
            type: "numeric(14,4)",
            notNull: true
        },
        low: {
            type: "numeric(14,4)",
            notNull: true
        },
        close: {
            type: "numeric(14,4)",
            notNull: true
        },
        volume: {
            type: "bigint",
            notNull: true
        },
        created_at: {
            type: "timestamp",
            default: pgm.func("current_timestamp")
        }
    });

    // Prevent duplicate stock prices for the same date
    pgm.addConstraint(
        "daily_prices",
        "unique_instrument_price_date",
        {
            unique: ["instrument_id", "price_date"]
        }
    );

    // Validate OHLC price values
    pgm.addConstraint(
        "daily_prices",
        "valid_price_range",
        {
            check: `
                high >= low
                AND high >= open
                AND high >= close
                AND low <= open
                AND low <= close
            `
        }
    );

    // Volume cannot be negative
    pgm.addConstraint(
        "daily_prices",
        "non_negative_volume",
        {
            check: "volume >= 0"
        }
    );

    // 3. Store user's watchlist
    pgm.createTable("watchlist", {
        id: "id",
        instrument_id: {
            type: "integer",
            notNull: true,
            unique: true,
            references: "instruments(id)",
            onDelete: "CASCADE"
        },
        created_at: {
            type: "timestamp",
            default: pgm.func("current_timestamp")
        }
    });

    // Indexes for faster price lookups
    pgm.createIndex("daily_prices", "price_date");
    pgm.createIndex("daily_prices", [
        "instrument_id",
        "price_date"
    ]);
};

exports.down = (pgm) => {
    pgm.dropTable("watchlist");
    pgm.dropTable("daily_prices");
    pgm.dropTable("instruments");
};
