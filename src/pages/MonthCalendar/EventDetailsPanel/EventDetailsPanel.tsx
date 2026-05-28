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
} from "@ionic/react";
import { CalendarEvent, FamilyMember } from "../../../models/CalendarEvent";
import "./EventDetailsPanel.scss";

type EventDetailsPanelProps = {
    editedEvent: CalendarEvent | null;
    familyMembers: FamilyMember[];
    onValueChange: (field: keyof CalendarEvent, value: string) => void;
    onFamilyMembersChange: (members: FamilyMember[]) => void;
    onSave: () => void;
    onCancel: () => void;
};

const EventDetailsPanel = ({
    editedEvent,
    familyMembers,
    onValueChange,
    onFamilyMembersChange,
    onSave,
    onCancel,
}: EventDetailsPanelProps) => {
    const deleteButton = () => {
        if (!editedEvent || !editedEvent.id) return null;

        return (
            <IonButton expand="block" color="danger">
                Delete
            </IonButton>
        );
    };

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
                </IonList>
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
        </div>
    );
};

export default EventDetailsPanel;
