import axios from 'axios';
import api from '../api';
import * as constant from '../constant/constant';

export default {
    GET_INCLUSION: (name, params) => {
        return axios.get(`${constant.BASE_URL}${api.product.GET_INCLUSION(name, params)}`);
    },
    GET_CITY: (params) => {
        return axios.get(`${constant.BASE_URL}${api.product.GET_CITY(params)}`);
    },
    GET_ALL_INCLUSIONGROUP: (name, params) => {
        return axios.get(`${constant.BASE_URL}${api.product.GET_INCLUSIONGROUP(name, params)}`);
    }
};
