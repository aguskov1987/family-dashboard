import { FC } from "react";
import "./EventSection.scss";
import { CalendarEvent } from "../../../models/CalendarEvent";

const EventSection: FC<{
    eventDetails: CalendarEvent;
    onClick: (calendarEvent: CalendarEvent) => void;
}> = ({ eventDetails, onClick }) => {
    function buildBackground(
        eventDetails: CalendarEvent,
    ): import("csstype").Property.Background<string | number> | undefined {
        if (
            !eventDetails.familyMembers ||
            eventDetails.familyMembers.length === 0
        ) {
            return undefined;
        }

        if (eventDetails.familyMembers.length === 1) {
            return eventDetails.familyMembers[0].color;
        } else {
            const members = eventDetails.familyMembers;
            const segmentSize = 100 / members.length;

            const gradientStops = members
                .map((member, index) => {
                    const start = index * segmentSize;
                    const end = (index + 1) * segmentSize;

                    return `${member.color} ${start}%, ${member.color} ${end}%`;
                })
                .join(", ");

            return `linear-gradient(110deg, ${gradientStops})`;
        }
    }

    function formatTime(
        hours: number,
        minutes: number,
    ): import("react").ReactNode {
        const ampm = hours >= 12 ? "PM" : "AM";
        const formattedHours = hours % 12 || 12;
        const formattedMinutes = minutes.toString().padStart(2, "0");
        return `${formattedHours}:${formattedMinutes} ${ampm}`;
    }

    function formatNames(
        familyMembers: { name: string }[] | undefined,
    ): string {
        if (!familyMembers || familyMembers.length === 0) return "";
        return familyMembers.map((member) => member.name).join(", ");
    }

    return (
        <div
            className="event-section"
            style={{
                background: buildBackground(eventDetails),
                opacity: eventDetails.state === "past" ? 0.2 : 1,
            }}
            onTouchStart={() => onClick(eventDetails)}
            onClick={() => onClick(eventDetails)}
        >
            <div className="event-section-time">
                {formatTime(eventDetails.startHour, eventDetails.startMinute)} -{" "}
                {formatTime(eventDetails.endHour, eventDetails.endMinute)} |{" "}
                {formatNames(eventDetails.familyMembers)}
            </div>
            <div className="event-section-title">{eventDetails.title}</div>
            <div className="event-section-description">
                {eventDetails.notes}
            </div>
        </div>
    );
};

export default EventSection;
