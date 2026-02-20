import React, { createContext, useContext, useState, useEffect } from "react";
import { isDuplicate } from "../services/inventorySync";
import { toast } from "react-toastify";
import * as dbUtils from "../utils/db";
import { db as firestore } from "../firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

const InventoryContext = createContext();

export const InventoryProvider = ({ children }) => {
    const [currentProject, setCurrentProject] = useState(null);
    const [currentUser, setCurrentUser] = useState(null);
    const [sessionSetup, setSessionSetup] = useState({
        locationName: "",
        binNo: "",
        palletNo: "",
        boxType: "Standard",
    });
    const [queue, setQueue] = useState([]);
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    useEffect(() => {
        const loadInitialData = async () => {
            const localData = await dbUtils.getAllItems();
            setQueue(localData);
        };
        loadInitialData();

        const savedUser = localStorage.getItem("inventory_user");
        if (savedUser) {
            setCurrentUser(JSON.parse(savedUser));
        }

        const handleOnline = () => {
            setIsOnline(true);
            // syncDataToGoogleSheets(); // This might need to be triggered manually now
        };
        const handleOffline = () => setIsOnline(false);

        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);

        return () => {
            window.removeEventListener("online", handleOnline);
            window.removeEventListener("offline", handleOffline);
        };
    }, []);

    const [syncStatus, setSyncStatus] = useState("idle"); // idle, syncing, success, error

    const triggerSync = async () => {
        if (!isOnline) {
            toast.error("You are offline. Cannot sync.");
            return;
        }

        const localItems = await dbUtils.getAllItems();
        if (localItems.length === 0) {
            toast.info("No records to sync.");
            return;
        }

        setSyncStatus("syncing");

        try {
            const auditsRef = collection(firestore, "audits");

            // Push each item to Firebase
            for (const item of localItems) {
                const { id, ...dataToSync } = item;
                await addDoc(auditsRef, {
                    ...dataToSync,
                    localId: id,
                    syncedAt: serverTimestamp(),
                    status: "synced"
                });
            }


            setSyncStatus("success");
            await dbUtils.clearAllItems();
            setQueue([]);
            toast.success(`${localItems.length} records synced to cloud!`);
        } catch (error) {
            console.error("Firestore sync error:", error);
            setSyncStatus("error");
            toast.error(`Sync failed: ${error.message}`);
        }

        setTimeout(() => setSyncStatus("idle"), 3000);
    };

    const addToQueue = async (item) => {
        const newItem = {
            id: crypto.randomUUID(),
            ...item,
            ...sessionSetup,
            projectName: currentProject?.name,
            projectId: currentProject?.id,
            userName: currentUser?.name,
            userId: currentUser?.id,
            timestamp: new Date().toISOString(),
        };

        if (isDuplicate(newItem, queue)) {
            return { success: false, message: "Duplicate record detected" };
        }

        await dbUtils.addItem(newItem);
        setQueue((prev) => [...prev, newItem]);
        return { success: true };
    };

    const logout = () => {
        setCurrentProject(null);
        setCurrentUser(null);
        localStorage.removeItem("inventory_user");
        setSessionSetup({
            locationName: "",
            binNo: "",
            palletNo: "",
            boxType: "Standard",
        });
    };

    const updateCurrentUser = (user) => {
        setCurrentUser(user);
        localStorage.setItem("inventory_user", JSON.stringify(user));
    };

    return (
        <InventoryContext.Provider
            value={{
                currentProject,
                setCurrentProject,
                currentUser,
                setCurrentUser: updateCurrentUser,
                sessionSetup,
                setSessionSetup,
                queue,
                isOnline,
                syncStatus,
                triggerSync,
                addToQueue,
                logout,
            }}
        >
            {children}
        </InventoryContext.Provider>
    );
};

export const useInventory = () => useContext(InventoryContext);
