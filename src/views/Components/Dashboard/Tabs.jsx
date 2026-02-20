import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import {
    Card, CardActions, CardContent, Button, Typography,
    CardHeader, IconButton, Menu, MenuItem, ListItemIcon,
    ListItemText, Divider
} from '@mui/material';
import CloseIcon from "@mui/icons-material/Close";
import MenuIcon from '@mui/icons-material/Menu';
import Person2Icon from '@mui/icons-material/Person2';
import LogoutIcon from '@mui/icons-material/Logout';
import NotificationsIcon from '@mui/icons-material/Notifications';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import LocationOffIcon from '@mui/icons-material/LocationOff';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';

import PWAInstallButton from "../../../components/PWAInstallButton";
import { PRIMARY } from "../../../common/color";
import services from "../../../services";
import { useAuth } from "../../../context/ProfileUpdateContext";
import VoiceCall from "../VoiceCall/VoiceCall"; // Comentado no original
import { useSocket } from "../../../hooks/useSocket"; // Não necessário se usarmos useGeoLocation
import CallIcon from '@mui/icons-material/Call'; // Comentado no original

import { useGeoLocation } from "../../../hooks/useGeoLocation";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const Tabs = () => {
    const { user, logout } = useAuth();
    const parsedUser = typeof user === "string" ? JSON.parse(user) : user;

    const navigate = useNavigate();
    const location = useLocation();

    const isRoot = location.pathname === "/";



    const [logOutopen, setLogOutOpen] = useState(false);

    // --- ESTADOS PARA O MENU HAMBURGER ---
    const [anchorEl, setAnchorEl] = useState(null);
    const isMenuOpen = Boolean(anchorEl);

    // --- HOOK DE GEOLOCALIZAÇÃO ---
    const { isConnected, isTracking, start, stop } = useGeoLocation(parsedUser);

    const handleOpenMenu = (event) => setAnchorEl(event.currentTarget);
    const handleCloseMenu = () => setAnchorEl(null);

    const handleLogout = async () => {
        handleCloseMenu();
        if (isTracking) stop(); // Para o GPS antes de sair
        await services.auth.LOGOUT();
        logout();
        navigate("/", { replace: true });
    };



    const handleGpsToggle = () => {
        handleCloseMenu();
        if (!isConnected) return;
        isTracking ? stop() : start();
    };

    const [inventoryUser, setInventoryUser] = useState(null);

    useEffect(() => {
        const saved = localStorage.getItem("inventory_user");
        if (saved) {
            try {
                setInventoryUser(JSON.parse(saved));
            } catch (e) {
                console.error("Error parsing inventory user", e);
            }
        }
    }, []);

    const displayName = inventoryUser?.name || parsedUser?.name || 'User';

    return (
        <>
            <nav className="w-full bg-[#3b5e4c] shadow-md px-6 py-4 flex justify-between items-center fixed top-0 left-0 z-50 h-[50px]">

                {/* ESQUERDA: BACK + PERFIL */}
                <div className="flex items-center">
                    {!isRoot && (
                        <>
                            <ArrowBackIcon
                                onClick={() => navigate(-1)}
                                className="text-white cursor-pointer mr-3"
                            />
                            <div className="h-6 w-[1px] bg-white/30 mr-3" />
                        </>
                    )}
                    <Person2Icon className="text-white cursor-pointer" />
                    <p className="text-lg font-bold text-white cursor-pointer ml-2 pt-3 truncate max-w-[120px] sm:max-w-none">
                        {displayName}
                    </p>
                </div>

                {/* DESKTOP ACTIONS */}
                <div className="hidden md:flex items-center gap-4">
                    <PWAInstallButton />

                </div>

                {/* MOBILE HAMBURGER */}
                <div className="flex md:hidden items-center">
                    <IconButton onClick={handleOpenMenu}>
                        <MenuIcon className="text-white" />
                    </IconButton>
                    <Menu
                        anchorEl={anchorEl}
                        open={isMenuOpen}
                        onClose={handleCloseMenu}
                        PaperProps={{ style: { width: '220px', borderRadius: '12px', marginTop: '10px' } }}
                    >






                        <Divider />

                        <MenuItem >
                            <ListItemIcon><LogoutIcon fontSize="small" color="error" /></ListItemIcon>
                            <ListItemText primary="Logout" sx={{ color: 'error.main' }} />
                        </MenuItem>
                    </Menu>
                </div>
            </nav>

            {/* MODAL DE LOGOUT */}
            {logOutopen && (
                <div className="fixed inset-0 flex items-center justify-center z-[100] bg-black/40 backdrop-blur-sm">
                    <Card sx={{ minWidth: 320, borderRadius: 4, boxShadow: 24 }}>
                        <CardHeader
                            action={<IconButton onClick={() => setLogOutOpen(false)}><CloseIcon /></IconButton>}
                            title={<Typography variant="h6" color="error">Confirm Logout</Typography>}
                        />
                        <CardContent>
                            <Typography variant="body1">Are you sure you want to end your session?</Typography>
                        </CardContent>
                        <CardActions className="justify-end p-4">
                            <Button onClick={() => setLogOutOpen(false)} color="inherit">Cancel</Button>
                            <Button variant="contained" onClick={handleLogout} sx={{ bgcolor: PRIMARY, "&:hover": { bgcolor: PRIMARY } }}>
                                Confirm
                            </Button>
                        </CardActions>
                    </Card>
                </div>
            )}
        </>
    );
};

export default Tabs;