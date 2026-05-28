import { FC } from "react";
import { WeatherState } from "../../../MonthCalendar/Types";
import WeatherIcon from "../WeatherIcon";
import "./WeatherCard.scss";

const WeatherCard: FC<{
    hour: number;
    weather: WeatherState;
    size: "small" | "large";
}> = ({ hour, weather, size }) => {
    return (
        <div className="panel-body weather-body">
            <div className="weather-main">
                <WeatherIcon data={weather} hour={hour} size={size} />
                <div
                    className="weather-temp"
                    style={{ fontSize: size === "small" ? "1.5rem" : "3.5rem" }}
                >
                    {weather.currentTemp !== null
                        ? `${Math.round(weather.currentTemp)}°C`
                        : "--"}
                </div>
            </div>

            <div
                className="weather-details"
                style={{ fontSize: size === "small" ? "0.8rem" : "1.2rem" }}
            >
                <span>
                    Precipitation:{" "}
                    {weather.precipitationProbability !== null
                        ? `${Math.round(weather.precipitationProbability)}%`
                        : "--"}
                </span>
                <span>
                    Feels like{" "}
                    {weather.apparentTemp !== null
                        ? `${Math.round(weather.apparentTemp)}°C`
                        : "--"}
                </span>
                <span>
                    Wind:{" "}
                    {weather.windSpeed !== null
                        ? `${Math.round(weather.windSpeed)} km/h`
                        : "--"}
                </span>
                <span>
                    Cloud cover:{" "}
                    {weather.cloudCover !== null
                        ? `${Math.round(weather.cloudCover)}%`
                        : "--"}
                </span>
            </div>
            <div
                className="weather-hour"
                style={{
                    fontSize: size === "small" ? "1.6rem" : "2.2rem",
                    paddingLeft: size === "small" ? "0.8rem" : "1rem",
                }}
            >
                {"@ " + hour.toString().padStart(2, "0")}:00
            </div>
        </div>
    );
};

export default WeatherCard;
