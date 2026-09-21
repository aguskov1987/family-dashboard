import { CalendarEvent } from "./CalendarEvent";
import { YearEventsFile } from "./EventsFile";

export interface EventStorage {
    loadYearEvents(year: number): Promise<YearEventsFile>;
    saveYearEvents(data: YearEventsFile): Promise<void>;
    getEventsForMonth(year: number, month: number): Promise<CalendarEvent[]>;
    getEventsForDate(date: string): Promise<CalendarEvent[]>;
    getEventsForDateRange(
        startDate: string,
        endDate: string,
    ): Promise<CalendarEvent[]>;
    getEventById(year: number, id: string): Promise<CalendarEvent | undefined>;
    upsertEvent(event: CalendarEvent): Promise<CalendarEvent>;
    deleteEvent(
        year: number,
        id: string,
        deleteRepeats: boolean,
    ): Promise<boolean>;
}
