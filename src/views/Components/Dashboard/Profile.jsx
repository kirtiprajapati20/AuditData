import React from 'react'
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import WatchLaterIcon from '@mui/icons-material/WatchLater';
import EventNoteIcon from '@mui/icons-material/EventNote';
import StarIcon from '@mui/icons-material/Star';
import StorageIcon from '@mui/icons-material/Storage';
import AirplanemodeActiveIcon from '@mui/icons-material/AirplanemodeActive';
import FavoriteIcon from '@mui/icons-material/Favorite';
import BlurCircularIcon from '@mui/icons-material/BlurCircular';
import ReviewsIcon from '@mui/icons-material/Reviews';
import KeyboardBackspaceIcon from '@mui/icons-material/KeyboardBackspace';
import { useNavigate } from 'react-router-dom';
const Profile = () => {
    const data = [
        { title: "Resource Management", icon: CalendarTodayIcon, onclick: '/resource' },
        { title: "Attendence Management", icon: WatchLaterIcon, onclick: '/attendence-management' },
        { title: "Task /Booking", icon: EventNoteIcon, onclick: '/dashboard' },
        { title: "Performance Management", icon: StarIcon },
        { title: "Asset Management", icon: StorageIcon },
        { title: "Travel & Expense Management", icon: AirplanemodeActiveIcon, onclick: '/expense' },
        { title: "Wishlist", desc: "Edit item", icon: FavoriteIcon, onclick: '/wishlist' },
        { title: "Customer Supplort", icon: BlurCircularIcon },
        { title: "My Reviews", icon: ReviewsIcon, onclick: '/reviews' },
    ];
    const navigate = useNavigate();

    return (
        <>
           
            <div className="w-full flex justify-center  pt-[62px] lg:pt-[70px] mb-4">
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-6 max-w-4xl w-full">
                    {data.map((item, index) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={index}
                                className="inner w-full rounded-xl shadow-md p-4 text-white flex flex-col items-center bg-[#30cbb0] cursor-pointer"
                                style={{ backgroundColor: item.color }}
                                onClick={() => item.onclick && navigate(item.onclick)}
                            >
                                <Icon className="!text-white !text-3xl mb-3" />
                                <h6 className="text-sm lg:text-base font-semibold text-center m-0">
                                    {item.title}
                                </h6>
                            </div>

                        );
                    })}
                </div>

            </div>

        </>

    )
}

export default Profile
