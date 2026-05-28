import { EventStorage } from "../models/IEventStorage";
import { BrowserEventStorage } from "./StorageLocal";

const storage: EventStorage = BrowserEventStorage;

export async function getStorage(): Promise<EventStorage> {
    const isNative =
        typeof window !== "undefined" &&
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (window as any).Capacitor?.isNativePlatform?.();

    if (isNative) {
        const mod = await import("./StorageCapacitor");
        return mod.CapacitorEventStorage;
    }

    return storage;
}
