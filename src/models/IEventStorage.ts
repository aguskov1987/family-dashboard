import { CalendarEvent } from "./CalendarEvent";
import { EventsFile } from "./EventsFile";

export interface EventStorage {
    loadEvents(): Promise<EventsFile>;
    saveEvents(data: EventsFile): Promise<void>;

    getEventById(id: string): Promise<CalendarEvent | undefined>;
    getEventsForMonth(year: number, month: number): Promise<CalendarEvent[]>;
    getEventsForDate(date: Date): Promise<CalendarEvent[]>;
    getEventsForDateRange(
        startDate: Date,
        endDate: Date,
    ): Promise<CalendarEvent[]>;
    getEventsInGroup(groupId: string): Promise<CalendarEvent[]>;

    upsertEvent(event: CalendarEvent): Promise<CalendarEvent>;
    upsertEventGroup(eventRepeats: CalendarEvent[]): Promise<void>;
    deleteEvent(id: string): Promise<boolean>;
}
