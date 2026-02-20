import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useInventory } from "../../context/InventoryContext";
import {
    Box, Typography, Button, Container, Grid, Paper,
    TextField, IconButton, InputAdornment, MenuItem, Select,
    FormControl, Tabs, Tab, Card, CardContent, Divider
} from "@mui/material";
import {
    ArrowLeft,
    CloudOff,
    Cloud,
    Package,
    QrCode,
    Calendar,
    Save,
    History
} from "lucide-react";
import { Scanner } from "@yudiel/react-qr-scanner";
import { toast } from "react-toastify";

const DataCapture = () => {
    const { currentProject, sessionSetup, setSessionSetup, addToQueue, isOnline, queue, triggerSync, syncStatus } = useInventory();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState(sessionSetup.boxType === "Loose" ? "loose" : "standard");
    const [showScanner, setShowScanner] = useState(false);
    const [activeField, setActiveField] = useState(null);

    const initialFormState = {
        qrCode: "",
        materialCode: "",
        packingDate: new Date().toISOString().split('T')[0],
        expiryDate: "",
        mrp: "",
        boxNumber: "",
        stockCondition: "good",
        quantity: "1"
    };

    const [formData, setFormData] = useState(initialFormState);

    useEffect(() => {
        if (!currentProject) {
            navigate("/");
        }
    }, [currentProject, navigate]);

    const handleTabChange = (event, newValue) => {
        setActiveTab(newValue);
        setSessionSetup(prev => ({
            ...prev,
            boxType: newValue === "standard" ? "Standard" : "Loose"
        }));
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleScan = (result) => {
        if (result && activeField) {
            setFormData(prev => ({ ...prev, [activeField]: result[0].rawValue }));
            setShowScanner(false);
            setActiveField(null);
            toast.success(`${activeField} scanned!`);
        }
    };

    const startScan = (fieldName) => {
        setActiveField(fieldName);
        setShowScanner(true);
    };

    const handleSaveEntry = (e) => {
        e.preventDefault();
        const itemToAdd = {
            ...formData,
            type: activeTab,
            projectId: currentProject?.id,
            timestamp: new Date().toISOString(),
            id: Date.now()
        };

        const result = addToQueue(itemToAdd);

        if (result && !result.success) {
            toast.error(result.message);
            return;
        }

        toast.info(isOnline ? "Item captured! Ready to sync to cloud." : "Stored locally. Will sync when online.");

        setFormData({
            ...initialFormState,
            boxNumber: activeTab === "loose" ? formData.boxNumber : ""
        });
    };

    const primaryColor = "#3b5e4c"; // Dark green from reference

    return (
        <Box sx={{ pt: { xs: 8, md: 10 }, pb: 4, px: 2, maxWidth: 600, mx: "auto" }}>
            {/* Header Section */}
            <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", alignItems: { xs: "flex-start", sm: "center" }, gap: 2, mb: 4 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Box>
                        <Typography variant="h5" fontWeight="bold" sx={{ color: "#1a1a1a", letterSpacing: -0.5 }}>Audit Capture</Typography>
                        <Typography variant="body2" color="textSecondary">Project: {currentProject?.name}</Typography>
                    </Box>
                </Box>

                <Box sx={{ display: "flex", alignItems: "center", gap: 2, width: { xs: "100%", sm: "auto" } }}>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            px: 2, py: 0.75,
                            borderRadius: 10,
                            bgcolor: "white",
                            border: "1px solid #e0e0e0",
                            boxShadow: "0 1px 2px rgba(0,0,0,0.05)"
                        }}
                    >
                        {isOnline ? (
                            <><Cloud size={14} color="#16a34a" /> <Typography variant="caption" fontWeight="bold" color="#16a34a">ONLINE</Typography></>
                        ) : (
                            <><CloudOff size={14} color="#dc2626" /> <Typography variant="caption" fontWeight="bold" color="#dc2626">OFFLINE</Typography></>
                        )}
                    </Box>

                    <Button
                        variant="outlined"
                        onClick={triggerSync}
                        disabled={queue.length === 0}
                        sx={{
                            flex: { xs: 1, sm: "none" },
                            borderRadius: 2,
                            textTransform: "none",
                            fontWeight: "bold",
                            color: primaryColor,
                            borderColor: primaryColor,
                            '&:hover': {
                                borderColor: primaryColor,
                                bgcolor: "rgba(59, 94, 76, 0.05)"
                            }
                        }}
                    >
                        Sync ({queue.length})
                    </Button>
                </Box>
            </Box>

            {/* Tabs Section */}
            <Box sx={{ mb: 4 }}>
                <Tabs
                    value={activeTab}
                    onChange={handleTabChange}
                    variant="fullWidth"
                    sx={{
                        bgcolor: "rgba(255,255,255,0.5)",
                        backdropFilter: "blur(8px)",
                        borderRadius: "12px",
                        p: 0.5,
                        minHeight: 48,
                        boxShadow: "inset 0 1px 3px rgba(0,0,0,0.05)",
                        border: "1px solid rgba(0,0,0,0.05)",
                        '& .MuiTabs-indicator': { display: 'none' },
                        '& .MuiTabs-flexContainer': { gap: 1 },
                        '& .MuiTab-root': {
                            borderRadius: "8px",
                            textTransform: "none",
                            fontWeight: 600,
                            minHeight: 44,
                            color: "#6b7280",
                            fontSize: "0.95rem",
                            transition: "0.2s",
                            '&.Mui-selected': {
                                bgcolor: primaryColor,
                                color: "white",
                                boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)"
                            }
                        }
                    }}
                >
                    <Tab
                        value="standard"
                        label="Standard Box"
                        disabled={sessionSetup.boxType === "Loose"}
                        sx={{
                            '&.Mui-disabled': {
                                opacity: 0.4,
                                cursor: 'not-allowed',
                                pointerEvents: 'auto',
                            }
                        }}
                    />
                    <Tab
                        value="loose"
                        label="Loose Box"
                        disabled={sessionSetup.boxType === "Standard"}
                        sx={{
                            '&.Mui-disabled': {
                                opacity: 0.4,
                                cursor: 'not-allowed',
                                pointerEvents: 'auto',
                            }
                        }}
                    />
                </Tabs>
            </Box>

            {/* Form Content */}
            <form onSubmit={handleSaveEntry}>
                <Card elevation={0} sx={{ borderRadius: 4, border: "1px solid #e0e0e0", boxShadow: "0 10px 15px -3px rgba(0,0,0,0.05), 0 4px 6px -2px rgba(0,0,0,0.05)" }}>
                    <Box sx={{ bgcolor: "rgba(59, 94, 76, 0.05)", p: 3, borderBottom: "1px solid #e0e0e0" }}>
                        <Typography variant="h6" display="flex" alignItems="center" gap={1.5} sx={{ color: primaryColor, fontWeight: "bold", letterSpacing: -0.5 }}>
                            <Package size={22} />
                            {activeTab === "standard" ? "Standard Box Entry" : "Loose Box Entry"}
                        </Typography>
                        <Typography variant="body2" color="#6b7280">
                            {activeTab === "standard" ? "Capture standard inventory unit details" : "Capture details for open or partial boxes"}
                        </Typography>
                    </Box>

                    <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
                        <Grid container spacing={3}>
                            {activeTab === "loose" && (
                                <Grid item xs={12}>
                                    <Typography variant="subtitle2" gutterBottom fontWeight="600" color="#374151">Box Number</Typography>
                                    <TextField
                                        fullWidth
                                        name="boxNumber"
                                        placeholder="LB-000"
                                        value={formData.boxNumber}
                                        onChange={handleInputChange}
                                        required
                                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, bgcolor: "#f9fafb" } }}
                                    />
                                </Grid>
                            )}

                            <Grid item xs={12}>
                                <Typography variant="subtitle2" gutterBottom fontWeight="600" color="#374151" display="flex" alignItems="center" gap={1}>
                                    <QrCode size={16} /> QR/Barcode
                                </Typography>
                                <TextField
                                    fullWidth
                                    name="qrCode"
                                    placeholder="Scan or enter code"
                                    value={formData.qrCode}
                                    onChange={handleInputChange}
                                    required
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, bgcolor: "#f9fafb" } }}
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => startScan("qrCode")}
                                                    sx={{
                                                        bgcolor: "#f3f4f6",
                                                        borderRadius: 1.5,
                                                        p: 1,
                                                        "&:hover": { bgcolor: "#e5e7eb" }
                                                    }}
                                                >
                                                    <QrCode size={18} />
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <Typography variant="subtitle2" gutterBottom fontWeight="600" color="#374151">Material Code</Typography>
                                <TextField
                                    fullWidth
                                    name="materialCode"
                                    placeholder="M-XXXXXX"
                                    value={formData.materialCode}
                                    onChange={handleInputChange}
                                    required
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, bgcolor: "#f9fafb" } }}
                                />
                            </Grid>

                            {activeTab === "loose" && (
                                <Grid item xs={12}>
                                    <Typography variant="subtitle2" gutterBottom fontWeight="600" color="#374151">Stock Condition</Typography>
                                    <Select
                                        fullWidth
                                        name="stockCondition"
                                        value={formData.stockCondition}
                                        onChange={handleInputChange}
                                        sx={{ borderRadius: 2, bgcolor: "#f9fafb" }}
                                    >
                                        <MenuItem value="good">Good Condition</MenuItem>
                                        <MenuItem value="damaged">Damaged</MenuItem>
                                        <MenuItem value="expired">Expired</MenuItem>
                                        <MenuItem value="leaked">Leaked/Open</MenuItem>
                                    </Select>
                                </Grid>
                            )}

                            <Grid item xs={12}>
                                <Typography variant="subtitle2" gutterBottom fontWeight="600" color="#374151" display="flex" alignItems="center" gap={1}>
                                    <Calendar size={16} /> Packing Date
                                </Typography>
                                <TextField
                                    fullWidth
                                    name="packingDate"
                                    type="date"
                                    value={formData.packingDate}
                                    onChange={handleInputChange}
                                    required
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, bgcolor: "#f9fafb" } }}
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <Typography variant="subtitle2" gutterBottom fontWeight="600" color="#374151" display="flex" alignItems="center" gap={1}>
                                    <Calendar size={16} /> Expiry Date
                                </Typography>
                                <TextField
                                    fullWidth
                                    name="expiryDate"
                                    type="date"
                                    value={formData.expiryDate}
                                    onChange={handleInputChange}
                                    required
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, bgcolor: "#f9fafb" } }}
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <Typography variant="subtitle2" gutterBottom fontWeight="600" color="#374151">MRP (per unit)</Typography>
                                <TextField
                                    fullWidth
                                    name="mrp"
                                    type="number"
                                    placeholder="0.00"
                                    value={formData.mrp}
                                    onChange={handleInputChange}
                                    required
                                    inputProps={{ step: "0.01" }}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, bgcolor: "#f9fafb" } }}
                                />
                            </Grid>

                            {activeTab === "loose" && (
                                <Grid item xs={12}>
                                    <Typography variant="subtitle2" gutterBottom fontWeight="600" color="#374151">Loose Quantity</Typography>
                                    <TextField
                                        fullWidth
                                        name="quantity"
                                        type="number"
                                        placeholder="1"
                                        value={formData.quantity}
                                        onChange={handleInputChange}
                                        required
                                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, bgcolor: "#f9fafb" } }}
                                    />
                                </Grid>
                            )}
                        </Grid>
                    </CardContent>

                    <Box sx={{ p: 4, bgcolor: "rgba(0,0,0,0.02)", borderTop: "1px solid #e0e0e0" }}>
                        <Button
                            type="submit"
                            variant="contained"
                            fullWidth
                            size="large"
                            startIcon={<Save size={18} />}
                            sx={{
                                bgcolor: primaryColor,
                                py: 1.75,
                                borderRadius: 3,
                                fontSize: "1rem",
                                fontWeight: "bold",
                                textTransform: "none",
                                boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                                '&:hover': {
                                    bgcolor: "#2e4a3c",
                                    boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)"
                                }
                            }}
                        >
                            Save {activeTab === "standard" ? "Standard" : "Loose"} Entry
                        </Button>
                    </Box>
                </Card>
            </form>

            {/* History Link */}
            <Box sx={{ mt: 4, textAlign: "center" }}>
                <Button
                    variant="text"
                    startIcon={<History size={16} />}
                    onClick={() => navigate("/inventory/summary")}
                    sx={{ color: "#6b7280", textTransform: "none", fontWeight: 500, "&:hover": { color: primaryColor } }}
                >
                    View Capture History
                </Button>
            </Box>

            {/* QR Scanner Dialog */}
            {showScanner && (
                <Paper
                    sx={{
                        position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
                        zIndex: 9999, display: "flex", flexDirection: "column",
                        bgcolor: "black"
                    }}
                >
                    <Box sx={{ p: 2, display: "flex", justifyContent: "space-between", alignItems: "center", bgcolor: "rgba(0,0,0,0.8)", position: "absolute", width: "100%", zIndex: 1, top: 0 }}>
                        <Typography color="white" fontWeight="bold">Scanning {activeField}</Typography>
                        <Button variant="contained" color="error" onClick={() => setShowScanner(false)}>Close</Button>
                    </Box>
                    <Box sx={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Scanner onScan={handleScan} />
                    </Box>
                </Paper>
            )}
        </Box>
    );
};

export default DataCapture;
