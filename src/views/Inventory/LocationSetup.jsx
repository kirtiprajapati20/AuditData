import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useInventory } from "../../context/InventoryContext";
import { Box, Typography, Button, TextField, MenuItem, Container, Paper, Stack, IconButton, Grid } from "@mui/material";
import { ArrowBack as ArrowBackIcon, LocationOn as LocationIcon } from "@mui/icons-material";

const boxTypes = ["Standard", "Loose"];

const LocationSetup = () => {
    const { currentProject, sessionSetup, setSessionSetup } = useInventory();
    const navigate = useNavigate();

    const handleBack = () => navigate("/");
    const [formData, setFormData] = useState(sessionSetup);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleNext = () => {
        setSessionSetup(formData);
        navigate("/inventory/capture");
    };

    if (!currentProject) {
        navigate("/");
        return null;
    }

    const primaryColor = "#3b5e4c";

    return (
        <Container maxWidth="sm" sx={{ mt: { xs: 10, sm: 12 }, mb: 4 }}>
            <Paper elevation={0} sx={{ borderRadius: 3, border: "1px solid #e0e0e0", overflow: "hidden", bgcolor: "white" }}>
                <Box sx={{ bgcolor: "rgba(59, 94, 76, 0.05)", p: 3, borderBottom: "1px solid #e0e0e0" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                        <Typography variant="h6" fontWeight="bold" sx={{ color: primaryColor }}>
                            Location Setup
                        </Typography>
                    </Box>
                    <Typography variant="body2" color="textSecondary">
                        Project: {currentProject.name}
                    </Typography>
                </Box>

                <Box sx={{ p: 4 }}>
                    <Stack spacing={3}>
                        <Box>
                            <Typography variant="subtitle2" gutterBottom fontWeight="bold">Location Name</Typography>
                            <TextField
                                name="locationName"
                                placeholder="Enter location"
                                value={formData.locationName}
                                onChange={handleChange}
                                fullWidth
                                required
                                sx={{ '& .MuiOutlinedInput-root': { bgcolor: "#f8f9fa" } }}
                            />
                        </Box>

                        <Grid container spacing={2}>
                            <Grid item xs={6}>
                                <Typography variant="subtitle2" gutterBottom fontWeight="bold">BIN No</Typography>
                                <TextField
                                    name="binNo"
                                    placeholder="BIN-000"
                                    value={formData.binNo}
                                    onChange={handleChange}
                                    fullWidth
                                    required
                                    sx={{ '& .MuiOutlinedInput-root': { bgcolor: "#f8f9fa" } }}
                                />
                            </Grid>
                            <Grid item xs={6}>
                                <Typography variant="subtitle2" gutterBottom fontWeight="bold">Pallet No</Typography>
                                <TextField
                                    name="palletNo"
                                    placeholder="PAL-000"
                                    value={formData.palletNo}
                                    onChange={handleChange}
                                    fullWidth
                                    sx={{ '& .MuiOutlinedInput-root': { bgcolor: "#f8f9fa" } }}
                                />
                            </Grid>
                        </Grid>

                        <Box>
                            <Typography variant="subtitle2" gutterBottom fontWeight="bold">Default Box Type</Typography>
                            <TextField
                                select
                                name="boxType"
                                value={formData.boxType}
                                onChange={handleChange}
                                fullWidth
                                sx={{ '& .MuiOutlinedInput-root': { bgcolor: "#f8f9fa" } }}
                            >
                                {boxTypes.map((option) => (
                                    <MenuItem key={option} value={option}>
                                        {option}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Box>

                        <Button
                            variant="contained"
                            fullWidth
                            size="large"
                            onClick={handleNext}
                            disabled={!formData.locationName || !formData.binNo}
                            sx={{
                                bgcolor: primaryColor,
                                py: 1.5,
                                mt: 2,
                                borderRadius: 2,
                                fontWeight: "bold",
                                textTransform: "none",
                                '&:hover': { bgcolor: "#2e4a3c" }
                            }}
                        >
                            Next: Start Capturing
                        </Button>
                    </Stack>
                </Box>
            </Paper>
        </Container>
    );
};

export default LocationSetup;
