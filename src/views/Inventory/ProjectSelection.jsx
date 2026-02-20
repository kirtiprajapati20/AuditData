import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useInventory } from "../../context/InventoryContext";
import { Box, Typography, Button, Card, CardContent, Grid, Container, Paper } from "@mui/material";
import logo from '../../assets/logo.png';
// import PWAInstallButton from "../../components/PWAInstallButton";

const projects = [
    { id: 1, name: "Warehouse A - North Wing" },
    { id: 2, name: "Warehouse B - South Wing" },
    { id: 3, name: "Central Hub - Packing" },
];

const ProjectSelection = () => {
    const { setCurrentProject, currentUser, setCurrentUser } = useInventory();
    const navigate = useNavigate();
    const [userNameInput, setUserNameInput] = useState("");

    const handleSelect = (project) => {
        setCurrentProject(project);
        navigate("/inventory/setup");
    };

    const handleBack = () => navigate("/");

    const handleSetUser = () => {
        if (userNameInput.trim()) {
            setCurrentUser({ name: userNameInput.trim(), id: "local-" + Date.now() });
        }
    };

    if (!currentUser) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#6b9e87] via-[#3b5e4c] to-[#1e3228]">
                <div className="m-3 w-full max-w-lg bg-white shadow-2xl rounded-3xl p-10 relative">
                    {/* <div className="absolute top-4 right-4">
                        <PWAInstallButton />
                    </div> */}

                    <img
                        src={logo}
                        height={100}
                        width={100}
                        alt="Logo"
                        className="mx-auto mb-2"
                    />
                    <h2 className="text-3xl font-bold text-center mb-6 text-gray-800 font-sans">
                        Welcome to WareCount
                    </h2>
                    <p> Enter your Name to access the system
                    </p>
                    <div className="space-y-6">
                        <div>
                            <label className="block mb-2 text-gray-700 font-medium text-lg">Your Name</label>
                            <input
                                type="text"
                                placeholder="Enter your name"
                                value={userNameInput}
                                onChange={(e) => setUserNameInput(e.target.value)}
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#30cbb0] focus:outline-none text-lg"
                            />
                        </div>

                        <button
                            onClick={handleSetUser}
                            disabled={!userNameInput.trim()}
                            className="w-full bg-[#30cbb0] text-white py-3 rounded-xl font-semibold text-lg hover:bg-[#28b39a] transition shadow-lg disabled:opacity-50"
                        >
                            START COUNTING
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <Container maxWidth="md" sx={{ py: { xs: 10, sm: 12 } }}>
            <Box sx={{ mb: 6 }}>
                <Typography variant="h5" fontWeight="bold" sx={{ color: '#1a1a1a', letterSpacing: -0.5 }}>
                    Select Project
                </Typography>
            </Box>

            <Grid container spacing={4}>
                {projects.map((project) => (
                    <Grid item xs={12} sm={6} md={4} key={project.id}>
                        <Paper
                            elevation={0}
                            sx={{
                                p: 3,
                                height: '100%',
                                cursor: "pointer",
                                borderRadius: 4,
                                border: '1px solid #e0e0e0',
                                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                                '&:hover': {
                                    transform: 'translateY(-8px)',
                                    boxShadow: '0 12px 24px rgba(0,0,0,0.1)',
                                    borderColor: '#30cbb0'
                                }
                            }}
                            onClick={() => handleSelect(project)}
                        >
                            <Typography variant="h6" fontWeight="bold" gutterBottom>
                                {project.name}
                            </Typography>
                            <Typography variant="body2" color="textSecondary">
                                Project ID: {project.id}
                            </Typography>
                        </Paper>
                    </Grid>
                ))}
            </Grid>


        </Container>
    );
};

export default ProjectSelection;