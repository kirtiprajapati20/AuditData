

import axios from 'axios';
import api from '../api';
import * as constant from '../constant/constant';
import { getLocalStorageItem } from '../utils/LocalStorageUtils';
export default {
    GETALLRECURRENCE: (id) => {
        return new Promise(async (resolve, reject) => {
            try {
                const response = await axios.get(
                    constant.BASE_URL + api.recurrence.GETALLRECURRENCE(id)
                );
                resolve(response);
            } catch (err) {
                reject(err);
            }
        });
    },
    // services/recurrence.js
    GETASSIGNTASK: async ({
        id,
        dateOperator,
        startDate,
        endDate,
        page,
        limit,
        falsePagination
    }) => {
        const token = getLocalStorageItem("access_token");

        const url =
            constant.BASE_URL +
            api.recurrence.GETASSIGNTASK({
                id,
                dateOperator,
                startDate,
                endDate,
                page,
                limit,
                falsePagination
            });

        return axios.get(url, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
    },
    GETASSIGNTASK_BYID: (id, startDate, endDate) => {
        const token = getLocalStorageItem("access_token");
        return new Promise(async (resolve, reject) => {
            try {
                const response = await axios.get(
                    constant.BASE_URL + api.recurrence.GETASSIGNTASK_BYID(id, startDate, endDate),
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        }
                    }
                );
                resolve(response);
            } catch (err) {
                reject(err);
            }
        });
    },
    GET_CALENDER_ASSIGNTASK_BYID: (id, startDate, endDate) => {
        const token = getLocalStorageItem("access_token");
        return new Promise(async (resolve, reject) => {
            try {
                const response = await axios.get(
                    constant.BASE_URL + api.recurrence.GET_CALENDER_ASSIGNTASK_BYID(id, startDate, endDate),
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        }
                    }
                );
                resolve(response);
            } catch (err) {
                reject(err);
            }
        });
    },


};








