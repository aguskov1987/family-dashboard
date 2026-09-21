import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { CalendarEvent } from "../models/CalendarEvent";
import { YearEventsFile } from "../models/EventsFile";
import { EventStorage } from "../models/IEventStorage";
import { createUniqueId } from "./StorageLocal";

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
        let events = file.events.filter((e) => e.date === date);

        // load the repeats of the events if any contain the series id
        events.forEach((event) => {
            if (event.seriesId) {
                const repeats = file.events.filter(
                    (e) => e.seriesId === event.seriesId && e.id !== event.id,
                );
                event.repeats = repeats.map((e) => e.date);
            }
        });

        return events;
    },

    async getEventById(year, id) {
        const file = await readYear(year);
        return file.events.find((e) => e.id === id);
    },

    async upsertEvent(event) {
        // if it's a new event, generate an id
        if (!event.id) {
            event.id = createUniqueId();
        }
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
            // update existing event
            file.events[index] = updated;
            if (updated.seriesId) {
                // if the event has repeats, remove and re-add all repeats of the event
                file.events = file.events.filter(
                    (e) =>
                        e.seriesId !== updated.seriesId || e.id === updated.id,
                );

                for (const repeatDate of event.repeats) {
                    let repeat = {
                        ...event,
                        date: repeatDate,
                        id: createUniqueId(),
                        seriesId: updated.seriesId,
                    };
                    file.events.push(repeat);
                }
            }
        } else {
            // insert new event
            if (updated.repeats.length > 0) {
                updated.seriesId = createUniqueId();
            }
            file.events.push(updated);

            // also insert the repeats of the event
            for (const repeatDate of event.repeats) {
                let repeat = {
                    ...event,
                    date: repeatDate,
                    id: createUniqueId(),
                    seriesId: updated.seriesId,
                };
                file.events.push(repeat);
            }
        }

        await writeYear(file);
        return updated;
    },

    async deleteEvent(year, id, deleteRepeats) {
        const file = await readYear(year);
        const before = file.events.length;

        if (deleteRepeats) {
            const event = file.events.find((e) => e.id === id);
            if (event && event.seriesId) {
                file.events = file.events.filter(
                    (e) => e.seriesId !== event.seriesId || e.id === id,
                );
            }
        } else {
            file.events = file.events.filter((e) => e.id !== id);
        }

        await writeYear(file);
        return file.events.length !== before;
    },

    async getEventsForDateRange(startDate: string, endDate: string) {
        const startYear = getYearFromDate(startDate);
        const endYear = getYearFromDate(endDate);

        let events: CalendarEvent[] = [];

        for (let year = startYear; year <= endYear; year++) {
            const file = await readYear(year);
            events = events.concat(
                file.events.filter(
                    (e) => e.date >= startDate && e.date <= endDate,
                ),
            );
        }

        return events.sort(compareEvents);
    },
};
