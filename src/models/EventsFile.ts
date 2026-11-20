import { CalendarEvent } from "./CalendarEvent";

export interface EventsFile {
    events: CalendarEvent[];
    updatedAt: string; // ISO string
}
