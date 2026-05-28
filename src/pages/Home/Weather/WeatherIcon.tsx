import { FC } from "react";
import { WeatherState } from "../../MonthCalendar/Types";

const WeatherIcon: FC<{
    data: WeatherState;
    hour: number;
    size: "small" | "large";
}> = ({ data, hour, size }) => {
    const svgSize = size === "small" ? 65 : 130;

    const clearDaySvg = "/WeatherSvgs/clear-day.svg";
    const clearNightSvg = "/WeatherSvgs/clear-night.svg";

    const cloudyDaySvg = "/WeatherSvgs/cloudy.svg";
    const drizzleSvg = "/WeatherSvgs/drizzle.svg";
    const rainSvg = "/WeatherSvgs/rain.svg";
    const sleetSvg = "/WeatherSvgs/sleet.svg";
    const snowSvg = "/WeatherSvgs/snow.svg";

    const mostlyClearDaySvg = "/WeatherSvgs/mostly-clear-day.svg";
    const mostlyClearDayDrizzleSvg =
        "/WeatherSvgs/mostly-clear-day-drizzle.svg";
    const mostlyClearDayRainSvg = "/WeatherSvgs/mostly-clear-day-rain.svg";
    const mostlyClearDaySleetSvg = "/WeatherSvgs/mostly-clear-day-sleet.svg";
    const mostlyClearDaySnowSvg = "/WeatherSvgs/mostly-clear-day-snow.svg";

    const mostlyClearNightSvg = "/WeatherSvgs/mostly-clear-night.svg";
    const mostlyClearNightDrizzleSvg =
        "/WeatherSvgs/mostly-clear-night-drizzle.svg";
    const mostlyClearNightRainSvg = "/WeatherSvgs/mostly-clear-night-rain.svg";
    const mostlyClearNightSleetSvg =
        "/WeatherSvgs/mostly-clear-night-sleet.svg";
    const mostlyClearNightSnowSvg = "/WeatherSvgs/mostly-clear-night-snow.svg";

    const isDay = hour >= 6 && hour < 20;

    const cloudCover = data.cloudCover ?? 0;
    const rain = data.rain ?? 0;
    const showers = data.showers ?? 0;
    const snowfall = data.snowfall ?? 0;

    const totalRain = rain + showers;

    const hasSnow = snowfall > 0;
    const hasRain = totalRain > 0;
    const hasDrizzle = !hasRain && (data.precipitationProbability ?? 0) > 30;
    const hasSleet = hasRain && hasSnow;

    const isMostlyClear = cloudCover > 20 && cloudCover <= 60;
    const isCloudy = cloudCover > 60;

    let iconSrc = isDay ? clearDaySvg : clearNightSvg;

    if (hasSleet) {
        iconSrc = isMostlyClear
            ? isDay
                ? mostlyClearDaySleetSvg
                : mostlyClearNightSleetSvg
            : sleetSvg;
    } else if (hasSnow) {
        iconSrc = isMostlyClear
            ? isDay
                ? mostlyClearDaySnowSvg
                : mostlyClearNightSnowSvg
            : snowSvg;
    } else if (hasRain) {
        iconSrc = isMostlyClear
            ? isDay
                ? mostlyClearDayRainSvg
                : mostlyClearNightRainSvg
            : rainSvg;
    } else if (hasDrizzle) {
        iconSrc = isMostlyClear
            ? isDay
                ? mostlyClearDayDrizzleSvg
                : mostlyClearNightDrizzleSvg
            : drizzleSvg;
    } else if (isCloudy) {
        iconSrc = cloudyDaySvg;
    } else if (isMostlyClear) {
        iconSrc = isDay ? mostlyClearDaySvg : mostlyClearNightSvg;
    }

    if (!data.loaded || data.error) {
        return null;
    }

    return (
        <img
            src={iconSrc}
            alt="Weather icon"
            width={svgSize}
            height={svgSize}
        />
    );
};

export default WeatherIcon;
