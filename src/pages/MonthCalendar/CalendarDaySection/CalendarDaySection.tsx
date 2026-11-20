import { FC } from "react";
import { CalendarEvent } from "../../../models/CalendarEvent";

import "./CalendarDaySection.scss";
import { IonBadge } from "@ionic/react";

const CalendarDaySection: FC<{
    date: Date;
    isToday: boolean;
    eventDetails: CalendarEvent[];
    clickHandler: (date: Date) => void;
}> = ({ date, isToday, eventDetails, clickHandler }) => {
    return (
        <div
            className={`day-cell ${isToday ? "today" : ""}`}
            onTouchStart={() => clickHandler(date)}
            onClick={() => clickHandler(date)}
        >
            <span>{date.getDate()}</span>
            <div className="event-indicators">
                {eventDetails.map((d) => (
                    <IonBadge
                        key={d.id}
                        style={{
                            backgroundColor:
                                (d.familyMembers &&
                                    d.familyMembers[0]?.color) ||
                                "gray",
                            color: "black",
                            fontSize: "0.5em",
                        }}
                    >
                        {d.familyMembers &&
                            d.familyMembers[0]?.name.slice(0, 3).toUpperCase()}
                    </IonBadge>
                ))}
            </div>
        </div>
    );
};

export default CalendarDaySection;
