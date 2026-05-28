import { CalendarEvent } from "./CalendarEvent";

export interface YearEventsFile {
    year: number;
    events: CalendarEvent[];
    updatedAt: string; // ISO string
}
