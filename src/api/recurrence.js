export default {
  GETALLRECURRENCE: (id) => `/userRecurrence/user/${id}`,
  GETASSIGNTASK: ({
    id,
    dateOperator,
    startDate,
    endDate,
    page,
    limit,
    falsePagination
  }) => {
    const params = new URLSearchParams();

    if (dateOperator) params.append("dateOperator", dateOperator);
    if (startDate) params.append("startDate", startDate);
    if (endDate) params.append("endDate", endDate);

    // ✅ Pagination (optional)
    if (page) params.append("page", page);
    if (limit) params.append("limit", limit);
    if (falsePagination) params.append("falsePagination", falsePagination);
    const queryString = params.toString();

    return `/assignTask/user/${id}${queryString ? `?${queryString}` : ""}`;
  },
  GETASSIGNTASK_BYID: (id, startDate, endDate) => `/assignTask/assignedUsersByDate/${id}?startDate=${startDate}&endDate=${endDate}`,
  GET_CALENDER_ASSIGNTASK_BYID: (id, startDate, endDate) => `/assignTask/calenderByUserId/${id}?startDate=${startDate}&endDate=${endDate}`,
}



