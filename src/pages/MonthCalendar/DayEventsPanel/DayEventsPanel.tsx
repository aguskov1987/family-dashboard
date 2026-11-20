import { IonButton } from "@ionic/react";
import { CalendarEvent } from "../../../models/CalendarEvent";
import "./DayEventsPanel.scss";
import EventSection from "../EventSection/EventSection";

type DayEventsPanelProps = {
    selectedDay: Date | null;
    events: CalendarEvent[];
    onNewEvent: () => void;
    onEditEvent: (event: CalendarEvent) => void;
    onCancel: () => void;
};

const DayEventsPanel = ({
    selectedDay,
    events,
    onNewEvent,
    onEditEvent,
    onCancel,
}: DayEventsPanelProps) => {
    const handleEventClick = (event: CalendarEvent) => {
        onEditEvent(event);
    };

    const formatDate = (date: Date | null) => {
        if (!date) return "";
        const options: Intl.DateTimeFormatOptions = {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
        };
        return date.toLocaleDateString(undefined, options);
    };

    return (
        <div className="day-events">
            <div className="event-list">
                <div className="event-list-title" hidden={events.length > 0}>
                    {"No events for " + formatDate(selectedDay)}
                </div>

                <div className="event-list-title" hidden={events.length <= 0}>
                    {"Events for " + formatDate(selectedDay)}
                </div>

                {events.map((event) => (
                    <EventSection
                        key={event.id}
                        eventDetails={event}
                        onClick={handleEventClick}
                    />
                ))}
            </div>

            <div className="events-controls">
                <IonButton
                    size="small"
                    expand="block"
                    color="light"
                    onClick={onNewEvent}
                >
                    New Event
                </IonButton>
                <IonButton
                    size="small"
                    expand="block"
                    color="warning"
                    onClick={onCancel}
                >
                    Close
                </IonButton>
            </div>
        </div>
    );
};

export default DayEventsPanel;
