const STORAGE_KEY = "inventory_app_data";

export const getLocalData = () => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : { projects: [], queue: [], history: [] };
};

export const saveLocalData = (data) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const addToQueue = (item) => {
    const data = getLocalData();
    data.queue.push({ ...item, id: crypto.randomUUID(), timestamp: new Date().toISOString() });
    saveLocalData(data);
};

export const getQueue = () => {
    return getLocalData().queue;
};

export const clearQueue = () => {
    const data = getLocalData();
    data.history.push(...data.queue);
    data.queue = [];
    saveLocalData(data);
};
