export default {
    GET_CAR_RENTAL_PRODUCT_BY_ID: (id) => `/betaBookingRental`,
    GET_FERRY_BY_ID: (id) => `/bookingFerry/${id}`,
    GET_FLIGHT_BY_ID: (id) => `/bookingFlight/${id}`,
    GET_PRODUCT_BY_ID: (id) => `/bookingProduct/${id}`,
    GET_ACCOMODATION_BY_ID: (id) => `/bookingAccommodation/${id}`,
    GET_TRANSFER_BY_ID: (id) => `/bookingTransfer/${id}`,
    GET_TASK_BY_BOOKING_ID: (id) => `/bookingTask/booking/${id}`,
    GET_BOOKING_TASK_USER: (id) => `/assignTask/user/${id}`,
    UPDATE_BOOKING_TASK: () => `/assignTask/update`,
    GET_INCLUSION: (name, data) => `/ka_${name}?${data}`,
    GET_CITY: (data) => `/city/getAll?${data}`,
    GET_INCLUSIONGROUP: (name, data) => `/ka_${name}Group?${data ? data : ""}`,

}

