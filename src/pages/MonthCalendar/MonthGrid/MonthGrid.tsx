import DaySection from "../CalendarDaySection/CalendarDaySection";
import { CalendarCell } from "../Types";
import { WEEKDAY_LABELS } from "../Utils";
import "./MonthGrid.scss";

type MonthGridProps = {
    cells: CalendarCell[];
    onDayClick: (date: Date) => void;
};

const MonthGrid = ({ cells, onDayClick }: MonthGridProps) => {
    return (
        <div className="month-calendar">
            <div className="month-calendar__weekdays">
                {WEEKDAY_LABELS.map((label) => (
                    <div key={label} className="month-calendar__weekday">
                        {label}
                    </div>
                ))}
            </div>

            <div className="month-calendar__grid">
                {cells.map((cell, index) => (
                    <div
                        key={`${cell.date.toISOString()}-${index}`}
                        className={`month-calendar__cell ${
                            cell.inActiveMonth ? "current-month" : "other-month"
                        }`}
                    >
                        <DaySection
                            date={cell.date}
                            isToday={
                                cell.date.toDateString() ===
                                new Date().toDateString()
                            }
                            eventDetails={cell.events}
                            clickHandler={onDayClick}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MonthGrid;
