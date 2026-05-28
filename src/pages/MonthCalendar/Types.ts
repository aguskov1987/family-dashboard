import { CalendarEvent } from "../../models/CalendarEvent";

export type CalendarCell = {
    date: Date;
    inActiveMonth: boolean;
    events: CalendarEvent[];
};

export enum PageState {
    MONTH_VIEW,
    EVENT_LIST,
    EVENT_DETAIL,
}

export type WeatherState = {
    currentTemp: number | null;
    apparentTemp: number | null;
    rain: number | null;
    showers: number | null;
    snowfall: number | null;
    windSpeed: number | null;
    precipitationProbability: number | null;
    cloudCover: number | null;
    loaded: boolean;
    error: string | null;
};
