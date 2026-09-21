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

export function createUniqueId(): string {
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
        const file = readYear(year);
        return file.events.find((e) => e.id === id);
    },

    async upsertEvent(event) {
        // if it's a new event, generate an id
        if (!event.id) {
            event.id = createUniqueId();
        }

        const year = getYearFromDate(event.date);
        const file = readYear(year);

        const index = file.events.findIndex((e) => e.id === event.id);
        const now = new Date().toISOString();

        let updated: CalendarEvent = {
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

        writeYear(file);
        return updated;
    },

    async deleteEvent(year, id, deleteRepeats) {
        const file = readYear(year);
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

        writeYear(file);
        return file.events.length !== before;
    },

    async getEventsForDateRange(startDate: string, endDate: string) {
        const startYear = getYearFromDate(startDate);
        const endYear = getYearFromDate(endDate);

        let events: CalendarEvent[] = [];

        for (let year = startYear; year <= endYear; year++) {
            const file = readYear(year);
            events = events.concat(
                file.events.filter(
                    (e) => e.date >= startDate && e.date <= endDate,
                ),
            );
        }

        return events.sort(compareEvents);
    },
};
