import React, { useEffect, useRef } from 'react'
import { useState } from 'react';
import services from '../../../services';
import BookingCard from './BookingCard';
import Navbar from './Navbar';
import { getLocalStorageItem } from '../../../utils/LocalStorageUtils';
import dayjs from 'dayjs';
import Loader from '../../../common/Loader';
import { useLocation } from 'react-router-dom';
const Dashboard = () => {
    const [groupList, setGroupList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isFetchingMore, setIsFetchingMore] = useState(false);
    const loadingRef = React.useRef(false);
    const location = useLocation();
    const tabs = ["Today", "Upcoming", "Completed"];

    const [activeTab, setActiveTab] = useState(() => {
        const fromNotification = location.state?.fromNotification;
        const notifTab = location.state?.tab;

        if (fromNotification && notifTab) {
            const idx = tabs.findIndex(
                t => t.toLowerCase() === notifTab.toLowerCase()
            );
            if (idx !== -1) return idx;
        }

        const savedTab = localStorage.getItem("activeTab");
        return savedTab !== null ? Number(savedTab) : 0;
    });
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    const [targetBookingId, setTargetBookingId] = useState(
        location.state?.bookingId || null
    );
    useEffect(() => {
        localStorage.setItem("activeTab", activeTab);
    }, [activeTab]);

    const userData = getLocalStorageItem("userData")
    let parsedUser = null;
    parsedUser = typeof userData === "string" ? JSON.parse(userData) : userData;

    // Reset and fetch when tab changes
    useEffect(() => {
        setAssignUser([]);
        setPage(1);
        setHasMore(true);
        loadingRef.current = false;
        getData(1, true);
    }, [activeTab]);

    // Fetch on page increment (scroll)
    useEffect(() => {
        if (page > 1) {
            getData(page, false);
        }
    }, [page]);

    // Scroll Listener
    useEffect(() => {
        window.addEventListener('scroll', handleInfiniteScroll);
        return () => window.removeEventListener('scroll', handleInfiniteScroll);
    }, [hasMore]);

    const handleInfiniteScroll = async () => {
        try {
            if (window.innerHeight + document.documentElement.scrollTop + 1 >= document.documentElement.scrollHeight) {
                if (hasMore && !loadingRef.current) {
                    loadingRef.current = true; // Lock immediately
                    setPage((prev) => prev + 1);
                }
            }
        } catch (error) {
            console.log(error);
        }
    }
    const debounceRef = useRef(null);
    const requestIdRef = useRef(0);
    const [assingUser, setAssignUser] = useState([])
    const fetchData = async (pageNum = 1, isTabChange = false) => {
        const requestId = ++requestIdRef.current; // 🔥 unique request

        try {
            loadingRef.current = true;
            if (pageNum === 1 || isTabChange) {
                setLoading(true);
            } else {
                setIsFetchingMore(true);
            }

            const activeTabName = tabs[activeTab].toLowerCase();
            const key =
                activeTabName === "today"
                    ? "today"
                    : activeTabName === "completed"
                        ? "outgoing"
                        : activeTabName;

            const response = await services.recurrence.GETASSIGNTASK({
                id: parsedUser.id,
                dateOperator: key,
                page: pageNum,
                limit: 6
            });

            // ❗ Ignore stale responses
            if (requestId !== requestIdRef.current) return;

            const newData = response?.data?.data || [];
            const totalPages = response?.data?.totalPages;
            if (newData.length === 0 || pageNum === totalPages) {
                setHasMore(false);
            }

            if (isTabChange || pageNum === 1) {
                setAssignUser(newData);
            } else {
                setAssignUser(prev => [...prev, ...newData]);
            }

        } catch (err) {
            console.error(err);
        } finally {
            // 🔥 ONLY latest request can stop loader
            if (requestId === requestIdRef.current) {
                loadingRef.current = false;
                setLoading(false);
                setIsFetchingMore(false);
            }
        }
    };


    const getData = (pageNum = 1, isTabChange = false) => {
        // clear previous debounce
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        debounceRef.current = setTimeout(() => {
            fetchData(pageNum, isTabChange);
        }, 300); // 👈 debounce delay (300ms is sweet spot)
    };

    /*   const getData = async (pageNum = 1, isTabChange = false) => {
          // if (loadingRef.current && !isTabChange) return;
  
          try {
              loadingRef.current = true;
              if (pageNum === 1 || isTabChange) {
                  setLoading(true);
              } else {
                  setIsFetchingMore(true);
              }
  
              const activeTabName = tabs[activeTab].toLowerCase();
              const key =
                  activeTabName === "Today"
                      ? "today"
                      : activeTabName === "completed"
                          ? "outgoing"
                          : activeTabName;
  
              const response = await services.recurrence.GETASSIGNTASK({
                  id: parsedUser.id,
                  dateOperator: key,
                  page: pageNum,
                  limit: 6
              });
  
              const newData = response?.data?.data || [];
  
              if (newData.length === 0) {
                  setHasMore(false);
              }
  
              if (isTabChange || pageNum === 1) {
                  setAssignUser(newData);
              } else {
                  setAssignUser(prev => [...prev, ...newData]);
              }
  
          } catch (err) {
              console.error(err);
          }
          finally {
              setTimeout(() => {
                  loadingRef.current = false;
                  setLoading(false);
                  setIsFetchingMore(false);
              }, 500);
          }
      } */
    function formatDate(dateInput) {
        if (!dateInput) return "";

        const slashFormat = /^\d{2}\/\d{2}\/\d{4}$/;
        if (slashFormat.test(dateInput)) {
            return dateInput;
        }

        if (/^\d{4}-\d{2}-\d{2}T/.test(dateInput)) {
            const [year, month, day] = dateInput.split("T")[0].split("-");
            return `${day}/${month}/${year}`;
        }

        const d = new Date(dateInput);
        if (isNaN(d)) return "";

        const day = String(d.getUTCDate()).padStart(2, "0");
        const month = String(d.getUTCMonth() + 1).padStart(2, "0");
        const year = d.getUTCFullYear();

        return `${day}/${month}/${year}`;
    }
    const getProductTypeFromItem = (item) => {
        if (!item) return null;

        if (item.productType) return item.productType;
        if (item.transferId) return "transfer";
        if (item.accomodationId || item.accommodationId) return "Accommodation"; // handle spelling
        if (item.flightId) return "Flight";
        if (item.rentalId) return "rental";
        if (item.ferryId) return "ferry";
        if (item.productId) return "product";

        const tripType = item?.availability?.tripType;
        if (typeof tripType === "string" && tripType.toLowerCase().includes("ferry")) {
            return "ferry";
        }

        const possibleKeys = ['Accommodation', 'Product', 'Flight', 'Transfer', 'CarRental', 'Ferry'];
        for (const key of possibleKeys) {
            if (item[key]) return key.toLowerCase();
        }

        return null;
    };
    const getProductGroupKey = (item) => {
        const getItemTime = (item, productId) => {

            return getBookingTime(item, productId) || item?.availability?.startTime
                || item?.availability?.selectedTimeForDay?.time?.startTime;;
        };
        const productId = item?.Product?.id || item?.Product?.code;
        if (productId) {
            const startTime = getItemTime(item, productId);

            return startTime
                ? `product_${productId}_time_${startTime}`
                : `product_${productId}`;
        }

        const accommodation = item?.Accommodation;
        const accommodationId = accommodation?.id || accommodation?.code;
        if (accommodationId) {
            const timeObj = accommodation?.times?.find(t => t.checkInTime);
            return timeObj?.checkInTime
                ? `accommodation_${accommodationId}_time_${timeObj.checkInTime}`
                : `accommodation_${accommodationId}`;
        }

        const typeMapping = ['Flight', 'Ferry', 'Transfer', 'CarRental'];
        for (const type of typeMapping) {
            const obj = item?.[type];
            const id = obj?.id || obj?.code;
            if (id) {
                const time = getItemTime(item);
                const keyType = type === 'CarRental' ? 'carRental' : type.toLowerCase();
                return time
                    ? `${keyType}_${id}_time_${time}`
                    : `${keyType}_${id}`;
            }
        }

        const productType = getProductTypeFromItem(item);
        if (productType) return `type_${productType}`;

        return `fallback_${Date.now()}`;
    };
    const getBookingTime = (item, tripItemId = null) => {

        // 1️⃣ Accommodation
        if (item?.Accommodation?.times) {
            for (const accTime of item.Accommodation.times) {
                if (accTime?.checkInTime) return accTime.checkInTime;
            }
        }

        // 2️⃣ Availability
        if (item?.availability?.selectedTimeForDay?.label) {
            return item.availability.selectedTimeForDay.label;
        }

        // 3️⃣ Ka_trip (FIXED)
        if (item?.Ka_trip?.columns && tripItemId !== null) {
            for (const column of item.Ka_trip.columns) {
                if (Array.isArray(column.items)) {
                    for (const tripItem of column.items) {

                        // ✅ Match exact trip item
                        if (tripItem.id !== tripItemId) continue;

                        if (tripItem.calculationOfgroup?.time?.startTime) {
                            return tripItem.calculationOfgroup.time.startTime;
                        }
                        if (tripItem.startTime) {
                            return tripItem.startTime;
                        }
                    }
                }
            }
        }

        return null;
    };
    function formateBookingDate(date) {

        if (!date) return 0;
        if (typeof date === 'string') {
            if (date.includes('T')) {
                return dayjs(date).valueOf();
            }
            if (/^\d{2}\/\d{2}\/\d{4}$/.test(date)) {
                return dayjs(date, 'DD/MM/YYYY').valueOf();
            }
        }
        return dayjs(date).valueOf();
    }

    const groupSimilarBookings = (bookings = []) => {
        const dateGroups = {};

        bookings.forEach((bookingItem, index) => {
            const item = bookingItem?.bookingData;
            if (!item) return;
            const rawDate = formatDate(item?.type === "manual" ? item?.availability?.dateSelect : item?.accBookingDate)
            const date = rawDate
            // if (!date) return;

            if (!dateGroups[date]) {
                dateGroups[date] = [];
            }

            const key = getProductGroupKey(item) || "unknown_key";

            const timeMatch = key.match(/_time_(\d{2}:\d{2})$/);
            const time = timeMatch ? timeMatch[1] : null;
            let group = dateGroups[date].find(g => g.key === key);

            if (!group) {
                const productId =
                    item?.Product?.id || item?.Product?.code ||
                    item?.Accommodation?.id || item?.Accommodation?.code ||
                    item?.Flight?.id || item?.Flight?.code ||
                    item?.Ferry?.id || item?.Ferry?.code ||
                    item?.Transfer?.id || item?.Transfer?.code ||
                    item?.CarRental?.id || item?.CarRental?.code ||
                    null;

                group = {
                    key,
                    time,
                    items: [],
                    productId,
                    hasPackage: false,
                    hasManual: false,
                    productCount: 0,
                    accBookingDate: date,
                    createdAt: item?.createdAt || null,
                    bookingProductDestination: item,
                    bookingStatus: item?.bookingStatus || null,
                    bookingData: {
                        ...item,
                        productType: bookingItem?.productType,
                        bookingAssignees: bookingItem.bookingAssignees

                    }


                };

                dateGroups[date].push(group);
            }

            let isPackage;
            let isManual;

            if (item?.type === "bookingViaTrip") {
                isPackage = true;
                isManual = false;
            } else if (item?.type === "manual") {
                isPackage = false;
                isManual = true;
            } else {
                isPackage = false;
                isManual = false;
            }

            if (isPackage) group.hasPackage = true;
            if (isManual) group.hasManual = true;

            group.items.push({ ...item, originalIndex: index });
        });

        return Object.keys(dateGroups)
            .sort((a, b) => formateBookingDate(a) - formateBookingDate(b))
            .map(date => {
                const groups = dateGroups[date]
                    .sort((a, b) => {
                        if (!a.time) return 1;
                        if (!b.time) return -1;
                        return a.time.localeCompare(b.time);
                    })
                    .map(group => {
                        let title = "manual";

                        if (group.hasPackage && group.hasManual) title = "manual/package";
                        else if (group.hasPackage) title = "package";

                        return { ...group, title };
                    });

                return { date, groups };
            });
    };


    useEffect(() => {
        const group = groupSimilarBookings(assingUser)
        setGroupList(group);
    }, [assingUser]);

    const [destinationData, setDestinationData] = useState({
        country: [],
        state: [],
        cities: []
    });
    const getAllDestination = async () => {
        try {
            const params = new URLSearchParams({ falsePagination: true }).toString();
            const StateRes = await services.product.GET_INCLUSION("destinations", params);
            const citiesRes = await services.product.GET_CITY(params);
            const countyResponse = await services.product.GET_ALL_INCLUSIONGROUP("destinations", params);
            setDestinationData({
                state: StateRes?.data?.data || [],
                cities: citiesRes?.data?.data || [],
                country: countyResponse?.data?.data || []
            });
        } catch (error) {
            console.error(error);
        }
    };
    useEffect(() => {
        getAllDestination()
    }, [])

    return (
        <>
            <Navbar tabs={tabs} setActiveTab={setActiveTab} activeTab={activeTab} />
            {loading ? (
                <Loader />
            ) : (
                <>
                    {groupList?.length > 0 ? (
                        groupList
                            .slice()
                            .reverse()
                            .map((item, idx) => (
                                <BookingCard
                                    key={idx}
                                    booking={item}
                                    targetBookingId={targetBookingId}
                                    clearTargetBooking={() => setTargetBookingId(null)}
                                    destinationData={destinationData}
                                    setDestinationData={setDestinationData}
                                />
                            ))
                    ) : (
                        <div className="flex items-center justify-center min-h-[calc(100vh-80px)] text-gray-500">
                            No bookings found.
                        </div>
                    )}
                    {isFetchingMore && <Loader fullScreen={false} />}
                </>
            )}
        </>
    )
}

export default Dashboard
