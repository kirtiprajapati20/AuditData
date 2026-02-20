/**
 * Checks if a record already exists in the local queue
 */
export const isDuplicate = (newItem, queue) => {
    return queue.some(item =>
        item.materialCode === newItem.materialCode &&
        item.locationName === newItem.locationName &&
        item.binNo === newItem.binNo &&
        item.palletNo === newItem.palletNo &&
        item.boxType === newItem.boxType &&
        item.projectName === newItem.projectName
    );
};

export default {
    isDuplicate
};
