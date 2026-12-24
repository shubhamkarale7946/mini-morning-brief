
import { Sun } from "lucide-react";

function Header({ date, onDateChange }) {
    return (
        <header className="header">
            <div className="brand">
                <div className="brand-icon">
                    <Sun size={24} />
                </div>

                <div>
                    <h1>Morning Brief</h1>
                    <p>Your daily market overview</p>
                </div>
            </div>

            <div className="date-selector">
                <label htmlFor="brief-date">Brief date</label>

                <input
                    id="brief-date"
                    type="date"
                    value={date}
                    onChange={(event) =>
                        onDateChange(event.target.value)
                    }
                />
            </div>
        </header>
    );
}

export default Header;
