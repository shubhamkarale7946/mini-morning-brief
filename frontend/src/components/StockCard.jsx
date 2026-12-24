
import {
    TrendingUp,
    TrendingDown,
    Minus,
    Activity
} from "lucide-react";

function StockCard({ stock }) {
    const isPositive = stock.dayChange > 0;
    const isNegative = stock.dayChange < 0;

    const TrendIcon = isPositive
        ? TrendingUp
        : isNegative
            ? TrendingDown
            : Minus;

    const getFlagClass = (type) => {
        switch (type) {
            case "Critical":
                return "flag-critical";
            case "Caution":
                return "flag-caution";
            default:
                return "flag-info";
        }
    };

    return (
        <article className="stock-card">
            <div className="stock-card-header">
                <div>
                    <h3>{stock.symbol}</h3>
                    <p>{stock.name}</p>
                </div>

                {stock.status === "Not enough history" ? (
                    <span className="history-badge">
                        Insufficient history
                    </span>
                ) : (
                    <span className="sector-badge">
                        {stock.sector}
                    </span>
                )}
            </div>

            {stock.status === "Not enough history" ? (
                <div className="no-history">
                    Not enough historical data to calculate this brief.
                </div>
            ) : (
                <>
                    <div className="stock-price-section">
                        <h2>
                            ₹{Number(stock.close).toFixed(2)}
                        </h2>

                        <div className={`day-change ${
                            isPositive
                                ? "positive"
                                : isNegative
                                    ? "negative"
                                    : "neutral"
                        }`}>
                            <TrendIcon size={17} />
                            {isPositive ? "+" : ""}
                            {stock.dayChange.toFixed(2)}%
                        </div>
                    </div>

                    <div className="stock-metrics">
                        <div>
                            <span>Previous Close</span>
                            <strong>
                                ₹{stock.previousClose.toFixed(2)}
                            </strong>
                        </div>

                        <div>
                            <span>Volume Ratio</span>
                            <strong>
                                {stock.volumeRatio.toFixed(2)}x
                            </strong>
                        </div>

                        <div>
                            <span>20-Day High</span>
                            <strong>₹{stock.high20.toFixed(2)}</strong>
                        </div>

                        <div>
                            <span>20-Day Low</span>
                            <strong>₹{stock.low20.toFixed(2)}</strong>
                        </div>
                    </div>

                    <div className="stock-flags">
                        {stock.flags.length === 0 ? (
                            <span className="no-flags">
                                <Activity size={15} />
                                No alerts
                            </span>
                        ) : (
                            stock.flags.map((flag, index) => (
                                <div
                                    className={`flag ${getFlagClass(flag.type)}`}
                                    key={`${flag.type}-${index}`}
                                >
                                    <strong>{flag.type}</strong>
                                    <span>{flag.message}</span>
                                </div>
                            ))
                        )}
                    </div>

                    <p className="stock-summary">
                        {stock.summary}
                    </p>
                </>
            )}
        </article>
    );
}

export default StockCard;
