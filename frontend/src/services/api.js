
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000",
    headers: {
        "Content-Type": "application/json"
    }
});

export const getBrief = (date) => {
    return api.get("/brief", {
        params: date ? { date } : {}
    });
};

export const getInstruments = () => {
    return api.get("/instruments");
};

export const getWatchlist = () => {
    return api.get("/watchlist");
};

export const addToWatchlist = (symbol) => {
    return api.post("/watchlist", { symbol });
};

export const removeFromWatchlist = (symbol) => {
    return api.delete(`/watchlist/${symbol}`);
};

export default api;
