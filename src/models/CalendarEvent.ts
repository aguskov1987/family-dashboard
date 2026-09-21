export type EventType = "event" | "appointment" | "birthday" | "reminder";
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
    date: string; // ISO date
    startTime?: string; // ISO date
    endTime?: string; // ISO date
    allDay?: boolean;
    notes?: string;
    familyMembers?: FamilyMember[];
    createdAt: string; // ISO string
    updatedAt: string; // ISO string
    repeats: string[]; //Array of dates to repeat the event on, in ISO format
    seriesId?: string;
}
