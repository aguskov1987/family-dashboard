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
} from "@ionic/react";
import { CalendarEvent, FamilyMember } from "../../../models/CalendarEvent";
import "./EventDetailsPanel.scss";
import { useRef } from "react";

type EventDetailsPanelProps = {
    editedEvent: CalendarEvent | null;
    familyMembers: FamilyMember[];
    onValueChange: (field: keyof CalendarEvent, value: string) => void;
    onFamilyMembersChange: (members: FamilyMember[]) => void;
    onRepeatsChange: (dates: string[]) => void;
    onSave: () => void;
    onCancel: () => void;
    onDelete: (deleteRepeats: boolean) => void;
};

const EventDetailsPanel = ({
    editedEvent,
    familyMembers,
    onValueChange,
    onFamilyMembersChange,
    onRepeatsChange,
    onSave,
    onCancel,
    onDelete,
}: EventDetailsPanelProps) => {
    const repeatsModal = useRef<HTMLIonModalElement>(null);
    const confirmDeleteModal = useRef<HTMLIonModalElement>(null);

    const deleteButton = () => {
        if (!editedEvent || !editedEvent.id) return null;

        return (
            <IonButton expand="block" color="danger">
                Delete
            </IonButton>
        );
    };

    const deletionConfirmation = () => {
        return (
            <IonModal ref={confirmDeleteModal}>
                <IonTitle>Confirm Deletion</IonTitle>
                <p>Are you sure you want to delete this event?</p>
                <IonFooter>
                    <div className="events-controls">
                        <IonButton
                            expand="block"
                            color="light"
                            onClick={() =>
                                confirmDeleteModal.current?.dismiss()
                            }
                        >
                            Cancel
                        </IonButton>
                        {!eventHasRepeats && (
                            <IonButton
                                expand="block"
                                color="danger"
                                onClick={() => {
                                    onDelete(false);
                                    confirmDeleteModal.current?.dismiss();
                                }}
                            >
                                Delete Event
                            </IonButton>
                        )}
                        {eventHasRepeats && (
                            <IonButton
                                expand="block"
                                color="danger"
                                onClick={() => {
                                    onDelete(false);
                                    confirmDeleteModal.current?.dismiss();
                                }}
                            >
                                Delete only this occurrence
                            </IonButton>
                        )}
                        {eventHasRepeats && (
                            <IonButton
                                expand="block"
                                color="danger"
                                onClick={() => {
                                    onDelete(true);
                                    confirmDeleteModal.current?.dismiss();
                                }}
                            >
                                Delete all occurrences of this event
                            </IonButton>
                        )}
                    </div>
                </IonFooter>
            </IonModal>
        );
    };

    const eventHasRepeats =
        editedEvent?.seriesId !== undefined &&
        editedEvent?.seriesId !== null &&
        editedEvent?.seriesId !== "";

    return (
        <div className="event-details">
            <div className="event-fields">
                <IonList>
                    <IonItem>
                        <IonInput
                            label="Title"
                            value={editedEvent?.title}
                            onIonChange={(e) =>
                                onValueChange("title", e.detail.value ?? "")
                            }
                        />
                    </IonItem>

                    <IonItem>
                        <IonTextarea
                            label="Notes"
                            value={editedEvent?.notes}
                            onIonChange={(e) =>
                                onValueChange("notes", e.detail.value ?? "")
                            }
                        />
                    </IonItem>

                    <IonItem>
                        <IonLabel>Start</IonLabel>
                        <IonDatetime
                            presentation="time"
                            value={editedEvent?.startTime}
                            onIonChange={(e) =>
                                onValueChange(
                                    "startTime",
                                    String(e.detail.value ?? ""),
                                )
                            }
                        />
                    </IonItem>

                    <IonItem>
                        <IonLabel>End</IonLabel>
                        <IonDatetime
                            presentation="time"
                            value={editedEvent?.endTime}
                            onIonChange={(e) =>
                                onValueChange(
                                    "endTime",
                                    String(e.detail.value ?? ""),
                                )
                            }
                        />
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

                                onFamilyMembersChange(selectedMembers);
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

                    <IonItem>
                        <IonLabel>Repeats</IonLabel>
                        <IonButton
                            id="open-repeats"
                            expand="block"
                            color="light"
                        >
                            Edit Repeats
                        </IonButton>
                    </IonItem>
                </IonList>

                <IonModal ref={repeatsModal} trigger="open-repeats">
                    <IonTitle>Event Repeats</IonTitle>
                    <IonDatetime
                        multiple={true}
                        presentation="date"
                        size="cover"
                        min={new Date().toISOString()}
                        max={new Date(
                            new Date().getFullYear(),
                            11,
                            31,
                        ).toISOString()}
                        value={editedEvent?.repeats}
                        onIonChange={(e) => {
                            const selectedDates = e.detail.value as string[];
                            onRepeatsChange(selectedDates);
                        }}
                    />

                    <IonFooter>
                        <div className="events-controls">
                            <IonButton
                                expand="block"
                                color="light"
                                onClick={() => repeatsModal.current?.dismiss()}
                            >
                                Ok
                            </IonButton>
                            <IonButton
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
                <IonButton expand="block" color="light" onClick={onSave}>
                    Save
                </IonButton>
                <IonButton expand="block" color="warning" onClick={onCancel}>
                    Cancel
                </IonButton>
                {deleteButton()}
            </div>
            {deletionConfirmation()}
        </div>
    );
};

export default EventDetailsPanel;
