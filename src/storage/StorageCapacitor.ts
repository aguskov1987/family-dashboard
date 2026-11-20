import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { CalendarEvent, compareCalendarEvents } from "../models/CalendarEvent";
import { EventsFile } from "../models/EventsFile";
import { EventStorage } from "../models/IEventStorage";

const getPath = () => "calendar/events.json";

function createEmptyFile(): EventsFile {
    return {
        events: [],
        updatedAt: new Date().toISOString(),
    };
}

async function readFile(): Promise<EventsFile> {
    try {
        const result = await Filesystem.readFile({
            path: getPath(),
            directory: Directory.Data,
            encoding: Encoding.UTF8,
        });

        const parsed = JSON.parse(result.data as string);

        return {
            ...parsed,
            events: [...parsed.events].sort(compareCalendarEvents),
        };
    } catch {
        const empty = createEmptyFile();
        await writeFile(empty);
        return empty;
    }
}

/**
 * Writes the given file to storage, replacing the existing one if it exists.
 * @param data The file to write
 */
async function writeFile(data: EventsFile): Promise<void> {
    const normalized: EventsFile = {
        ...data,
        events: [...data.events].sort(compareCalendarEvents),
        updatedAt: new Date().toISOString(),
    };

    await Filesystem.writeFile({
        path: getPath(),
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
    async loadEvents() {
        const file = await readFile();
        await writeFile(file); // ensure exists
        return file;
    },

    async saveEvents(data) {
        writeFile(data);
    },

    async getEventsForMonth(year, month) {
        const file = await readFile();
        return file.events.filter((e) => e.year === year && e.month === month);
    },

    async getEventsForDate(date) {
        const file = await readFile();

        const year = date.getFullYear();
        const month = date.getMonth();
        const day = date.getDate();

        return file.events.filter(
            (e) => e.year === year && e.month === month && e.day === day,
        );
    },

    async getEventsInGroup(groupId) {
        const file = await readFile();
        return file.events.filter((e) => e.groupId === groupId);
    },

    async getEventById(id) {
        const file = await readFile();
        return file.events.find((e) => e.id === id);
    },

    async getEventsForDateRange(startDate: Date, endDate: Date) {
        let events: CalendarEvent[] = [];
        const file = await readFile();
        for (const event of file.events) {
            const eventDate = new Date(event.year, event.month, event.day);
            if (eventDate >= startDate && eventDate <= endDate) {
                events.push(event);
            }
        }
        return events;
    },

    async upsertEvent(event) {
        const file = await readFile();

        const index = file.events.findIndex((e) => e.id === event.id);
        const now = new Date().toISOString();

        let updated: CalendarEvent = {
            ...event,
            createdAt: file.events[index]?.createdAt ?? now,
            updatedAt: now,
        };

        if (index >= 0) {
            // * update existing event
            file.events[index] = updated;
        } else {
            // * insert new event
            file.events.push(updated);
        }

        writeFile(file);
        return updated;
    },

    async upsertEventGroup(eventRepeats) {
        const file = await readFile();
        const now = new Date().toISOString();

        for (const event of eventRepeats) {
            const index = file.events.findIndex((e) => e.id === event.id);
            let updated: CalendarEvent = {
                ...event,
                createdAt: file.events[index]?.createdAt ?? now,
                updatedAt: now,
            };

            if (index >= 0) {
                // * update existing event
                file.events[index] = updated;
            } else {
                // * insert new event
                file.events.push(updated);
            }
        }

        writeFile(file);
    },

    async deleteEvent(id) {
        const file = await readFile();
        const before = file.events.length;

        file.events = file.events.filter((e) => e.id !== id);

        writeFile(file);
        return file.events.length !== before;
    },
};
