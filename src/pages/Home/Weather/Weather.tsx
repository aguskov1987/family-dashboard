import { FC, useEffect, useState } from "react";
import { fetchWeatherApi } from "openmeteo";
import { WeatherState } from "../../MonthCalendar/Types";
import WeatherCard from "./WeatherCard/WeatherCard";

const forecastHours = [2, 4, 6, 8];
const refreshInteral = 15;

type ForecastItem = {
    hour: number;
    weather: WeatherState;
};

const Weather: FC = () => {
    const [currentWeather, setCurrentWeather] = useState<WeatherState>({
        currentTemp: null,
        apparentTemp: null,
        rain: null,
        showers: null,
        snowfall: null,
        windSpeed: null,
        precipitationProbability: null,
        cloudCover: null,
        loaded: false,
        error: null,
    });
    const [currentHour, setCurrentHour] = useState(0);
    const [forecast, setForecast] = useState<ForecastItem[]>([]);

    useEffect(() => {
        let cancelled = false;

        const loadWeather = async () => {
            try {
                const params = {
                    forecast_days: 3,
                    latitude: 43.19,
                    longitude: -79.24,
                    hourly: [
                        "temperature_2m",
                        "precipitation_probability",
                        "rain",
                        "showers",
                        "snowfall",
                        "wind_speed_10m",
                        "apparent_temperature",
                        "cloud_cover",
                    ],
                    timezone: "auto",
                };

                const url = "https://api.open-meteo.com/v1/forecast";
                const responses = await fetchWeatherApi(url, params);
                const response = responses[0];

                const utcOffsetSeconds = response.utcOffsetSeconds();
                const hourly = response.hourly();

                if (!hourly) {
                    throw new Error("No hourly weather data returned.");
                }

                const start = Number(hourly.time());
                const end = Number(hourly.timeEnd());
                const interval = hourly.interval();

                const times = Array.from(
                    { length: (end - start) / interval },
                    (_, i) => new Date((start + i * interval) * 1000),
                );

                const temperature2m = hourly.variables(0)!.valuesArray();
                const precipitationProbability = hourly
                    .variables(1)!
                    .valuesArray();

                const rain = hourly.variables(2)!.valuesArray();
                const showers = hourly.variables(3)!.valuesArray();
                const snowfall = hourly.variables(4)!.valuesArray();
                const windSpeed = hourly.variables(5)!.valuesArray();
                const apparentTemperature = hourly.variables(6)!.valuesArray();
                const cloudCover = hourly.variables(7)!.valuesArray();

                const buildWeatherState = (index: number): WeatherState => ({
                    currentTemp: temperature2m?.[index] ?? null,
                    apparentTemp: apparentTemperature?.[index] ?? null,
                    rain: rain?.[index] ?? null,
                    showers: showers?.[index] ?? null,
                    snowfall: snowfall?.[index] ?? null,
                    windSpeed: windSpeed?.[index] ?? null,
                    precipitationProbability:
                        precipitationProbability?.[index] ?? null,
                    cloudCover: cloudCover?.[index] ?? null,
                    loaded: true,
                    error: null,
                });

                const now = new Date();
                const currentHourIndex = times.findIndex((time) => time >= now);
                setCurrentHour(currentHourIndex);
                const index = currentHourIndex >= 0 ? currentHourIndex : 0;

                if (!cancelled && temperature2m) {
                    const nowSeconds = Date.now() / 1000;
                    const currentHourIndex = Math.floor(
                        (nowSeconds - start) / interval,
                    );
                    const safeCurrentIndex = Math.min(
                        Math.max(currentHourIndex, 0),
                        temperature2m.length - 1,
                    );

                    setCurrentHour(safeCurrentIndex);
                    setCurrentWeather(buildWeatherState(safeCurrentIndex));

                    setForecast(
                        forecastHours
                            .map((offset) => {
                                const index = safeCurrentIndex + offset;

                                if (index >= temperature2m.length) {
                                    return null;
                                }

                                return {
                                    hour: index,
                                    weather: buildWeatherState(index),
                                };
                            })
                            .filter(
                                (item): item is ForecastItem => item !== null,
                            ),
                    );
                }
            } catch (err) {
                if (!cancelled) {
                    setCurrentWeather((prev) => ({
                        ...prev,
                        loaded: true,
                        error:
                            err instanceof Error
                                ? err.message
                                : "Failed to load weather",
                    }));
                }
            }
        };

        loadWeather();

        const interval = window.setInterval(
            loadWeather,
            refreshInteral * 60 * 1000,
        );

        const handleVisibilityChange = () => {
            if (document.visibilityState === "visible") {
                loadWeather();
            }
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);

        return () => {
            cancelled = true;
            window.clearInterval(interval);
            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange,
            );
        };
    }, []);

    if (!currentWeather.loaded) {
        return (
            <section className="weather-panel">
                <div className="panel-body weather-body">
                    <div>Loading weather data...</div>
                </div>
            </section>
        );
    }

    if (currentWeather.error) {
        return (
            <section className="weather-panel">
                <div className="panel-body weather-body">
                    <div>Error: {currentWeather.error}</div>
                </div>
            </section>
        );
    }

    return (
        <section className="weather-panel">
            <WeatherCard
                hour={currentHour}
                weather={currentWeather}
                size="large"
            />

            <div className="weather-forecast-row">
                {forecast.map((item) => (
                    <WeatherCard
                        key={item.hour}
                        hour={item.hour < 24 ? item.hour : item.hour - 24}
                        weather={item.weather}
                        size="small"
                    />
                ))}
            </div>
        </section>
    );
};

export default Weather;
