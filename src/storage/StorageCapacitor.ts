import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { CalendarEvent } from "../models/CalendarEvent";
import { YearEventsFile } from "../models/EventsFile";
import { EventStorage } from "../models/IEventStorage";

const BASE_FOLDER = "calendar";

const getPath = (year: number) => `${BASE_FOLDER}/events-${year}.json`;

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

/**
 * Reads the events file for a given year. If the file doesn't exist, it creates an empty one.
 * @param year The year for which to return the file
 * @returns The events file for the given year
 */
async function readYear(year: number): Promise<YearEventsFile> {
    try {
        const result = await Filesystem.readFile({
            path: getPath(year),
            directory: Directory.Data,
            encoding: Encoding.UTF8,
        });

        const parsed = JSON.parse(result.data as string);

        return {
            ...parsed,
            events: [...parsed.events].sort(compareEvents),
        };
    } catch {
        const empty = createEmptyYearFile(year);
        await writeYear(empty);
        return empty;
    }
}

/**
 * Writes the given year file to storage, replacing the existing one if it exists.
 * @param data The year file to write
 */
async function writeYear(data: YearEventsFile): Promise<void> {
    const normalized: YearEventsFile = {
        ...data,
        events: [...data.events].sort(compareEvents),
        updatedAt: new Date().toISOString(),
    };

    await Filesystem.writeFile({
        path: getPath(data.year),
        directory: Directory.Data,
        data: JSON.stringify(normalized, null, 2),
        encoding: Encoding.UTF8,
        recursive: true,
    });
}

/**
 * An implementation of EventStorage that uses Capacitor's Filesystem API to store events in JSON files on the device.
 * Each year's events are stored in a separate file named "events-{year}.json" inside the "calendar" folder.
 */
export const CapacitorEventStorage: EventStorage = {
    async loadYearEvents(year) {
        return readYear(year);
    },

    async saveYearEvents(data) {
        await writeYear(data);
    },

    async getEventsForMonth(year, month) {
        const file = await readYear(year);
        const prefix = `${year}-${String(month).padStart(2, "0")}-`;
        return file.events.filter((e) => e.date.startsWith(prefix));
    },

    async getEventsForDate(date) {
        const year = getYearFromDate(date);
        const file = await readYear(year);
        return file.events.filter((e) => e.date === date);
    },

    async getEventById(year, id) {
        const file = await readYear(year);
        return file.events.find((e) => e.id === id);
    },

    async upsertEvent(event) {
        const year = getYearFromDate(event.date);
        const file = await readYear(year);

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

        await writeYear(file);
        return updated;
    },

    async deleteEvent(year, id) {
        const file = await readYear(year);
        const before = file.events.length;

        file.events = file.events.filter((e) => e.id !== id);

        await writeYear(file);
        return file.events.length !== before;
    },
};
