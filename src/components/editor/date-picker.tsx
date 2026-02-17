"use client";

const MONTHS = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 30 }, (_, i) => currentYear - i + 5);

interface MonthYearPickerProps {
    value: string;
    onChange: (value: string) => void;
    showPresent?: boolean;
    placeholder?: string;
}

/**
 * Parses a date string like "Jan 2024" into { month, year }.
 * Returns empty strings if the format doesn't match.
 */
function parseMonthYear(value: string): { month: string; year: string } {
    if (!value || value === "Present") return { month: "", year: "" };
    const parts = value.split(" ");
    if (parts.length === 2 && MONTHS.includes(parts[0])) {
        return { month: parts[0], year: parts[1] };
    }
    // Fallback: try to preserve existing free-text values
    return { month: "", year: "" };
}

export function MonthYearPicker({
    value,
    onChange,
    showPresent = false,
    placeholder = "Select",
}: MonthYearPickerProps) {
    const isPresent = value === "Present";
    const { month, year } = parseMonthYear(value);

    const handleMonthChange = (newMonth: string) => {
        if (newMonth && year) {
            onChange(`${newMonth} ${year}`);
        } else if (newMonth) {
            onChange(`${newMonth} ${currentYear}`);
        } else {
            onChange("");
        }
    };

    const handleYearChange = (newYear: string) => {
        if (month && newYear) {
            onChange(`${month} ${newYear}`);
        } else if (newYear) {
            onChange(`Jan ${newYear}`);
        } else {
            onChange("");
        }
    };

    const handlePresentToggle = () => {
        onChange(isPresent ? "" : "Present");
    };

    return (
        <div className="flex items-center gap-2">
            {/* Month Select */}
            <select
                value={isPresent ? "" : month}
                onChange={(e) => handleMonthChange(e.target.value)}
                disabled={isPresent}
                className="input-ruled flex-1 appearance-none bg-transparent cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed text-sm"
            >
                <option value="">Month</option>
                {MONTHS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                ))}
            </select>

            {/* Year Select */}
            <select
                value={isPresent ? "" : year}
                onChange={(e) => handleYearChange(e.target.value)}
                disabled={isPresent}
                className="input-ruled flex-1 appearance-none bg-transparent cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed text-sm"
            >
                <option value="">Year</option>
                {YEARS.map((y) => (
                    <option key={y} value={String(y)}>{y}</option>
                ))}
            </select>

            {/* Present Checkbox */}
            {showPresent && (
                <label className="flex items-center gap-1.5 cursor-pointer shrink-0">
                    <input
                        type="checkbox"
                        checked={isPresent}
                        onChange={handlePresentToggle}
                        className="w-3.5 h-3.5 accent-signal cursor-pointer"
                    />
                    <span className="label-mono text-[10px] text-graphite">NOW</span>
                </label>
            )}
        </div>
    );
}
