import {
    IonButton,
    IonDatetime,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonSelect,
    IonSelectOption,
    IonTextarea,
    IonModal,
    IonFooter,
    IonTitle,
    IonToggle,
} from "@ionic/react";
import { CalendarEvent, FamilyMember } from "../../../models/CalendarEvent";
import "./EventDetailsPanel.scss";
import { useRef, useState } from "react";

type EventDetailsPanelProps = {
    editedEvent: CalendarEvent | null;
    familyMembers: FamilyMember[];
    otherEventsInGroup: CalendarEvent[];
    onValueChange: (
        field: keyof CalendarEvent,
        value: string | FamilyMember[],
        updateGroup: boolean,
    ) => void;
    onRepeatsChange: (dates: string[]) => void;
    onSave: (updateGroup: boolean) => void;
    onCancel: () => void;
    onDelete: (deleteGroup: boolean) => void;
};

const EventDetailsPanel = ({
    editedEvent,
    familyMembers,
    otherEventsInGroup: otherEventsInGroup,
    onValueChange,
    onRepeatsChange,
    onSave,
    onCancel,
    onDelete,
}: EventDetailsPanelProps) => {
    const repeatsModal = useRef<HTMLIonModalElement>(null);
    const timePickerModal = useRef<HTMLIonModalElement>(null);
    const [updateGroup, setUpdateGroup] = useState(false);

    const deleteButton = () => {
        if (!editedEvent || !editedEvent.id) return null;

        return (
            <IonButton
                size="small"
                expand="block"
                color="danger"
                onClick={() => onDelete(updateGroup && eventHasRepeats)}
            >
                Delete
            </IonButton>
        );
    };

    const eventHasRepeats =
        editedEvent?.groupId !== undefined &&
        editedEvent?.groupId !== null &&
        editedEvent?.groupId !== "";

    const updateTime = (time: "start" | "end", value: string | string[]) => {
        if (Array.isArray(value)) {
            console.error("Unexpected array value for time update:", value);
            return;
        }

        const date = new Date(value);
        if (time === "start") {
            onValueChange("startHour", String(date.getHours()), updateGroup);
            onValueChange(
                "startMinute",
                String(date.getMinutes()),
                updateGroup,
            );
        } else {
            onValueChange("endHour", String(date.getHours()), updateGroup);
            onValueChange("endMinute", String(date.getMinutes()), updateGroup);
        }
    };

    return (
        <div className="event-details">
            <div className="event-fields">
                <IonList>
                    <IonItem>
                        <IonToggle
                            color="warning"
                            checked={false}
                            onIonChange={(e) =>
                                setUpdateGroup(e.detail.checked)
                            }
                        >
                            {editedEvent?.id
                                ? "Modify Group"
                                : "Create Event Group"}
                        </IonToggle>
                    </IonItem>
                    <IonItem>
                        <IonInput
                            label="Title"
                            value={editedEvent?.title}
                            onIonChange={(e) =>
                                onValueChange(
                                    "title",
                                    e.detail.value ?? "",
                                    updateGroup,
                                )
                            }
                        />
                    </IonItem>

                    <IonItem>
                        <IonTextarea
                            label="Notes"
                            value={editedEvent?.notes}
                            onIonChange={(e) =>
                                onValueChange(
                                    "notes",
                                    e.detail.value ?? "",
                                    updateGroup,
                                )
                            }
                        />
                    </IonItem>

                    <IonItem>
                        <IonLabel>Time</IonLabel>
                        <IonButton
                            size="small"
                            id="open-time-picker"
                            expand="block"
                            color="light"
                        >
                            Edit Time
                        </IonButton>
                    </IonItem>

                    <IonItem>
                        <IonSelect
                            label="Family Member"
                            multiple={true}
                            value={editedEvent?.familyMembers?.map((m) => m.id)}
                            onIonChange={(e) => {
                                const selectedIds = e.detail.value as string[];

                                const selectedMembers = familyMembers.filter(
                                    (m) => selectedIds.includes(m.id),
                                );

                                onValueChange(
                                    "familyMembers",
                                    selectedMembers,
                                    updateGroup,
                                );
                            }}
                        >
                            {familyMembers.map((member) => (
                                <IonSelectOption
                                    key={member.id}
                                    value={member.id}
                                >
                                    {member.name}
                                </IonSelectOption>
                            ))}
                        </IonSelect>
                    </IonItem>

                    <IonItem
                        style={{ display: updateGroup ? "block" : "none" }}
                    >
                        <IonLabel>Repeats</IonLabel>
                        <IonButton
                            size="small"
                            id="open-repeats"
                            expand="block"
                            color="light"
                        >
                            Repeat the Event
                        </IonButton>
                    </IonItem>
                </IonList>
                <IonModal ref={timePickerModal} trigger="open-time-picker">
                    <IonTitle>Start Time</IonTitle>
                    <IonDatetime
                        presentation="time"
                        value={new Date(
                            editedEvent?.year ?? 0,
                            editedEvent?.month ?? 0,
                            editedEvent?.day ?? 0,
                            editedEvent?.startHour ?? 0,
                            editedEvent?.startMinute ?? 0,
                        ).toISOString()}
                        onIonChange={(e) =>
                            updateTime("start", e.detail.value ?? "")
                        }
                    />

                    <IonLabel>End Time</IonLabel>
                    <IonDatetime
                        presentation="time"
                        value={new Date(
                            editedEvent?.year ?? 0,
                            editedEvent?.month ?? 0,
                            editedEvent?.day ?? 0,
                            editedEvent?.endHour ?? 0,
                            editedEvent?.endMinute ?? 0,
                        ).toISOString()}
                        onIonChange={(e) =>
                            updateTime("end", e.detail.value ?? "")
                        }
                    />

                    <IonFooter>
                        <div className="events-controls">
                            <IonButton
                                size="small"
                                expand="block"
                                color="light"
                                onClick={() =>
                                    timePickerModal.current?.dismiss()
                                }
                            >
                                Close
                            </IonButton>
                        </div>
                    </IonFooter>
                </IonModal>

                <IonModal ref={repeatsModal} trigger="open-repeats">
                    <IonTitle>Event Group Dates</IonTitle>
                    <IonDatetime
                        multiple={true}
                        presentation="date"
                        size="cover"
                        min={new Date().toISOString()}
                        value={otherEventsInGroup.map((event) =>
                            new Date(
                                event.year,
                                event.month,
                                event.day,
                            ).toISOString(),
                        )}
                        onIonChange={(e) => {
                            const selectedDates = e.detail.value as string[];
                            onRepeatsChange(selectedDates);
                        }}
                    />

                    <IonFooter>
                        <div className="events-controls">
                            <IonButton
                                size="small"
                                expand="block"
                                color="light"
                                onClick={() => repeatsModal.current?.dismiss()}
                            >
                                Close
                            </IonButton>
                            <IonButton
                                size="small"
                                expand="block"
                                color="warning"
                                onClick={() => {
                                    onRepeatsChange([]);
                                    repeatsModal.current?.dismiss();
                                }}
                            >
                                Clear All
                            </IonButton>
                        </div>
                    </IonFooter>
                </IonModal>
            </div>

            <div className="events-controls">
                <IonButton
                    size="small"
                    expand="block"
                    color="light"
                    onClick={() => onSave(updateGroup)}
                >
                    Save
                </IonButton>
                <IonButton
                    size="small"
                    expand="block"
                    color="warning"
                    onClick={onCancel}
                >
                    Cancel
                </IonButton>
                {deleteButton()}
            </div>
        </div>
    );
};

export default EventDetailsPanel;
