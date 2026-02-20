import React from "react";
import { useNavigate } from "react-router-dom";
import { useInventory } from "../../context/InventoryContext";
import {
    Box, Typography, Button, Container, Paper,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Alert, CircularProgress
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

const CaptureSummary = () => {
    const { queue, isOnline, triggerSync, syncStatus } = useInventory();
    const navigate = useNavigate();

    // Get only the most recent items (from the last session)
    // For simplicity in this demo, we'll show the entire queue
    const recentItems = queue.slice(-10);

    return (
        <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
            <Paper elevation={3} sx={{ p: 4, textAlign: "center" }}>
                <CheckCircleIcon color="success" sx={{ fontSize: 60, mb: 2 }} />
                <Typography variant="h4" gutterBottom>
                    Transfer Complete
                </Typography>
                <Typography variant="body1" color="textSecondary" sx={{ mb: 3 }}>
                    {queue.length} items are currently saved locally.
                </Typography>

                {queue.length > 0 && (
                    <Box sx={{ mt: 2, mb: 4, p: 2, bgcolor: "#f5f5f5", borderRadius: 2 }}>
                        <Typography variant="h6" gutterBottom color="primary">
                            Sync to Google Sheets
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 2 }}>
                            Ready to upload {queue.length} records to the online database.
                        </Typography>
                        <Button
                            variant="contained"
                            color="primary"
                            size="large"
                            fullWidth
                            onClick={triggerSync}
                            disabled={syncStatus === "syncing" || !isOnline}
                            startIcon={syncStatus === "syncing" ? <CircularProgress size={20} color="inherit" /> : null}
                        >
                            {syncStatus === "syncing" ? "Syncing..." : "Sync All Now"}
                        </Button>
                        {!isOnline && (
                            <Typography variant="caption" color="error" sx={{ mt: 1, display: "block" }}>
                                Connect to internet to enable sync.
                            </Typography>
                        )}
                    </Box>
                )}

                {!isOnline && queue.length > 0 && (
                    <Alert severity="warning" sx={{ mb: 3, textAlign: "left" }}>
                        You are currently offline. Data is safe on your device but needs sync.
                    </Alert>
                )}

                <Typography variant="h6" align="left" gutterBottom sx={{ mt: 4 }}>
                    Recent Captures
                </Typography>
                <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>Material</TableCell>
                                <TableCell>Units</TableCell>
                                <TableCell>Location</TableCell>
                                <TableCell>Status</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {recentItems.map((item, index) => (
                                <TableRow key={index}>
                                    <TableCell>{item.materialCode}</TableCell>
                                    <TableCell>{item.totalUnits}</TableCell>
                                    <TableCell>{item.locationName} / {item.binNo}</TableCell>
                                    <TableCell>{item.assetCondition}</TableCell>
                                </TableRow>
                            ))}
                            {recentItems.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={4} align="center">No recent data</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                <Box sx={{ mt: 4, display: "flex", gap: 2, justifyContent: "center" }}>
                    <Button variant="outlined" onClick={() => navigate("/inventory/projects")}>
                        New Session
                    </Button>
                    <Button variant="contained" onClick={() => navigate("/")}>
                        View History
                    </Button>
                </Box>
            </Paper>
        </Container>
    );
};

export default CaptureSummary;
