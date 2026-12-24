
const {
    calculateStockBrief,
    sortBrief
} = require("../src/services/briefCalculations");

function createStock(currentClose, currentVolume, previousClose = 100) {
    const previous20 = Array.from({ length: 20 }, (_, index) => ({
        date: `2026-12-${String(16 - index).padStart(2, "0")}`,
        close: 100,
        volume: 1000
    }));

    previous20[0].close = previousClose;

    return {
        symbol: "TESTSTOCK",
        name: "Test Stock",
        sector: "Testing",
        records: [
            {
                date: "2026-12-17",
                close: currentClose,
                volume: currentVolume
            },
            ...previous20
        ]
    };
}

describe("Morning Brief Calculations", () => {

    test("should calculate day change percentage", () => {
        const result = calculateStockBrief(createStock(110, 1000));
        expect(result.dayChange).toBe(10);
    });

    test("should calculate volume ratio", () => {
        const result = calculateStockBrief(createStock(100, 2000));
        expect(result.volumeRatio).toBe(2);
    });

    test("should calculate previous 20-day high and low", () => {
        const stock = createStock(100, 1000);
        stock.records[2].close = 120;
        stock.records[3].close = 80;

        const result = calculateStockBrief(stock);

        expect(result.high20).toBe(120);
        expect(result.low20).toBe(80);
    });

    test("should identify insufficient historical data", () => {
        const stock = createStock(110, 1000);
        stock.records = stock.records.slice(0, 10);

        const result = calculateStockBrief(stock);

        expect(result.status).toBe("Not enough history");
        expect(result.flags).toEqual([]);
    });

    test("should generate Critical flag for 5% or higher change", () => {
        const result = calculateStockBrief(createStock(105, 1000));

        expect(result.flags.some(flag => flag.type === "Critical")).toBe(true);
    });

    test("should generate Caution flag for 2% to less than 5% change", () => {
        const result = calculateStockBrief(createStock(103, 1000));

        expect(result.flags.some(flag => flag.type === "Caution")).toBe(true);
    });

    test("should generate Caution flag for volume ratio of 2x", () => {
        const result = calculateStockBrief(createStock(100, 2000));

        expect(result.flags.some(flag =>
            flag.type === "Caution" &&
            flag.message.includes("Volume")
        )).toBe(true);
    });

    test("should generate Info flag when close is above 20-day high", () => {
        const result = calculateStockBrief(createStock(110, 1000));

        expect(result.flags.some(flag =>
            flag.type === "Info" &&
            flag.message.includes("above")
        )).toBe(true);
    });

    test("should generate Info flag when close is below 20-day low", () => {
        const result = calculateStockBrief(createStock(90, 1000));

        expect(result.flags.some(flag =>
            flag.type === "Info" &&
            flag.message.includes("below")
        )).toBe(true);
    });

});

describe("Morning Brief Sorting", () => {

    test("should sort stocks by severity and then absolute day change", () => {
        const stocks = [
            { symbol: "INFO", dayChange: 8, flags: [{ type: "Info" }] },
            { symbol: "CAUTION", dayChange: 3, flags: [{ type: "Caution" }] },
            { symbol: "CRITICAL_LOW", dayChange: -6, flags: [{ type: "Critical" }] },
            { symbol: "CRITICAL_HIGH", dayChange: 7, flags: [{ type: "Critical" }] }
        ];

        sortBrief(stocks);

        expect(stocks.map(stock => stock.symbol)).toEqual([
            "CRITICAL_HIGH",
            "CRITICAL_LOW",
            "CAUTION",
            "INFO"
        ]);
    });

});
