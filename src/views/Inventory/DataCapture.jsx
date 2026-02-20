import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useInventory } from "../../context/InventoryContext";
import {
    Box, Typography, Button, Container, Grid, Paper,
    TextField, IconButton, InputAdornment, MenuItem, Select,
    FormControl, Tabs, Tab, Card, CardContent, Divider,
    Dialog, DialogContent, DialogActions
} from "@mui/material";
import {
    ArrowLeft,
    CloudOff,
    Cloud,
    Package,
    Barcode,
    Calendar,
    Save,
    History
} from "lucide-react";
import { Scanner } from "@yudiel/react-qr-scanner";
import { toast } from "react-toastify";

const DataCapture = () => {
    const { currentProject, sessionSetup, setSessionSetup, addToQueue, isOnline, queue, triggerSync } = useInventory();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState(sessionSetup.boxType === "Loose" ? "loose" : "standard");
    const [showScanner, setShowScanner] = useState(false);
    const [activeField, setActiveField] = useState(null);
    const [showSuccessPopup, setShowSuccessPopup] = useState(false);
    const [savedCount, setSavedCount] = useState(0);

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
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});

    const validate = (data, tab) => {
        const errs = {};
        if (!data.qrCode.trim()) errs.qrCode = "Barcode is required.";
        if (!data.materialCode.trim()) errs.materialCode = "Material Code is required.";
        if (!data.packingDate) errs.packingDate = "Packing Date is required.";
        if (!data.expiryDate) {
            errs.expiryDate = "Expiry Date is required.";
        } else if (data.packingDate && data.expiryDate <= data.packingDate) {
            errs.expiryDate = "Expiry Date must be after Packing Date.";
        }
        if (!data.mrp && data.mrp !== 0) {
            errs.mrp = "MRP is required.";
        } else if (Number(data.mrp) < 0) {
            errs.mrp = "MRP must be a positive number.";
        }
        if (tab === "loose") {
            if (!data.boxNumber.trim()) errs.boxNumber = "Box Number is required.";
            if (!data.quantity || Number(data.quantity) < 1)
                errs.quantity = "Quantity must be at least 1.";
        }
        return errs;
    };

    useEffect(() => {
        if (!currentProject) {
            navigate("/");
        }
    }, [currentProject, navigate]);

    const handleTabChange = (event, newValue) => {
        setActiveTab(newValue);
        setErrors({});
        setTouched({});
        setSessionSetup(prev => ({
            ...prev,
            boxType: newValue === "standard" ? "Standard" : "Loose"
        }));
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear error for this field as user types
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: undefined }));
    };

    const handleBlur = (e) => {
        const { name } = e.target;
        setTouched(prev => ({ ...prev, [name]: true }));
        const fieldErrors = validate({ ...formData, [name]: formData[name] }, activeTab);
        setErrors(prev => ({ ...prev, [name]: fieldErrors[name] }));
    };

    const handleScan = (result) => {
        if (result && activeField) {
            setFormData(prev => ({ ...prev, [activeField]: result[0].rawValue }));
            setErrors(prev => ({ ...prev, [activeField]: undefined }));
            setShowScanner(false);
            setActiveField(null);
            toast.success(`Barcode scanned!`);
        }
    };

    const startScan = (fieldName) => {
        if (!navigator.mediaDevices?.getUserMedia) {
            toast.error("Camera not supported in this browser.");
            return;
        }
        if (!window.isSecureContext && location.hostname !== "localhost") {
            toast.error("Use HTTPS on mobile to enable camera.");
            return;
        }
        setActiveField(fieldName);
        setShowScanner(true);
    };

    const handleScanError = (error) => {
        console.log("Scanner error:", error);

        if (error?.name === "NotAllowedError") {
            toast.error("Camera permission denied.");
        } else if (error?.name === "NotFoundError") {
            toast.error("No camera found.");
        } else if (error?.name === "NotReadableError") {
            toast.error("Camera already in use.");
        } else {
            toast.error("Scanner failed.");
        }
    };


    const handleSaveEntry = async (e) => {
        e.preventDefault();
        const allErrors = validate(formData, activeTab);
        // Mark all fields as touched so errors show
        const allTouched = Object.fromEntries(Object.keys(formData).map(k => [k, true]));
        setTouched(allTouched);
        setErrors(allErrors);
        if (Object.keys(allErrors).length > 0) {
            toast.error("Please fix the errors before saving.");
            return;
        }

        const itemToAdd = {
            ...formData,
            type: activeTab,
            projectId: currentProject?.id,
            timestamp: new Date().toISOString(),
            id: Date.now()
        };

        const result = await addToQueue(itemToAdd);

        if (result && !result.success) {
            toast.error(result.message);
            return;
        }

        // Clear all fields after save
        setFormData({
            qrCode: "",
            materialCode: "",
            packingDate: "",
            expiryDate: "",
            mrp: "",
            boxNumber: "",
            stockCondition: "",
            quantity: ""
        });
        setErrors({});
        setTouched({});
        setSavedCount(prev => prev + 1);
        toast.success(isOnline ? "Saved. Will sync to cloud." : "Saved offline. Will sync when online.");
        setShowSuccessPopup(false);
    };

    const primaryColor = "#3b5e4c"; // Dark green from reference

    return (
        <Box sx={{ pt: { xs: 8, md: 10 }, pb: 4, px: { xs: 1, sm: 2 }, maxWidth: { xs: "100%", sm: 600 }, mx: "auto" }}>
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
                                        onBlur={handleBlur}
                                        error={touched.boxNumber && Boolean(errors.boxNumber)}
                                        helperText={touched.boxNumber && errors.boxNumber}
                                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, bgcolor: "#f9fafb" } }}
                                    />
                                </Grid>
                            )}

                            <Grid item xs={12}>
                                <Typography variant="subtitle2" gutterBottom fontWeight="600" color="#374151" display="flex" alignItems="center" gap={1}>
                                    <Barcode size={16} /> Barcode
                                </Typography>
                                <TextField
                                    fullWidth
                                    name="qrCode"
                                    placeholder="Scan or enter code"
                                    value={formData.qrCode}
                                    onChange={handleInputChange}
                                    onBlur={handleBlur}
                                    error={touched.qrCode && Boolean(errors.qrCode)}
                                    helperText={touched.qrCode && errors.qrCode}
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
                                                    <Barcode size={18} />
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
                                    onBlur={handleBlur}
                                    error={touched.materialCode && Boolean(errors.materialCode)}
                                    helperText={touched.materialCode && errors.materialCode}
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
                                    onBlur={handleBlur}
                                    error={touched.packingDate && Boolean(errors.packingDate)}
                                    helperText={touched.packingDate && errors.packingDate}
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
                                    onBlur={handleBlur}
                                    error={touched.expiryDate && Boolean(errors.expiryDate)}
                                    helperText={touched.expiryDate && errors.expiryDate}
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
                                    onBlur={handleBlur}
                                    error={touched.mrp && Boolean(errors.mrp)}
                                    helperText={touched.mrp && errors.mrp}
                                    inputProps={{ step: "0.01", min: "0" }}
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
                                        onBlur={handleBlur}
                                        error={touched.quantity && Boolean(errors.quantity)}
                                        helperText={touched.quantity && errors.quantity}
                                        inputProps={{ min: 1 }}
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

            {/* Barcode Scanner Dialog */}
            {showScanner && (
                <Paper
                    sx={{
                        position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
                        zIndex: 9999, display: "flex", flexDirection: "column",
                        bgcolor: "black"
                    }}
                >
                    {/* Header */}




                    <Box sx={{
                        p: 2, display: "flex", justifyContent: "space-between",
                        alignItems: "center", bgcolor: "rgba(0,0,0,0.85)",
                        position: "absolute", width: "100%", zIndex: 10, top: 0
                    }}>
                        <Box>
                            <Typography color="white" fontWeight="bold" fontSize="1rem">
                                Scan Barcode
                            </Typography>
                            <Typography color="rgba(255,255,255,0.6)" fontSize="0.75rem">
                                Hold steady over the barcode
                            </Typography>
                        </Box>
                        <Button
                            variant="outlined"
                            size="small"
                            onClick={() => setShowScanner(false)}
                            sx={{ color: "white", borderColor: "rgba(255,255,255,0.4)", borderRadius: 2 }}
                        >
                            Cancel
                        </Button>
                    </Box>

                    {/* Camera View */}
                    <Box sx={{ flex: 1, position: "relative", overflow: "hidden" }}>
                        <Scanner
                            onScan={handleScan}
                            onError={handleScanError}
                            constraints={{
                                video: {
                                    facingMode: "environment",
                                }
                            }}
                            formats={[
                                "code_128", "code_39", "code_93",
                                "ean_13", "ean_8", "upc_a", "upc_e",
                                "itf", "codabar",
                                "qr_code", "data_matrix", "pdf417"
                            ]}
                            components={{ audio: false }}
                            styles={{
                                container: {
                                    width: "100%",
                                    height: "100%",
                                    paddingTop: "56px",
                                    paddingBottom: "80px"
                                },
                                video: {
                                    objectFit: "cover",
                                    width: "100%",
                                    height: "100%"
                                }
                            }}
                        />

                        {/* Scan guide overlay */}
                        <Box sx={{
                            position: "absolute",
                            top: "50%", left: "50%",
                            transform: "translate(-50%, -50%)",
                            width: "70vw", maxWidth: 280, height: 120,
                            border: "2px solid rgba(59, 94, 76, 0.9)",
                            borderRadius: 2,
                            boxShadow: "0 0 0 9999px rgba(0,0,0,0.45)",
                            pointerEvents: "none"
                        }}>
                            {/* Corner markers */}
                            {[{ top: -2, left: -2 }, { top: -2, right: -2 }, { bottom: -2, left: -2 }, { bottom: -2, right: -2 }].map((pos, i) => (
                                <Box key={i} sx={{
                                    position: "absolute", width: 20, height: 20,
                                    borderColor: "#3b5e4c",
                                    borderTopWidth: i < 2 ? 3 : 0,
                                    borderBottomWidth: i >= 2 ? 3 : 0,
                                    borderLeftWidth: i % 2 === 0 ? 3 : 0,
                                    borderRightWidth: i % 2 !== 0 ? 3 : 0,
                                    borderStyle: "solid",
                                    ...pos
                                }} />
                            ))}
                            {/* Scan line animation */}
                            <Box sx={{
                                position: "absolute", left: 4, right: 4, height: 2,
                                bgcolor: "#3b5e4c", opacity: 0.8,
                                animation: "scanLine 1.5s ease-in-out infinite",
                                top: "50%",
                                "@keyframes scanLine": {
                                    "0%": { top: "10%" },
                                    "50%": { top: "85%" },
                                    "100%": { top: "10%" }
                                }
                            }} />
                        </Box>
                    </Box>

                    {/* Footer hint */}
                    <Box sx={{
                        p: 2, bgcolor: "rgba(0,0,0,0.85)", textAlign: "center",
                        position: "absolute", bottom: 0, width: "100%"
                    }}>
                        <Typography color="rgba(255,255,255,0.7)" fontSize="0.8rem">
                            📦 Supports Code128 · Code39 · EAN · QR and more
                        </Typography>
                    </Box>
                </Paper>
            )}

            {/* SUCCESS POPUP */}
            <Dialog
                open={showSuccessPopup}
                onClose={() => setShowSuccessPopup(false)}
                PaperProps={{
                    sx: {
                        borderRadius: 4,
                        p: 2,
                        minWidth: 300,
                        textAlign: "center",
                        boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)"
                    }
                }}
            >
                <DialogContent sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, py: 3 }}>
                    <Box sx={{
                        width: 72, height: 72, borderRadius: "50%",
                        bgcolor: "rgba(59, 94, 76, 0.1)",
                        display: "flex", alignItems: "center", justifyContent: "center"
                    }}>
                        <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
                            <circle cx="12" cy="12" r="12" fill="#3b5e4c" opacity="0.15" />
                            <path d="M7 13l3 3 7-7" stroke="#3b5e4c" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </Box>
                    <Typography variant="h6" fontWeight="bold" sx={{ color: "#1a1a1a" }}>
                        Entry Saved!
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                        Item #{savedCount} added to the queue.
                        {isOnline ? " Ready to sync to cloud." : " Will sync when online."}
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ justifyContent: "center", gap: 1, pb: 2 }}>
                    <Button
                        variant="outlined"
                        onClick={() => { navigate("/"); }}
                        sx={{ borderRadius: 3, textTransform: "none", borderColor: "#3b5e4c", color: "#3b5e4c" }}
                    >
                        View History
                    </Button>
                    <Button
                        variant="contained"
                        onClick={() => setShowSuccessPopup(false)}
                        sx={{ borderRadius: 3, textTransform: "none", bgcolor: "#3b5e4c", "&:hover": { bgcolor: "#2d4a3e" } }}
                    >
                        Add Another
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default DataCapture;
