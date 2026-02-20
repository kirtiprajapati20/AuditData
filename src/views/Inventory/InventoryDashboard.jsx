import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useInventory } from "../../context/InventoryContext";
import {
    Box, Typography, Button, Container, Grid, Paper,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Tabs, Tab, Card, CardContent, CircularProgress
} from "@mui/material";
import BarChartIcon from "@mui/icons-material/BarChart";
import SyncIcon from "@mui/icons-material/Sync";

const InventoryDashboard = () => {
    const { queue, triggerSync, syncStatus, isOnline } = useInventory();
    const navigate = useNavigate();
    const [tabValue, setTabValue] = useState(0);

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    const getSummary = () => {
        const totalItems = queue.length;
        const totalUnits = queue.reduce((sum, item) => sum + (Number(item.totalUnits) || 0), 0);
        const standardBoxes = queue.filter(item => item.boxType === "Standard").length;
        const looseBoxes = queue.filter(item => item.boxType === "Loose").length;

        return [
            { label: "Total Transactions", value: totalItems },
            { label: "Total Units counted", value: totalUnits },
            { label: "Standard Boxes", value: standardBoxes },
            { label: "Loose Boxes", value: looseBoxes },
        ];
    };

    const renderTable = (data, columns) => (
        <TableContainer component={Paper} variant="outlined">
            <Table size="small">
                <TableHead>
                    <TableRow>
                        {columns.map(col => <TableCell key={col}>{col}</TableCell>)}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {data.map((row, idx) => (
                        <TableRow key={idx}>
                            {columns.map(col => <TableCell key={col}>{row[col.toLowerCase().replace(/ /g, "")] || "-"}</TableCell>)}
                        </TableRow>
                    ))}
                    {data.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={columns.length} align="center">No data available for this report</TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </TableContainer>
    );

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4, flexWrap: "wrap", gap: 2 }}>
                <Typography variant="h4">MIS Dashboard</Typography>
            </Box>

            <Grid container spacing={3} sx={{ mb: 4 }}>
                {getSummary().map((stat, idx) => (
                    <Grid item xs={12} sm={6} md={3} key={idx}>
                        <Card>
                            <CardContent>
                                <Typography color="textSecondary" variant="subtitle2" gutterBottom>
                                    {stat.label}
                                </Typography>
                                <Typography variant="h5">
                                    {stat.value}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            <Paper sx={{ width: "100%" }}>
                <Tabs value={tabValue} onChange={handleTabChange} variant="scrollable" scrollButtons="auto">
                    <Tab label="All Data" />
                    <Tab label="By Date" />
                    <Tab label="By Location" />
                    <Tab label="By Condition" />
                    <Tab label="Standard vs Loose" />
                </Tabs>

                <Box sx={{ p: 3 }}>
                    {tabValue === 0 && renderTable(queue, ["Material Code", "Total Units", "Location Name", "Box Type", "Asset Condition"])}
                    {tabValue === 1 && (
                        <Typography variant="body1">Grouped by Date (Feature coming soon - filter by timestamp)</Typography>
                    )}
                    {tabValue === 2 && (
                        <Typography variant="body1">Grouped by Location/BIN (Feature coming soon)</Typography>
                    )}
                    {tabValue === 3 && (
                        <Typography variant="body1">Grouped by Stock Condition (Feature coming soon)</Typography>
                    )}
                    {tabValue === 4 && (
                        <Typography variant="body1">Standard vs Loose Comparison (Feature coming soon)</Typography>
                    )}
                </Box>
            </Paper>
        </Container>
    );
};

export default InventoryDashboard;
