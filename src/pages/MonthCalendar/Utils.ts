import { CalendarEvent } from "../../models/CalendarEvent";
import { CalendarCell } from "./Types";

export const WEEKDAY_LABELS = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
];

export function buildMonthCells(
    year: number,
    month: number,
    events: CalendarEvent[],
): CalendarCell[] {
    const firstWeekday = new Date(year, month, 1).getDay();

    return Array.from({ length: 42 }, (_, index) => {
        // Construct each date in local time
        const date = new Date(year, month, 1 - firstWeekday + index);

        // Calendar date in YYYY-MM-DD format
        const dateKey = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0"),
        ].join("-");

        return {
            date,
            inActiveMonth: date.getMonth() === month,
            events: events.filter((event) => {
                // Extract the calendar date without timezone conversion
                const eventDateKey =
                    event.year +
                    "-" +
                    String(event.month + 1).padStart(2, "0") +
                    "-" +
                    String(event.day).padStart(2, "0");

                return eventDateKey === dateKey;
            }),
        };
    });
}
