import { IonButton, IonIcon, IonPage } from "@ionic/react";
import { homeOutline } from "ionicons/icons";
import { useParams } from "react-router-dom";
import "./WeekView.scss";
import { useEffect, useState } from "react";
import { getStorage } from "../../storage/EventStorage";
import { CalendarEvent } from "../../models/CalendarEvent";
import EventSection from "../MonthCalendar/EventSection/EventSection";

const WeekView: React.FC = () => {
    const { weekNumber, year } = useParams<{
        weekNumber: string;
        year: string;
    }>();

    const [weekEvents, setWeekEvents] = useState<CalendarEvent[]>([]);

    useEffect(() => {
        let ignore = false;
        getStorage().then((storage) => {
            const dates = getDatesOfWeek(Number(weekNumber), Number(year));
            storage.getEventsForDateRange(dates[0], dates[6]).then((events) => {
                if (ignore) return;
                setWeekEvents(events);
            });
        });
    }, []);

    const getDatesOfWeek = (
        weekNumber: number,
        year = new Date().getFullYear(),
    ) => {
        // 1. Find January 4th of the target year (guaranteed to be in ISO Week 1)
        const jan4 = new Date(year, 0, 4);

        // 2. Find the Monday of that first ISO week
        const jan4Day = jan4.getDay();
        const isoDay = jan4Day === 0 ? 7 : jan4Day; // Convert Sunday (0) to 7
        const startOfFirstWeek = new Date(jan4);
        startOfFirstWeek.setDate(jan4.getDate() - isoDay + 1);

        // 3. Jump to the Monday of your target week
        const targetMonday = new Date(startOfFirstWeek);
        targetMonday.setDate(startOfFirstWeek.getDate() + (weekNumber - 1) * 7);

        // 4. Generate all 7 days of that week
        const weekDates = [];
        for (let i = 0; i < 7; i++) {
            const nextDay = new Date(targetMonday);
            nextDay.setDate(targetMonday.getDate() + i);
            weekDates.push(nextDay);
        }

        return weekDates;
    };

    const goToPreviousWeek = () => {
        const prevWeekNumber = Number(weekNumber) - 1;
        const prevYear = prevWeekNumber < 1 ? Number(year) - 1 : Number(year);
        const adjustedPrevWeekNumber =
            prevWeekNumber < 1
                ? getDatesOfWeek(1, prevYear).length // Get the last week number of the previous year
                : prevWeekNumber;

        window.location.href = `/week/${adjustedPrevWeekNumber}/${prevYear}`;
    };

    const goToNextWeek = () => {
        const nextWeekNumber = Number(weekNumber) + 1;
        const nextYear = nextWeekNumber > 52 ? Number(year) + 1 : Number(year);
        const adjustedNextWeekNumber =
            nextWeekNumber > 52
                ? 1 // Reset to week 1 of the next year
                : nextWeekNumber;

        window.location.href = `/week/${adjustedNextWeekNumber}/${nextYear}`;
    };

    const dates = getDatesOfWeek(Number(weekNumber), Number(year));

    return (
        <IonPage>
            <div className="container">
                <div className="week-view-container">
                    <div className="week-view-header">
                        <IonButton
                            size="small"
                            color="warning"
                            onClick={() => (window.location.href = "/home")}
                        >
                            <IonIcon slot="icon-only" md={homeOutline} />
                        </IonButton>
                        <IonButton
                            size="small"
                            color="light"
                            onClick={goToPreviousWeek}
                        >
                            Previous Week
                        </IonButton>
                        <div className="header-title">
                            Week {weekNumber} of {year}
                        </div>
                        <IonButton
                            size="small"
                            color="light"
                            onClick={goToNextWeek}
                        >
                            Next Week
                        </IonButton>
                    </div>

                    <div className="week-view-content">
                        {dates.map((date, index) => (
                            <div
                                key={index}
                                className="day-column"
                                style={{
                                    backgroundColor:
                                        index % 2 === 0 ? "#131313" : "#121212",
                                }}
                            >
                                <div className="day-header">
                                    {date.toLocaleDateString("en-US", {
                                        weekday: "short",
                                        month: "short",
                                        day: "numeric",
                                    })}
                                </div>
                                <div className="day-content">
                                    {weekEvents
                                        .filter(
                                            (event) =>
                                                event.year ===
                                                    date.getFullYear() &&
                                                event.month ===
                                                    date.getMonth() &&
                                                event.day === date.getDate(),
                                        )
                                        .map((event) => (
                                            <EventSection
                                                key={event.id}
                                                eventDetails={event}
                                                onClick={() => {}}
                                            />
                                        ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </IonPage>
    );
};

export default WeekView;
