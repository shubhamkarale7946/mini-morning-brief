
import { AlertTriangle, Activity, Eye } from "lucide-react";

function SummaryCards({ stocks }) {
    const critical = stocks.filter(stock =>
        stock.flags?.some(flag => flag.type === "Critical")
    ).length;

    const caution = stocks.filter(stock =>
        stock.flags?.some(flag => flag.type === "Caution")
    ).length;

    const total = stocks.length;

    const cards = [
        {
            title: "Watchlist Stocks",
            value: total,
            icon: Eye,
            color: "blue"
        },
        {
            title: "Critical Alerts",
            value: critical,
            icon: AlertTriangle,
            color: "red"
        },
        {
            title: "Caution Alerts",
            value: caution,
            icon: Activity,
            color: "orange"
        }
    ];

    return (
        <section className="summary-grid">
            {cards.map((card) => {
                const Icon = card.icon;

                return (
                    <div className="summary-card" key={card.title}>
                        <div className={`summary-icon ${card.color}`}>
                            <Icon size={22} />
                        </div>

                        <div>
                            <p>{card.title}</p>
                            <h2>{card.value}</h2>
                        </div>
                    </div>
                );
            })}
        </section>
    );
}

export default SummaryCards;
