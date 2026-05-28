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
    const firstOfMonth = new Date(year, month, 1);
    const firstWeekday = firstOfMonth.getDay();
    const gridStartDate = new Date(year, month, 1 - firstWeekday);

    return Array.from({ length: 42 }, (_, index) => {
        const date = new Date(gridStartDate);
        date.setDate(gridStartDate.getDate() + index);

        return {
            date,
            inActiveMonth: date.getMonth() === month,
            events: events.filter((event) => {
                const eventDate = new Date(event.date);
                return (
                    eventDate.getFullYear() === date.getFullYear() &&
                    eventDate.getMonth() === date.getMonth() &&
                    eventDate.getDate() === date.getDate()
                );
            }),
        };
    });
}
