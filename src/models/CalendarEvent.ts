export type EventType = "event" | "tag";
export type EventState = "future" | "ongoing" | "past";

export type FamilyMember = {
    id: string;
    name: string;
    color: string; // Hex color code for UI representation
};

export interface CalendarEvent {
    id: string;
    type: EventType;
    state: EventState;

    title: string;
    notes?: string;
    familyMembers?: FamilyMember[];

    year: number;
    month: number; // 0-11
    day: number; // 1-31
    startHour: number; // 0-23
    startMinute: number; // 0-59
    endHour: number; // 0-23
    endMinute: number; // 0-59

    createdAt: string; // ISO string
    updatedAt: string; // ISO string
    groupId: string;
}

export function compareCalendarEvents(
    a: CalendarEvent,
    b: CalendarEvent,
): number {
    const dateA = new Date(
        a.year,
        a.month - 1,
        a.day,
        a.startHour,
        a.startMinute,
    );
    const dateB = new Date(
        b.year,
        b.month - 1,
        b.day,
        b.startHour,
        b.startMinute,
    );
    return dateA.getTime() - dateB.getTime();
}
