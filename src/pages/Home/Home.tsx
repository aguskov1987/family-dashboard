import { IonContent, IonIcon, IonPage } from "@ionic/react";
import { calendarOutline, homeOutline, gridOutline } from "ionicons/icons";
import "./Home.scss";
import { useIonRouter } from "@ionic/react";
import { useState, useEffect } from "react";
import Weather from "./Weather/Weather";
import { getStorage } from "../../storage/EventStorage";
import { CalendarEvent } from "../../models/CalendarEvent";
import EventSection from "../MonthCalendar/EventSection/EventSection";

const HomePage: React.FC = () => {
    const ionRouter = useIonRouter();
    const [dayEvents, setDayEvents] = useState<CalendarEvent[]>([]);

    const goToHome = () => ionRouter.push("/home");
    const goToCalendar = () =>
        ionRouter.push("/month-calendar", "forward", "push");

    const getISOWeek = (date = new Date()) => {
        const target = new Date(date.valueOf());

        // Re-set target to the Thursday of the current week
        const dayNr = (date.getDay() + 6) % 7;
        target.setDate(target.getDate() - dayNr + 3);

        // The first week of an ISO year always contains January 4th
        const firstThursday = target.getFullYear();
        const jan4 = new Date(firstThursday, 0, 4);

        // Calculate the number of days between the target Thursday and January 4th
        const dayDiff = ((target as any) - (jan4 as any)) / 86400000;

        // Calculate the week number
        return 1 + Math.ceil(dayDiff / 7);
    };

    const goToWeek = () =>
        ionRouter.push(
            `/week/${getISOWeek()}/${new Date().getFullYear()}`,
            "forward",
            "push",
        );

    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setTime(new Date());
            const now = new Date();

            setDayEvents((events) =>
                events.map((event) => ({
                    ...event,
                    state:
                        event.endTime && now > new Date(event.endTime)
                            ? "past"
                            : "future",
                })),
            );
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        let ignore = false;
        getStorage().then((storage) => {
            let today = new Date();
            today.setHours(0, 0, 0, 0);
            storage.getEventsForDate(today.toISOString()).then((events) => {
                if (ignore) return;
                setDayEvents(events);
            });
        });

        return () => {
            ignore = true;
        };
    }, []);

    const options: Intl.DateTimeFormatOptions = {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
    };

    return (
        <IonPage>
            <IonContent fullscreen className="home-page">
                <div className="dashboard-shell">
                    <section className="panel date-time-panel">
                        <div className="panel-body">
                            <div className="time-display">
                                {time.toLocaleTimeString()}
                            </div>
                            <div className="date-display">
                                {time.toLocaleDateString("en-US", options)}
                            </div>
                        </div>
                    </section>

                    <section className="panel weather-panel">
                        <Weather />
                    </section>

                    <section className="panel schedule-panel">
                        <h2 className="panel-title">Day schedule</h2>
                        <div className="panel-body schedule-items">
                            {dayEvents.map((event) => (
                                <EventSection
                                    key={event.id}
                                    eventDetails={event}
                                    onClick={() => {}}
                                    size="medium"
                                />
                            ))}
                        </div>
                    </section>

                    <aside
                        className="panel nav-panel"
                        aria-label="Navigation and controls"
                    >
                        <button
                            className="nav-button nav-button-active"
                            type="button"
                            aria-label="Home"
                            onClick={goToHome}
                        >
                            <IonIcon icon={homeOutline} />
                        </button>
                        <button
                            className="nav-button"
                            type="button"
                            aria-label="Calendar"
                            onClick={goToCalendar}
                        >
                            <IonIcon icon={calendarOutline} />
                        </button>
                        <button
                            className="nav-button"
                            type="button"
                            aria-label="Week"
                            onClick={goToWeek}
                        >
                            <IonIcon icon={gridOutline} />
                        </button>
                    </aside>
                </div>
            </IonContent>
        </IonPage>
    );
};

export default HomePage;
