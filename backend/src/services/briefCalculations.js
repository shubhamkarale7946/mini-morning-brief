
function calculateStockBrief(stock) {
    const records = stock.records;
    const current = records[0];

    if (records.length < 21) {
        return {
            symbol: stock.symbol,
            name: stock.name,
            sector: stock.sector,
            date: current.date,
            status: "Not enough history",
            flags: []
        };
    }

    const previous = records[1];
    const previous20 = records.slice(1, 21);

    const dayChange =
        ((current.close - previous.close) / previous.close) * 100;

    const averageVolume =
        previous20.reduce((sum, item) => sum + item.volume, 0) / 20;

    const volumeRatio = current.volume / averageVolume;

    const high20 = Math.max(...previous20.map(item => item.close));
    const low20 = Math.min(...previous20.map(item => item.close));

    const flags = [];

    if (Math.abs(dayChange) >= 5) {
        flags.push({
            type: "Critical",
            message: `Day change is ${dayChange.toFixed(2)}%`
        });
    }

    if (Math.abs(dayChange) >= 2 && Math.abs(dayChange) < 5) {
        flags.push({
            type: "Caution",
            message: `Day change is ${dayChange.toFixed(2)}%`
        });
    }

    if (volumeRatio >= 2) {
        flags.push({
            type: "Caution",
            message: `Volume is ${volumeRatio.toFixed(2)}x average`
        });
    }

    if (current.close > high20) {
        flags.push({
            type: "Info",
            message: "Close is above the previous 20-day high"
        });
    }

    if (current.close < low20) {
        flags.push({
            type: "Info",
            message: "Close is below the previous 20-day low"
        });
    }

    const summary =
        `${stock.name} closed at ${current.close.toFixed(2)}, ` +
        `with a ${dayChange.toFixed(2)}% day change and ` +
        `volume ${volumeRatio.toFixed(2)}x its 20-day average.`;

    return {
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
    };
}

function sortBrief(brief) {
    const severity = {
        Critical: 3,
        Caution: 2,
        Info: 1
    };

    return brief.sort((a, b) => {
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
}

module.exports = {
    calculateStockBrief,
    sortBrief
};
