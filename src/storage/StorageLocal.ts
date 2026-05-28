import { CalendarEvent } from "../models/CalendarEvent";
import { YearEventsFile } from "../models/EventsFile";
import { EventStorage } from "../models/IEventStorage";

const PREFIX = "calendar";

const getKey = (year: number) => `${PREFIX}:events-${year}`;

function createEmptyYearFile(year: number): YearEventsFile {
    return {
        year,
        events: [],
        updatedAt: new Date().toISOString(),
    };
}

function compareEvents(a: CalendarEvent, b: CalendarEvent): number {
    const aKey = `${a.date} ${a.startTime ?? "00:00"} ${a.title}`;
    const bKey = `${b.date} ${b.startTime ?? "00:00"} ${b.title}`;
    return aKey.localeCompare(bKey);
}

function getYearFromDate(date: string): number {
    return Number(date.slice(0, 4));
}

function readYear(year: number): YearEventsFile {
    const raw = localStorage.getItem(getKey(year));
    if (!raw) return createEmptyYearFile(year);

    try {
        const parsed = JSON.parse(raw);
        return {
            ...parsed,
            events: [...parsed.events].sort(compareEvents),
        };
    } catch {
        return createEmptyYearFile(year);
    }
}

function writeYear(data: YearEventsFile) {
    const normalized: YearEventsFile = {
        ...data,
        events: [...data.events].sort(compareEvents),
        updatedAt: new Date().toISOString(),
    };

    localStorage.setItem(getKey(data.year), JSON.stringify(normalized));
}

export function createEventId(): string {
    return crypto.randomUUID();
}

export const BrowserEventStorage: EventStorage = {
    async loadYearEvents(year) {
        const file = readYear(year);
        writeYear(file); // ensure exists
        return file;
    },

    async saveYearEvents(data) {
        writeYear(data);
    },

    async getEventsForMonth(year, month) {
        const file = readYear(year);
        const prefix = `${year}-${String(month + 1).padStart(2, "0")}-`;
        return file.events.filter((e) => e.date.startsWith(prefix));
    },

    async getEventsForDate(date) {
        const year = getYearFromDate(date);
        const file = readYear(year);
        return file.events.filter((e) => e.date === date);
    },

    async getEventById(year, id) {
        const file = readYear(year);
        return file.events.find((e) => e.id === id);
    },

    async upsertEvent(event) {
        const year = getYearFromDate(event.date);
        const file = readYear(year);

        const index = file.events.findIndex((e) => e.id === event.id);
        const now = new Date().toISOString();

        const updated: CalendarEvent = {
            ...event,
            createdAt: file.events[index]?.createdAt ?? now,
            updatedAt: now,
        };

        if (index >= 0) {
            file.events[index] = updated;
        } else {
            file.events.push(updated);
        }

        writeYear(file);
        return updated;
    },

    async deleteEvent(year, id) {
        const file = readYear(year);
        const before = file.events.length;

        file.events = file.events.filter((e) => e.id !== id);

        writeYear(file);
        return file.events.length !== before;
    },
};
