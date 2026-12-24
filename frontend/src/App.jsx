
import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

import Header from "./components/Header";
import SummaryCards from "./components/SummaryCards";
import StockCard from "./components/StockCard";
import WatchlistManager from "./components/WatchlistManager";

import { getBrief } from "./services/api";

import "./App.css";

function App() {
    const [brief, setBrief] = useState(null);
    const [date, setDate] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadBrief = useCallback(async (selectedDate) => {
        setLoading(true);
        setError("");

        try {
            const response = await getBrief(selectedDate);

            setBrief(response.data.data);
            setDate(response.data.data.date);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to load Morning Brief."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadBrief();
    }, [loadBrief]);

    function handleDateChange(newDate) {
        setDate(newDate);
        loadBrief(newDate);
    }

    const refreshBrief = () => {
        loadBrief(date || undefined);
    };

    return (
        <div className="app-container">
            <Header
                date={date}
                onDateChange={handleDateChange}
            />

            <main className="dashboard">
                <div className="dashboard-heading">
                    <div>
                        <h2>Market Overview</h2>
                        <p>
                            Your stocks, summarized in one place.
                        </p>
                    </div>

                    <button
                        className="refresh-button"
                        onClick={refreshBrief}
                        disabled={loading}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>
                </div>

                {loading && (
                    <div className="loading-state">
                        Loading Morning Brief...
                    </div>
                )}

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                {!loading && brief && (
                    <>
                        <SummaryCards stocks={brief.stocks} />

                        <div className="dashboard-layout">
                            <section className="brief-section">
                                <div className="section-heading">
                                    <div>
                                        <h2>Stock Brief</h2>
                                        <p>
                                            {brief.totalStocks} stocks
                                            · {brief.date}
                                        </p>
                                    </div>
                                </div>

                                <div className="stock-grid">
                                    {brief.stocks.map(stock => (
                                        <StockCard
                                            key={stock.symbol}
                                            stock={stock}
                                        />
                                    ))}
                                </div>
                            </section>

                            <WatchlistManager
                                onWatchlistChange={refreshBrief}
                            />
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}

export default App;
