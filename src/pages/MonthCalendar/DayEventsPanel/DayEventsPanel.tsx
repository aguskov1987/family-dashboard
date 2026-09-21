import { IonButton } from "@ionic/react";
import { CalendarEvent } from "../../../models/CalendarEvent";
import "./DayEventsPanel.scss";
import EventSection from "../EventSection/EventSection";

type DayEventsPanelProps = {
    events: CalendarEvent[];
    onNewEvent: () => void;
    onEditEvent: (event: CalendarEvent) => void;
    onCancel: () => void;
};

const DayEventsPanel = ({
    events,
    onNewEvent,
    onEditEvent,
    onCancel,
}: DayEventsPanelProps) => {
    const handleEventClick = (event: CalendarEvent) => {
        onEditEvent(event);
    };

    return (
        <div className="day-events">
            <div className="event-list">
                <div className="event-list-empty" hidden={events.length > 0}>
                    No events for this day.
                </div>

                {events.map((event) => (
                    <EventSection
                        key={event.id}
                        eventDetails={event}
                        onClick={handleEventClick}
                        size="medium"
                    />
                ))}
            </div>

            <div className="events-controls">
                <IonButton expand="block" color="light" onClick={onNewEvent}>
                    New Event
                </IonButton>
                <IonButton expand="block" color="warning" onClick={onCancel}>
                    Cancel
                </IonButton>
            </div>
        </div>
    );
};

export default DayEventsPanel;
