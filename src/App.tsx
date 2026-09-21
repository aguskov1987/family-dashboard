import { Redirect, Route, useParams } from "react-router-dom";
import { IonApp, IonRouterOutlet, setupIonicReact } from "@ionic/react";
import { IonReactRouter } from "@ionic/react-router";

import Home from "./pages/Home/Home";
import MonthCalendar from "./pages/MonthCalendar/MonthCalendar";

/* Core CSS required for Ionic components to work properly */
import "@ionic/react/css/core.css";

/* Basic CSS for apps built with Ionic */
import "@ionic/react/css/normalize.css";
import "@ionic/react/css/structure.css";
import "@ionic/react/css/typography.css";

/* Optional CSS utils that can be commented out */
import "@ionic/react/css/padding.css";
import "@ionic/react/css/float-elements.css";
import "@ionic/react/css/text-alignment.css";
import "@ionic/react/css/text-transformation.css";
import "@ionic/react/css/flex-utils.css";
import "@ionic/react/css/display.css";

/**
 * Ionic Dark Mode
 * -----------------------------------------------------
 * For more info, please see:
 * https://ionicframework.com/docs/theming/dark-mode
 */

/* import '@ionic/react/css/palettes/dark.always.css'; */
/* import '@ionic/react/css/palettes/dark.class.css'; */
import "@ionic/react/css/palettes/dark.system.css";

/* Theme variables */
import "./theme/variables.css";
import WeekView from "./pages/WeekView/WeekView";

setupIonicReact();

const CurrentMonthRedirect: React.FC = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1; // 1-based for URL

    return <Redirect to={`/month-calendar/${year}/${month}`} />;
};

const MonthCalendarRoute: React.FC = () => {
    const { year, month } = useParams<{ year: string; month: string }>();

    const parsedYear = Number(year);
    const parsedMonth = Number(month);

    const isValidYear = Number.isInteger(parsedYear) && parsedYear > 0;
    const isValidMonth =
        Number.isInteger(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12;

    if (!isValidYear || !isValidMonth) {
        return <Redirect to="/month-calendar" />;
    }

    return <MonthCalendar year={parsedYear} month={parsedMonth - 1} />;
};

const App: React.FC = () => (
    <IonApp>
        <IonReactRouter>
            <IonRouterOutlet>
                <Route exact path="/home">
                    <Home />
                </Route>

                <Route exact path="/">
                    <Redirect to="/home" />
                </Route>

                <Route exact path="/month-calendar">
                    <CurrentMonthRedirect />
                </Route>

                <Route exact path="/month-calendar/:year/:month">
                    <MonthCalendarRoute />
                </Route>

                <Route exact path="/week/:weekNumber/:year">
                    <WeekView />
                </Route>
            </IonRouterOutlet>
        </IonReactRouter>
    </IonApp>
);

export default App;
