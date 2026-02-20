import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useInventory } from "../../context/InventoryContext";
import {
    Box, Typography, Button, Container, Grid, Paper,
    Card, CardContent, Divider, IconButton, Chip, Stack,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Tabs, Tab, CircularProgress
} from "@mui/material";
import {
    Plus,
    History,
    RefreshCw,
    Database,
    Package,
    ArrowRight,
    Search,
    Filter,
    Table as TableIcon,
    LayoutGrid,
    CheckCircle2,
    Clock
} from "lucide-react";
import dayjs from "dayjs";
import { db } from "../../firebase";
import { collection, query, orderBy, getDocs, limit } from "firebase/firestore";

const AuditHistory = () => {
    const { queue, isOnline, triggerSync, syncStatus, currentUser } = useInventory();
    const navigate = useNavigate();
    const [viewMode, setViewMode] = useState("local"); // 'local' or 'synced'
    const [tabValue, setTabValue] = useState(0);
    const [syncedRecords, setSyncedRecords] = useState([]);
    const [isLoadingSynced, setIsLoadingSynced] = useState(false);

    const primaryColor = "#3b5e4c";

    useEffect(() => {
        if (viewMode === "synced" && isOnline) {
            fetchSyncedRecords();
        }
    }, [viewMode, isOnline]);

    const fetchSyncedRecords = async () => {
        setIsLoadingSynced(true);
        try {
            const auditsRef = collection(db, "audits");
            const q = query(auditsRef, orderBy("syncedAt", "desc"), limit(50));
            const querySnapshot = await getDocs(q);
            const records = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setSyncedRecords(records);
        } catch (error) {
            console.error("Error fetching synced records:", error);
        } finally {
            setIsLoadingSynced(false);
        }
    };

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
        setViewMode(newValue === 0 ? "local" : "synced");
    };

    return (
        <Box sx={{ pt: { xs: 8, md: 10 }, pb: 4, px: 2, maxWidth: 1000, mx: "auto" }}>
            {/* Top Section */}
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", mb: 4 }}>
                <Box>
                    <Typography variant="h4" fontWeight="bold" sx={{ color: "#1a1a1a", mb: 0.5 }}>
                        Audit History
                    </Typography>
                    <Typography variant="body1" color="textSecondary">
                        Manage your local and cloud inventory captures
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<Plus size={18} />}
                    onClick={() => navigate("/inventory/projects")}
                    sx={{
                        bgcolor: primaryColor,
                        borderRadius: "12px",
                        px: 3,
                        py: 1.2,
                        fontWeight: "bold",
                        textTransform: "none",
                        boxShadow: "0 4px 12px rgba(59, 94, 76, 0.2)",
                        "&:hover": { bgcolor: "#2d4a3b" }
                    }}
                >
                    Start New Audit
                </Button>
            </Box>

            {/* View Selector Tabs */}
            <Box sx={{ mb: 3, borderBottom: 1, borderColor: "divider" }}>
                <Tabs
                    value={tabValue}
                    onChange={handleTabChange}
                    sx={{
                        "& .MuiTabs-indicator": { bgcolor: primaryColor },
                        "& .MuiTab-root.Mui-selected": { color: primaryColor }
                    }}
                >
                    <Tab
                        icon={<History size={18} />}
                        iconPosition="start"
                        label={`Local Queue (${queue.length})`}
                        sx={{ textTransform: "none", fontWeight: "bold", minHeight: 60 }}
                    />
                    <Tab
                        icon={<Database size={18} />}
                        iconPosition="start"
                        label="Synced Records"
                        sx={{ textTransform: "none", fontWeight: "bold", minHeight: 60 }}
                    />
                </Tabs>
            </Box>

            {viewMode === "local" ? (
                <Box>
                    {/* Local Sync Header */}
                    {queue.length > 0 && (
                        <Paper
                            elevation={0}
                            sx={{
                                p: 2,
                                mb: 3,
                                borderRadius: 3,
                                bgcolor: "rgba(59, 94, 76, 0.04)",
                                border: "1px solid rgba(59, 94, 76, 0.1)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between"
                            }}
                        >
                            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                                <RefreshCw size={20} className={syncStatus === "syncing" ? "animate-spin" : ""} color={primaryColor} />
                                <Box>
                                    <Typography variant="subtitle2" fontWeight="bold">Sync Needed</Typography>
                                    <Typography variant="caption" color="textSecondary">{queue.length} items waiting for upload</Typography>
                                </Box>
                            </Box>
                            <Button
                                size="small"
                                variant="outlined"
                                onClick={triggerSync}
                                disabled={syncStatus === "syncing" || !isOnline}
                                sx={{
                                    textTransform: "none",
                                    borderColor: primaryColor,
                                    color: primaryColor,
                                    "&:hover": { borderColor: "#2d4a3b", bgcolor: "rgba(59, 94, 76, 0.05)" }
                                }}
                            >
                                {syncStatus === "syncing" ? "Syncing..." : "Sync All Data"}
                            </Button>
                        </Paper>
                    )}

                    {/* Cards Grid */}
                    {queue.length === 0 ? (
                        <Box sx={{ textAlign: "center", py: 10 }}>
                            <Box sx={{ bgcolor: "#f9fafb", width: 80, height: 80, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", mx: "auto", mb: 2 }}>
                                <Package size={40} color="#9ca3af" />
                            </Box>
                            <Typography variant="h6" fontWeight="bold">No Audits Found</Typography>
                            <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>Start a new audit to see your history here.</Typography>
                        </Box>
                    ) : (
                        <Grid container spacing={2}>
                            {queue.map((item) => (
                                <Grid item xs={12} key={item.id}>
                                    <Card
                                        elevation={0}
                                        sx={{
                                            borderRadius: 4,
                                            border: "1px solid #e5e7eb",
                                            transition: "all 0.2s",
                                            "&:hover": { boxShadow: "0 8px 16px rgba(0,0,0,0.05)", borderColor: primaryColor }
                                        }}
                                    >
                                        <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
                                            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1.5 }}>
                                                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                                    <Box sx={{ bgcolor: "rgba(59, 94, 76, 0.1)", p: 1, borderRadius: "10px" }}>
                                                        <Package size={20} color={primaryColor} />
                                                    </Box>
                                                    <Box>
                                                        <Typography variant="body1" fontWeight="bold" sx={{ lineHeight: 1.2 }}>
                                                            {item.materialCode || "Unknown Material"}
                                                        </Typography>
                                                        <Typography variant="caption" color="textSecondary">
                                                            {item.projectName} • {item.locationName}
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                                <Chip
                                                    label={item.boxType || "Standard"}
                                                    size="small"
                                                    sx={{ bgcolor: "#f3f4f6", fontWeight: "bold", color: "#4b5563" }}
                                                />
                                            </Box>

                                            <Divider sx={{ my: 1.5, opacity: 0.5 }} />

                                            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                <Stack direction="row" spacing={3}>
                                                    <Box>
                                                        <Typography variant="caption" color="textSecondary" display="block">Batch/Pallet</Typography>
                                                        <Typography variant="body2" fontWeight="600">{item.palletNo || "N/A"}</Typography>
                                                    </Box>
                                                    <Box>
                                                        <Typography variant="caption" color="textSecondary" display="block">Quantity</Typography>
                                                        <Typography variant="body2" fontWeight="600">{item.totalUnits || item.looseQty || 0} Units</Typography>
                                                    </Box>
                                                    <Box>
                                                        <Typography variant="caption" color="textSecondary" display="block">Condition</Typography>
                                                        <Typography variant="body2" fontWeight="600">{item.assetCondition || "Standard"}</Typography>
                                                    </Box>
                                                </Stack>
                                                <Box sx={{ textAlign: "right" }}>
                                                    <Typography variant="caption" color="textSecondary" sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                                                        <Clock size={12} /> {dayjs(item.timestamp).format("DD MMM, HH:mm")}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>
                    )}
                </Box>
            ) : (
                <Box>
                    {/* Synced Table View Placeholder */}
                    <Paper
                        elevation={0}
                        sx={{
                            borderRadius: 4,
                            border: "1px solid #e5e7eb",
                            overflow: "hidden"
                        }}
                    >
                        <TableContainer>
                            <Table>
                                <TableHead sx={{ bgcolor: "#f9fafb" }}>
                                    <TableRow>
                                        <TableCell sx={{ fontWeight: "bold" }}>Material</TableCell>
                                        <TableCell sx={{ fontWeight: "bold" }}>Project</TableCell>
                                        <TableCell sx={{ fontWeight: "bold" }}>Location</TableCell>
                                        <TableCell sx={{ fontWeight: "bold" }}>Type</TableCell>
                                        <TableCell sx={{ fontWeight: "bold" }}>Create Date</TableCell>
                                        <TableCell sx={{ fontWeight: "bold" }} align="center">Status</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {isLoadingSynced ? (
                                        <TableRow>
                                            <TableCell colSpan={6} align="center" sx={{ py: 10 }}>
                                                <CircularProgress size={24} sx={{ color: primaryColor, mb: 1 }} />
                                                <Typography variant="body2" color="textSecondary">Fetching cloud records...</Typography>
                                            </TableCell>
                                        </TableRow>
                                    ) : syncedRecords.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={6} align="center" sx={{ py: 10 }}>
                                                <Typography variant="body2" color="textSecondary">No synced records found.</Typography>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        syncedRecords.map((record) => (
                                            <TableRow key={record.id} hover>
                                                <TableCell sx={{ fontWeight: "600" }}>{record.materialCode}</TableCell>
                                                <TableCell>{record.projectName}</TableCell>
                                                <TableCell>{record.locationName}</TableCell>
                                                <TableCell>{record.boxType}</TableCell>
                                                <TableCell>
                                                    {record.syncedAt ? dayjs(record.syncedAt.toDate()).format("DD/MM/YY HH:mm") : "N/A"}
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Chip
                                                        icon={<CheckCircle2 size={14} color="#059669" />}
                                                        label="Synced"
                                                        size="small"
                                                        sx={{ bgcolor: "#ecfdf5", color: "#065f46", fontWeight: "bold", "& .MuiChip-icon": { ml: 0.5 } }}
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Box>
            )}
        </Box>
    );
};

export default AuditHistory;
