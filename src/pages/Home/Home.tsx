import { IonContent, IonIcon, IonPage } from "@ionic/react";
import { calendarOutline, homeOutline } from "ionicons/icons";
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

    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setTime(new Date());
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
                    </aside>
                </div>
            </IonContent>
        </IonPage>
    );
};

export default HomePage;
