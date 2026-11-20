import { FC, useEffect, useRef, useState } from "react";
import "./MonthCalendar.scss";
import { IonButton, IonIcon, IonPage, useIonAlert } from "@ionic/react";
import { createAnimation, Animation } from "@ionic/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import {} from "@capacitor/filesystem";
import { CalendarEvent, FamilyMember } from "../../models/CalendarEvent";
import { getStorage } from "../../storage/EventStorage";
import { CalendarCell, PageState } from "./Types";
import MonthGrid from "./MonthGrid/MonthGrid";
import DayEventsPanel from "./DayEventsPanel/DayEventsPanel";
import EventDetailsPanel from "./EventDetailsPanel/EventDetailsPanel";
import { buildMonthCells } from "./Utils";
import { homeOutline } from "ionicons/icons";

type MonthCalendarProps = {
    year: number;
    month: number; // 0 = January, 11 = December
};

const MonthCalendar: FC<MonthCalendarProps> = ({ year, month }) => {
    const [presentAlert] = useIonAlert();

    const [cells, setCells] = useState<CalendarCell[]>(
        buildMonthCells(year, month, []),
    );

    const [pageState, setPageState] = useState(PageState.MONTH_VIEW);
    const [selectedDay, setSelectedDay] = useState<Date | null>(null);
    const [dayEvents, setDayEvents] = useState<CalendarEvent[]>([]); // This will hold events for the selected day
    const [editedEvent, setEditedEvent] = useState<CalendarEvent | null>(null); // This will hold the event being created or edited
    const [otherEventsInGroup, setOtherEventsInGroup] = useState<
        CalendarEvent[]
    >([]); // This will hold the repeats for the event being created or edited

    const animCalendarToLeft = useRef<Animation | null>(null);
    const animCalendarToLeftMore = useRef<Animation | null>(null);
    const animCalendarToRight = useRef<Animation | null>(null);
    const animCalendarToRightFully = useRef<Animation | null>(null);

    const animDayEventsToLeft = useRef<Animation | null>(null);
    const animDayEventsFadeIn = useRef<Animation | null>(null);
    const animDayEventsToRight = useRef<Animation | null>(null);
    const animDayEventsFadeOut = useRef<Animation | null>(null);

    const animEventDetailsToLeft = useRef<Animation | null>(null);
    const animEventDetailsToRight = useRef<Animation | null>(null);
    const animEventDetailsFadeIn = useRef<Animation | null>(null);
    const animEventDetailsFadeOut = useRef<Animation | null>(null);

    const familyMembers: FamilyMember[] = [
        { id: "1", name: "Dad", color: "#caa481" },
        { id: "2", name: "Mom", color: "#C5D89D" },
        { id: "3", name: "Sophia", color: "#ffc9c9" },
        { id: "4", name: "David", color: "#C9BEFF" },
        { id: "5", name: "Taisiya", color: "#FEEE91" },
        { id: "6", name: "Grand Marina", color: "#91ADC8" },
        { id: "7", name: "Grand Tamara", color: "#9a9a9a" },
    ];

    useEffect(() => {
        let ignore = false;
        getStorage().then((storage) => {
            if (!selectedDay) {
                return;
            } else {
                storage.getEventsForDate(selectedDay).then((events) => {
                    if (ignore) return;
                    setDayEvents(events);
                });
            }
        });

        return () => {
            ignore = true;
        };
    }, [year, month, selectedDay]);

    useEffect(() => {
        let ignore = false;
        if (!editedEvent || !editedEvent.groupId) {
            setOtherEventsInGroup([]);
            return;
        }

        getStorage().then((storage) => {
            storage
                .getEventsInGroup(editedEvent?.groupId ?? "")
                .then((events) => {
                    if (ignore) return;
                    setOtherEventsInGroup(events);
                });
        });

        return () => {
            ignore = true;
        };
    }, [editedEvent]);

    useEffect(() => {
        if (animCalendarToLeft.current === null) {
            animCalendarToLeft.current = createAnimation()
                .addElement(
                    document.querySelector(".month-calendar-container")!,
                )
                .duration(200)
                .fromTo("width", "100%", "75%");
        }
        if (animCalendarToLeftMore.current === null) {
            animCalendarToLeftMore.current = createAnimation()
                .addElement(
                    document.querySelector(".month-calendar-container")!,
                )
                .duration(200)
                .fromTo("width", "75%", "50%");
        }
        if (animCalendarToRight.current === null) {
            animCalendarToRight.current = createAnimation()
                .addElement(
                    document.querySelector(".month-calendar-container")!,
                )
                .duration(200)
                .fromTo("width", "50%", "75%");
        }
        if (animCalendarToRightFully.current === null) {
            animCalendarToRightFully.current = createAnimation()
                .addElement(
                    document.querySelector(".month-calendar-container")!,
                )
                .duration(200)
                .fromTo("width", "75%", "100%");
        }

        if (animDayEventsFadeIn.current === null) {
            animDayEventsFadeIn.current = createAnimation()
                .addElement(document.querySelector(".day-events")!)
                .duration(200)
                .fromTo("opacity", "0", "1");
        }
        if (animDayEventsToLeft.current === null) {
            animDayEventsToLeft.current = createAnimation()
                .addElement(document.querySelector(".day-events")!)
                .duration(200)
                .fromTo("width", "0", "25%");
        }
        if (animDayEventsFadeOut.current === null) {
            animDayEventsFadeOut.current = createAnimation()
                .addElement(document.querySelector(".day-events")!)
                .duration(200)
                .fromTo("opacity", "1", "0");
        }
        if (animDayEventsToRight.current === null) {
            animDayEventsToRight.current = createAnimation()
                .addElement(document.querySelector(".day-events")!)
                .duration(200)
                .fromTo("width", "25%", "0");
        }

        if (animEventDetailsToLeft.current === null) {
            animEventDetailsToLeft.current = createAnimation()
                .addElement(document.querySelector(".event-details")!)
                .duration(200)
                .fromTo("width", "0", "25%");
        }
        if (animEventDetailsFadeIn.current === null) {
            animEventDetailsFadeIn.current = createAnimation()
                .addElement(document.querySelector(".event-details")!)
                .duration(200)
                .fromTo("opacity", "0", "1");
        }
        if (animEventDetailsToRight.current === null) {
            animEventDetailsToRight.current = createAnimation()
                .addElement(document.querySelector(".event-details")!)
                .duration(200)
                .fromTo("width", "25%", "0");
        }
        if (animEventDetailsFadeOut.current === null) {
            animEventDetailsFadeOut.current = createAnimation()
                .addElement(document.querySelector(".event-details")!)
                .duration(200)
                .fromTo("opacity", "1", "0");
        }
    }, [year, month]);

    useEffect(() => {
        getStorage().then((storage) => {
            storage.getEventsForMonth(year, month).then((events) => {
                setCells(buildMonthCells(year, month, events));
            });
        });
    }, [year, month]);

    // handle day click - animate month calendar to left and show day events
    const dayClickHandler = async (date: Date) => {
        await Haptics.impact({ style: ImpactStyle.Medium });

        setPageState(PageState.EVENT_LIST);
        setSelectedDay(date);

        animCalendarToLeft.current?.stop();
        animDayEventsToLeft.current?.stop();
        animDayEventsFadeIn.current?.stop();

        animCalendarToLeft.current?.play();
        animDayEventsToLeft.current?.play().then(() => {
            animDayEventsFadeIn.current?.play();
        });
    };

    // handle "NEW" button click - animate month calendar to left more and show event details
    const createEventClickHandler = async () => {
        await Haptics.impact({ style: ImpactStyle.Medium });

        setPageState(PageState.EVENT_DETAIL);

        animCalendarToLeftMore.current?.stop();
        animEventDetailsToLeft.current?.stop();
        animEventDetailsFadeIn.current?.stop();

        animCalendarToLeftMore.current?.play();
        animEventDetailsToLeft.current?.play().then(() => {
            animEventDetailsFadeIn.current?.play();
        });

        const newEvent: CalendarEvent = {
            id: "",
            type: "event",
            title: "",
            year: selectedDay ? selectedDay.getFullYear() : year,
            month: selectedDay ? selectedDay.getMonth() : month,
            day: selectedDay ? selectedDay.getDate() : 1,
            startHour: 8,
            startMinute: 0,
            endHour: 9,
            endMinute: 0,
            familyMembers: [],
            notes: "",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            state: "future",
            groupId: "",
        };
        setEditedEvent(newEvent);
    };

    const editEventClickHandler = async (event: CalendarEvent) => {
        await Haptics.impact({ style: ImpactStyle.Medium });

        setPageState(PageState.EVENT_DETAIL);
        setEditedEvent(event);

        animCalendarToLeftMore.current?.stop();
        animEventDetailsToLeft.current?.stop();
        animEventDetailsFadeIn.current?.stop();

        animCalendarToLeftMore.current?.play();
        animEventDetailsToLeft.current?.play().then(() => {
            animEventDetailsFadeIn.current?.play();
        });
    };

    // handle "CANCEL" button click - animate back to month view
    const backToMonthViewHandler = async () => {
        await Haptics.impact({ style: ImpactStyle.Medium });

        setPageState(PageState.MONTH_VIEW);
        setSelectedDay(null);

        animEventDetailsFadeOut.current?.stop();
        animEventDetailsToRight.current?.stop();
        animCalendarToRight.current?.stop();
        animDayEventsFadeOut.current?.stop();
        animDayEventsToRight.current?.stop();
        animCalendarToRightFully.current?.stop();

        if (pageState === PageState.EVENT_DETAIL) {
            animEventDetailsFadeOut.current?.play().then(() => {
                animEventDetailsToRight.current?.play();

                animDayEventsFadeOut.current?.play().then(() => {
                    animDayEventsToRight.current?.play().then(() => {
                        animCalendarToRightFully.current?.play();
                    });
                });
            });
        } else if (pageState === PageState.EVENT_LIST) {
            animDayEventsFadeOut.current?.play().then(() => {
                animDayEventsToRight.current?.play().then(() => {
                    animCalendarToRightFully.current?.play();
                });
            });
        }

        //refresh the event from storage to get the latest data
        getStorage().then((storage) => {
            storage.getEventsForMonth(year, month).then((events) => {
                // console.log("Loaded events for month:", events);
                setCells(buildMonthCells(year, month, events));
            });
        });
    };

    // handle "CANCEL NEW EVENT" button click - animate back to event list
    const cancelNewEventHandler = async () => {
        setPageState(PageState.EVENT_LIST);
        await Haptics.impact({ style: ImpactStyle.Medium });

        animEventDetailsFadeOut.current?.stop();
        animEventDetailsToRight.current?.stop();
        animCalendarToRight.current?.stop();

        animEventDetailsFadeOut.current?.play().then(() => {
            animEventDetailsToRight.current?.play();
            animCalendarToRight.current?.play();
        });
    };

    const handleValueChange = (
        field: keyof CalendarEvent,
        value: string | FamilyMember[],
        updateGroup: boolean,
    ) => {
        setEditedEvent((prev) =>
            prev
                ? {
                      ...prev,
                      [field]: value,
                  }
                : prev,
        );
        if (updateGroup) {
            const updatedEvents = otherEventsInGroup.map((event) => ({
                ...event,
                [field]: value,
            }));
            setOtherEventsInGroup(updatedEvents);
        }
    };

    const updateRepeatDates = (dates: string[]) => {
        let updatedRepeats: CalendarEvent[] = [];
        dates.map((date) => {
            const event = {
                ...editedEvent,
                year: new Date(date).getFullYear(),
                month: new Date(date).getMonth(),
                day: new Date(date).getDate(),
            } as CalendarEvent;
            updatedRepeats.push(event);
        });
        setOtherEventsInGroup(updatedRepeats);
    };

    async function handleSaveEvent(updateGroup: boolean): Promise<void> {
        await Haptics.impact({ style: ImpactStyle.Medium });

        // validate event data
        if (!editedEvent) return;

        if (!editedEvent.title.trim()) {
            presentAlert({
                header: "Validation Error",
                message: "Title is required",
                buttons: ["OK"],
            });
            return;
        }
        if (
            editedEvent.startHour > editedEvent.endHour ||
            (editedEvent.startHour === editedEvent.endHour &&
                editedEvent.startMinute >= editedEvent.endMinute)
        ) {
            presentAlert({
                header: "Validation Error",
                message: "Start time cannot be after end time",
                buttons: ["OK"],
            });
            return;
        }

        if (editedEvent.familyMembers?.length === 0) {
            presentAlert({
                header: "Validation Error",
                message:
                    "At least one family member must be assigned to the event",
                buttons: ["OK"],
            });
            return;
        }

        // save event to storage
        if (!updateGroup) {
            if (!editedEvent.id) {
                editedEvent.id = crypto.randomUUID();
            }

            getStorage().then((storage) => {
                storage.upsertEvent(editedEvent).then(() => {
                    // refresh events list
                    if (selectedDay) {
                        storage.getEventsForDate(selectedDay).then((events) => {
                            setDayEvents(events);
                            cancelNewEventHandler(); // go back to event list view
                        });
                    } else {
                        cancelNewEventHandler(); // go back to event list view
                    }
                });
            });
        } else {
            // * if updating a group, ensure the editedEvent is included in the eventRepeats
            let editedEventInRepeats = otherEventsInGroup.find(
                (event) =>
                    event.year === editedEvent?.year &&
                    event.month === editedEvent?.month &&
                    event.day === editedEvent?.day,
            );

            if (!editedEventInRepeats && editedEvent) {
                setOtherEventsInGroup((prev) => [...prev, editedEvent]);
            }

            // * Assign a groupId to all events in the group if they don't have one
            const groupId = editedEvent?.groupId || crypto.randomUUID();
            const otherEventsInGroupWithGroupId = otherEventsInGroup.map(
                (event) => ({
                    ...event,
                    groupId: groupId,
                }),
            );

            getStorage().then((storage) => {
                storage
                    .upsertEventGroup(otherEventsInGroupWithGroupId)
                    .then(() => {
                        // refresh events list
                        if (selectedDay) {
                            storage
                                .getEventsForDate(selectedDay)
                                .then((events) => {
                                    setDayEvents(events);
                                    cancelNewEventHandler(); // go back to event list view
                                });
                        } else {
                            cancelNewEventHandler(); // go back to event list view
                        }
                    });
            });
        }
    }

    async function deleteEventHandler(deleteGroup: boolean): Promise<void> {
        await Haptics.impact({ style: ImpactStyle.Medium });

        if (!editedEvent) return;

        getStorage().then((storage) => {
            storage.deleteEvent(editedEvent.id).then(() => {
                // refresh events list
                if (selectedDay) {
                    storage.getEventsForDate(selectedDay).then((events) => {
                        setDayEvents(events);
                        cancelNewEventHandler(); // go back to event list view
                    });
                } else {
                    cancelNewEventHandler(); // go back to event list view
                }
            });
        });
    }

    async function goToPreviousMonth(): Promise<void> {
        await Haptics.impact({ style: ImpactStyle.Medium });

        if (month === 0) {
            window.location.href = `/month-calendar/${year - 1}/12`;
        } else {
            window.location.href = `/month-calendar/${year}/${month}`;
        }
    }

    async function goToNextMonth(): Promise<void> {
        await Haptics.impact({ style: ImpactStyle.Medium });

        if (month === 11) {
            window.location.href = `/month-calendar/${year + 1}/1`;
        } else {
            window.location.href = `/month-calendar/${year}/${month + 2}`;
        }
    }

    return (
        <IonPage>
            <div className="container">
                <div className="month-calendar-container">
                    <div className="month-calendar-header">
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
                            onClick={goToPreviousMonth}
                            disabled={pageState !== PageState.MONTH_VIEW}
                        >
                            Previous Month
                        </IonButton>
                        <div className="month-calendar-header-title">
                            {new Date(year, month).toLocaleString("default", {
                                month: "long",
                                year: "numeric",
                            })}
                        </div>
                        <IonButton
                            size="small"
                            color="light"
                            onClick={goToNextMonth}
                            disabled={pageState !== PageState.MONTH_VIEW}
                        >
                            Next Month
                        </IonButton>
                    </div>

                    <MonthGrid cells={cells} onDayClick={dayClickHandler} />
                </div>

                <DayEventsPanel
                    selectedDay={selectedDay}
                    events={dayEvents}
                    onNewEvent={createEventClickHandler}
                    onEditEvent={editEventClickHandler}
                    onCancel={backToMonthViewHandler}
                />

                <EventDetailsPanel
                    editedEvent={editedEvent}
                    familyMembers={familyMembers}
                    otherEventsInGroup={otherEventsInGroup}
                    onValueChange={handleValueChange}
                    onRepeatsChange={updateRepeatDates}
                    onSave={handleSaveEvent}
                    onCancel={cancelNewEventHandler}
                    onDelete={deleteEventHandler}
                />
            </div>
        </IonPage>
    );
};

export default MonthCalendar;
