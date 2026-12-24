
import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import {
    getInstruments,
    getWatchlist,
    addToWatchlist,
    removeFromWatchlist
} from "../services/api";

function WatchlistManager({ onWatchlistChange }) {
    const [instruments, setInstruments] = useState([]);
    const [watchlist, setWatchlist] = useState([]);
    const [selectedSymbol, setSelectedSymbol] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function loadWatchlist() {
        const [instrumentResponse, watchlistResponse] =
            await Promise.all([
                getInstruments(),
                getWatchlist()
            ]);

        setInstruments(instrumentResponse.data.data);
        setWatchlist(watchlistResponse.data.data);
    }

    useEffect(() => {
        loadWatchlist().catch(() => {
            setError("Unable to load stocks. Please refresh.");
        });
    }, []);

    async function handleAdd() {
        if (!selectedSymbol) {
            setError("Please select a stock first.");
            return;
        }

        setLoading(true);
        setError("");
        setSuccess("");

        try {
            await addToWatchlist(selectedSymbol);

            setSuccess(`${selectedSymbol} added successfully.`);
            setSelectedSymbol("");

            await loadWatchlist();
            onWatchlistChange();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to add stock."
            );
        } finally {
            setLoading(false);
        }
    }

    async function handleRemove(symbol) {
        setLoading(true);
        setError("");
        setSuccess("");

        try {
            await removeFromWatchlist(symbol);

            setSuccess(`${symbol} removed successfully.`);

            await loadWatchlist();
            onWatchlistChange();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to remove stock."
            );
        } finally {
            setLoading(false);
        }
    }

    const isAlreadyAdded = symbol =>
        watchlist.some(stock => stock.symbol === symbol);

    const availableCount = instruments.filter(
        instrument => !isAlreadyAdded(instrument.symbol)
    ).length;

    return (
        <section className="watchlist-panel">

            <div className="panel-heading">
                <div>
                    <h2>My Watchlist</h2>
                    <p>Manage your tracked stocks</p>
                </div>

                <span className="watchlist-count">
                    {watchlist.length} / {instruments.length}
                </span>
            </div>

            <div className="watchlist-add">
                <select
                    value={selectedSymbol}
                    onChange={event =>
                        setSelectedSymbol(event.target.value)
                    }
                >
                    <option value="">
                        Select a stock
                    </option>

                    {instruments.map(instrument => (
                        <option
                            key={instrument.symbol}
                            value={instrument.symbol}
                            disabled={isAlreadyAdded(instrument.symbol)}
                        >
                            {instrument.symbol} - {instrument.name}
                            {isAlreadyAdded(instrument.symbol)
                                ? " (Already added)"
                                : ""}
                        </option>
                    ))}
                </select>

                <button
                    onClick={handleAdd}
                    disabled={!selectedSymbol || loading}
                >
                    <Plus size={17} />
                    Add
                </button>
            </div>

            <p className="available-count">
                {availableCount} stocks available to add
            </p>

            {error && (
                <p className="error-message">{error}</p>
            )}

            {success && (
                <p className="success-message">{success}</p>
            )}

            <div className="watchlist-items">

                {watchlist.map(stock => (
                    <div
                        className="watchlist-item"
                        key={stock.symbol}
                    >
                        <div>
                            <strong>{stock.symbol}</strong>
                            <span>{stock.name}</span>
                        </div>

                        <button
                            className="remove-button"
                            onClick={() => handleRemove(stock.symbol)}
                            disabled={loading}
                            aria-label={`Remove ${stock.symbol}`}
                        >
                            <Trash2 size={17} />
                        </button>
                    </div>
                ))}

                {watchlist.length === 0 && (
                    <p>No stocks added yet. Select a stock above.</p>
                )}

                {availableCount === 0 && instruments.length > 0 && (
                    <p className="all-added-message">
                        All available stocks are already in your watchlist.
                    </p>
                )}

            </div>

        </section>
    );
}

export default WatchlistManager;
