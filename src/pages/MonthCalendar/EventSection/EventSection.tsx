import { FC } from "react";
import "./EventSection.scss";
import { CalendarEvent } from "../../../models/CalendarEvent";

const EventSection: FC<{
    eventDetails: CalendarEvent;
    onClick: (calendarEvent: CalendarEvent) => void;
    size: "small" | "medium" | "large";
}> = ({ eventDetails, onClick, size }) => {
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
        startTime: string | undefined,
    ): import("react").ReactNode {
        if (!startTime) return "All Day";
        const date = new Date(startTime);
        const hours = date.getHours();
        const minutes = date.getMinutes();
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
            <div
                className="event-section-time"
                style={{ fontSize: size === "small" ? "0.8rem" : "1rem" }}
            >
                {formatTime(eventDetails.startTime)} -{" "}
                {formatTime(eventDetails.endTime)} |{" "}
                {formatNames(eventDetails.familyMembers)}
            </div>
            {size === "medium" && <hr />}
            <div
                className="event-section-title"
                style={{ fontSize: size === "small" ? "0.8rem" : "1rem" }}
            >
                {eventDetails.title}
            </div>
            <div
                className="event-section-description"
                style={{ fontSize: size === "small" ? "0.8rem" : "1rem" }}
            >
                {eventDetails.notes}
            </div>
        </div>
    );
};

export default EventSection;
