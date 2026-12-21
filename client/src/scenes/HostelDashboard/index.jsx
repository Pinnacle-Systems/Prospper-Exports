import { useMemo, useState } from "react";
import {
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import HighchartsMore from "highcharts/highcharts-more";
import SolidGauge from "highcharts/modules/solid-gauge";
import Highcharts3D from "highcharts/highcharts-3d";

HighchartsMore(Highcharts);
SolidGauge(Highcharts);
Highcharts3D(Highcharts);

const PIE_COLORS = [
  "#6366F1",
  "#14B8A6",
  "#F59E0B",
  "#EC4899",
  "#0EA5E9",
  "#8B5CF6",
  "#EF4444",
  "#10B981",
];
import {
  FaBed,
  FaBuilding,
  FaDoorOpen,
  FaMars,
  FaRedo,
  FaUsers,
  FaVenus,
} from "react-icons/fa";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { useGetHostelDashboardQuery } from "../../redux/service/misDashboardService";
import HostelDetailsModal from "../../components/Headcount/HostelDetailsModal";
import { addInsightsRow } from "../../utils/hleper";

const headerSelectSx = {
  "& .MuiInputBase-root": {
    height: 36,
    fontSize: "0.8rem",
    borderRadius: "8px",
    backgroundColor: "#F8FAFC",
    color: "#0F172A",
  },
  "& .MuiInputLabel-root": {
    fontSize: "0.78rem",
    color: "#475569",
  },
  "& .MuiOutlinedInput-notchedOutline": {
    borderColor: "#E2E8F0",
  },
};

const bentoCardSx = {
  borderRadius: "14px",
  border: "1px solid #E2E8F0",
  boxShadow: "0 4px 12px rgba(15, 23, 42, 0.04)",
  backgroundColor: "#FFFFFF",
  transition: "transform 0.15s ease, box-shadow 0.15s ease",
  "&:hover": {
    boxShadow: "0 6px 18px rgba(15, 23, 42, 0.08)",
  },
};

const HostelDashboard = () => {
  const [selectedHostel, setSelectedHostel] = useState("ALL");
  const [selectedBlock, setSelectedBlock] = useState("ALL");
  const [selectedRoom, setSelectedRoom] = useState("ALL");
  const [residentStatusFilter, setResidentStatusFilter] = useState("ALL");
  const [activeSection, setActiveSection] = useState("ALL");
  const [modalConfig, setModalConfig] = useState({
    open: false,
    title: "",
    mode: "employees",
    initialFilters: {},
  });

  const openModal = ({ title, mode, initialFilters = {} }) => {
    setModalConfig({ open: true, title, mode, initialFilters });
  };

  const {
    data: hostelResp,
    isLoading,
    isError,
  } = useGetHostelDashboardQuery({
    params: {},
  });

  const allEmployees = hostelResp?.data?.employees || [];
  const allRooms = hostelResp?.data?.rooms || [];

  const hostelOptions = useMemo(
    () =>
      [...new Set(allRooms.map((r) => r.HOSTELNAME).filter(Boolean))].sort(),
    [allRooms],
  );

  const blockOptions = useMemo(() => {
    const base =
      selectedHostel === "ALL"
        ? allRooms
        : allRooms.filter((r) => r.HOSTELNAME === selectedHostel);
    return [...new Set(base.map((r) => r.BLOCKFLOOR).filter(Boolean))].sort();
  }, [allRooms, selectedHostel]);

  const roomOptions = useMemo(() => {
    let base =
      selectedHostel === "ALL"
        ? allRooms
        : allRooms.filter((r) => r.HOSTELNAME === selectedHostel);
    if (selectedBlock !== "ALL") {
      base = base.filter((r) => r.BLOCKFLOOR === selectedBlock);
    }
    return [...new Set(base.map((r) => r.ROOMNO).filter(Boolean))].sort();
  }, [allRooms, selectedHostel, selectedBlock]);

  const filteredEmployees = useMemo(() => {
    return allEmployees.filter((row) => {
      if (selectedHostel !== "ALL" && row.HOSTELNAME !== selectedHostel) {
        return false;
      }
      if (selectedBlock !== "ALL" && row.BLOCKFLOOR !== selectedBlock) {
        return false;
      }
      if (selectedRoom !== "ALL" && row.ROOMNO !== selectedRoom) {
        return false;
      }
      return true;
    });
  }, [allEmployees, selectedHostel, selectedBlock, selectedRoom]);

  const filteredRooms = useMemo(() => {
    return allRooms.filter((row) => {
      if (selectedHostel !== "ALL" && row.HOSTELNAME !== selectedHostel) {
        return false;
      }
      if (selectedBlock !== "ALL" && row.BLOCKFLOOR !== selectedBlock) {
        return false;
      }
      if (selectedRoom !== "ALL" && row.ROOMNO !== selectedRoom) {
        return false;
      }
      return true;
    });
  }, [allRooms, selectedHostel, selectedBlock, selectedRoom]);

  // Employee KPIs
  const totalEmployees = filteredEmployees.length;
  const empAllocatedCount = filteredEmployees.filter(
    (r) =>
      r.ROOMNO !== null &&
      r.ROOMNO !== undefined &&
      String(r.ROOMNO).trim() !== "",
  ).length;
  const empUnallocatedCount = totalEmployees - empAllocatedCount;
  const maleCount = filteredEmployees.filter(
    (r) =>
      String(r.GENDER || "")
        .trim()
        .toUpperCase() === "MALE",
  ).length;
  const femaleCount = filteredEmployees.filter(
    (r) =>
      String(r.GENDER || "")
        .trim()
        .toUpperCase() === "FEMALE",
  ).length;

  // Room & Capacity KPIs
  const totalRooms = filteredRooms.length;
  const allocatedRoomsCount = filteredRooms.filter(
    (r) => (Number(r.ALLOCATED) || 0) > 0,
  ).length;
  const availableRoomsCount = filteredRooms.filter(
    (r) => (Number(r.AVAILABLE) || 0) > 0,
  ).length;
  const totalCapacity = filteredRooms.reduce(
    (sum, r) => sum + (Number(r.CAPACITY) || 0),
    0,
  );
  const totalRoomAllocated = filteredRooms.reduce(
    (sum, r) => sum + (Number(r.ALLOCATED) || 0),
    0,
  );
  const totalRoomAvailable = totalCapacity - totalRoomAllocated;
  const overallOccupancyRate = totalCapacity
    ? Number(((totalRoomAllocated / totalCapacity) * 100).toFixed(1))
    : 0;

  // Aggregations
  const hostelWise = useMemo(() => {
    const map = {};
    filteredRooms.forEach((r) => {
      const key = r.HOSTELNAME || "Unknown";
      if (!map[key]) {
        map[key] = {
          name: key,
          capacity: 0,
          allocated: 0,
          available: 0,
          rooms: 0,
        };
      }
      map[key].rooms += 1;
      map[key].capacity += Number(r.CAPACITY) || 0;
      map[key].allocated += Number(r.ALLOCATED) || 0;
      map[key].available += Number(r.AVAILABLE) || 0;
    });
    return Object.values(map).sort((a, b) => a.name.localeCompare(b.name));
  }, [filteredRooms]);

  const floorWise = useMemo(() => {
    const map = {};
    filteredRooms.forEach((r) => {
      const key = `${r.HOSTELNAME || ""} - ${r.BLOCKFLOOR || ""}`;
      if (!map[key]) {
        map[key] = { name: key, capacity: 0, allocated: 0, available: 0 };
      }
      map[key].capacity += Number(r.CAPACITY) || 0;
      map[key].allocated += Number(r.ALLOCATED) || 0;
      map[key].available += Number(r.AVAILABLE) || 0;
    });
    return Object.values(map).sort((a, b) => a.name.localeCompare(b.name));
  }, [filteredRooms]);

  const departmentWise = useMemo(() => {
    const map = {};
    filteredEmployees.forEach((emp) => {
      const dept = (emp.DEPARTMENT || "NA").trim();
      if (!map[dept]) map[dept] = { name: dept, count: 0 };
      map[dept].count += 1;
    });
    return Object.values(map).sort((a, b) => b.count - a.count);
  }, [filteredEmployees]);

  const stateWise = useMemo(() => {
    const map = {};
    filteredEmployees.forEach((emp) => {
      const st = (emp.STATE || "NA").trim();
      if (!map[st]) map[st] = { name: st, count: 0 };
      map[st].count += 1;
    });
    return Object.values(map).sort((a, b) => b.count - a.count);
  }, [filteredEmployees]);

  const residentList = useMemo(() => {
    return filteredEmployees
      .filter((r) => {
        const isAllocated =
          r.ROOMNO !== null &&
          r.ROOMNO !== undefined &&
          String(r.ROOMNO).trim() !== "";
        if (residentStatusFilter === "ALLOCATED") return isAllocated;
        if (residentStatusFilter === "UNALLOCATED") return !isAllocated;
        return true;
      })
      .sort((a, b) =>
        String(a.IDCARD || "").localeCompare(String(b.IDCARD || ""), undefined, {
          numeric: true,
        }),
      );
  }, [filteredEmployees, residentStatusFilter]);

  const baseChartConfig = {
    chart: {
      type: "column",
      height: 235,
      backgroundColor: "transparent",
      style: { fontFamily: "inherit" },
    },
    title: { text: "" },
    credits: { enabled: false },
    yAxis: {
      min: 0,
      gridLineColor: "#F1F5F9",
      title: { text: "" },
      labels: { style: { color: "#64748B", fontSize: "11px" } },
    },
    plotOptions: {
      column: { borderRadius: 5, borderWidth: 0, cursor: "pointer" },
      bar: { borderRadius: 5, borderWidth: 0, cursor: "pointer" },
    },
  };

  const getHostelGaugeOptions = (item) => {
    const rate = item.capacity
      ? Number(((item.allocated / item.capacity) * 100).toFixed(1))
      : 0;
    return {
      chart: {
        type: "solidgauge",
        height: 210,
        backgroundColor: "transparent",
        style: { fontFamily: "inherit" },
      },
      title: { text: "" },
      credits: { enabled: false },
      pane: {
        center: ["50%", "78%"],
        size: "125%",
        startAngle: -90,
        endAngle: 90,
        background: {
          backgroundColor: "#E2E8F0",
          innerRadius: "68%",
          outerRadius: "100%",
          shape: "arc",
          borderWidth: 0,
        },
      },
      tooltip: {
        enabled: true,
        backgroundColor: "#0F172A",
        borderWidth: 0,
        style: { color: "#F8FAFC", fontSize: "11px" },
        formatter: function () {
          return `<b>${item.name}</b><br/>
            Occupancy: <b>${rate}%</b><br/>
            Allocated: <b>${item.allocated}</b> / ${item.capacity} beds`;
        },
      },
      yAxis: {
        min: 0,
        max: 100,
        stops: [
          [0.3, "#14B8A6"],
          [0.7, "#F59E0B"],
          [0.9, "#EF4444"],
        ],
        lineWidth: 0,
        tickWidth: 0,
        minorTickInterval: null,
        tickAmount: 2,
        labels: {
          y: 14,
          style: { fontSize: "10px", color: "#64748B" },
        },
      },
      plotOptions: {
        solidgauge: {
          rounded: true,
          cursor: "pointer",
          dataLabels: {
            y: -24,
            borderWidth: 0,
            useHTML: true,
            format:
              '<div style="text-align:center">' +
              '<span style="font-size:20px;font-weight:800;color:#0F172A">{y}%</span><br/>' +
              '<span style="font-size:10px;color:#64748B">Occupied</span>' +
              "</div>",
          },
          point: {
            events: {
              click: function () {
                openModal({
                  title: `Hostel Rooms - ${item.name}`,
                  mode: "rooms",
                  initialFilters: { HOSTELNAME: item.name },
                });
              },
            },
          },
        },
      },
      series: [
        {
          name: "Occupancy",
          data: [rate],
          innerRadius: "68%",
          radius: "100%",
        },
      ],
    };
  };

  const floorChartOptions = {
    ...baseChartConfig,
    plotOptions: {
      ...baseChartConfig.plotOptions,
      series: {
        cursor: "pointer",
        point: {
          events: {
            click: function () {
              const parts = String(this.category || "").split(" - ");
              const hostel = parts[0] || "";
              const block = parts.slice(1).join(" - ") || "";
              const seriesName = this.series.name;
              openModal({
                title: `Floor Rooms - ${this.category} (${seriesName})`,
                mode: "rooms",
                initialFilters: {
                  HOSTELNAME: hostel,
                  BLOCKFLOOR: block,
                  roomStatus:
                    seriesName === "Allocated" ? "ALLOCATED" : "AVAILABLE",
                },
              });
            },
          },
        },
      },
    },
    xAxis: {
      categories: floorWise.map((f) => f.name),
      lineColor: "#E2E8F0",
      labels: { style: { color: "#475569", fontSize: "10px" } },
    },
    tooltip: {
      shared: true,
      backgroundColor: "#0F172A",
      borderWidth: 0,
      style: { color: "#F8FAFC", fontSize: "11px" },
      formatter: function () {
        const idx = this.points?.[0]?.point?.index ?? 0;
        const item = floorWise[idx];
        const rate = item?.capacity
          ? ((item.allocated / item.capacity) * 100).toFixed(1)
          : "0.0";
        return `<b>${this.x}</b><br/>
          Capacity: <b>${item?.capacity || 0}</b><br/>
          Allocated: <b>${item?.allocated || 0}</b> | Available: <b>${item?.available || 0}</b><br/>
          Occupancy: <b>${rate}%</b>`;
      },
    },
    series: [
      {
        name: "Allocated",
        data: floorWise.map((f) => f.allocated),
        color: "#F59E0B",
      },
      {
        name: "Available",
        data: floorWise.map((f) => f.available),
        color: "#0EA5E9",
      },
    ],
  };

  const deptChartOptions = {
    chart: {
      type: "pie",
      height: 245,
      backgroundColor: "transparent",
      options3d: {
        enabled: true,
        alpha: 40,
      },
      style: { fontFamily: "inherit" },
    },
    title: { text: "" },
    credits: { enabled: false },
    legend: {
      enabled: true,
      itemStyle: { fontSize: "10px", color: "#475569" },
    },
    tooltip: {
      backgroundColor: "#0F172A",
      borderWidth: 0,
      style: { color: "#F8FAFC", fontSize: "11px" },
      headerFormat: "<b>{point.key}</b><br/>",
      pointFormat:
        '<span style="color:{point.color}">\u25CF</span> Residents: <b>{point.y}</b> ({point.percentage:.1f}%)',
    },
    plotOptions: {
      pie: {
        innerSize: 65,
        depth: 40,
        cursor: "pointer",
        showInLegend: true,
        dataLabels: {
          enabled: true,
          format: "<b>{point.y}</b> ({point.percentage:.1f}%)",
          style: { fontSize: "10px", color: "#0F172A", fontWeight: "normal" },
        },
        point: {
          events: {
            click: function () {
              openModal({
                title: `Hostel Residents - ${this.name}`,
                mode: "employees",
                initialFilters: { DEPARTMENT: this.name },
              });
            },
          },
        },
      },
    },
    series: [
      {
        name: "Employees",
        data: departmentWise.map((d, idx) => ({
          name: d.name,
          y: d.count,
          color: PIE_COLORS[idx % PIE_COLORS.length],
        })),
      },
    ],
  };

  const stateChartOptions = {
    ...baseChartConfig,
    legend: { enabled: false },
    plotOptions: {
      ...baseChartConfig.plotOptions,
      series: {
        cursor: "pointer",
        point: {
          events: {
            click: function () {
              openModal({
                title: `Hostel Residents - ${this.category}`,
                mode: "employees",
                initialFilters: { STATE: this.category },
              });
            },
          },
        },
      },
    },
    xAxis: {
      categories: stateWise.map((s) => s.name),
      lineColor: "#E2E8F0",
      labels: { rotation: -25, style: { color: "#475569", fontSize: "10px" } },
    },
    series: [
      {
        name: "Employees",
        data: stateWise.map((s) => s.count),
        color: "#14B8A6",
      },
    ],
  };

  const handleHostelChange = (val) => {
    setSelectedHostel(val);
    setSelectedBlock("ALL");
    setSelectedRoom("ALL");
  };

  const handleBlockChange = (val) => {
    setSelectedBlock(val);
    setSelectedRoom("ALL");
  };

  const handleResetFilters = () => {
    setSelectedHostel("ALL");
    setSelectedBlock("ALL");
    setSelectedRoom("ALL");
    setResidentStatusFilter("ALL");
  };

  const hasActiveFilter =
    selectedHostel !== "ALL" ||
    selectedBlock !== "ALL" ||
    selectedRoom !== "ALL";

  const downloadResidentExcel = async () => {
    if (residentList.length === 0) {
      alert("No data to export!");
      return;
    }
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Hostel Residents");
    worksheet.addRow(["Hostel Resident Report"]);
    worksheet.mergeCells(1, 1, 1, 8);
    const titleCell = worksheet.getCell("A1");
    titleCell.font = { bold: true, size: 14 };
    titleCell.alignment = { horizontal: "center", vertical: "middle" };
    worksheet.getRow(1).height = 28;

    const insightText = [
      `Hostel : ${selectedHostel}`,
      `Block / Floor : ${selectedBlock}`,
      `Room No : ${selectedRoom}`,
      `Status : ${residentStatusFilter}`,
    ].join("    |    ");

    addInsightsRow({
      worksheet,
      startRow: 2,
      totalColumns: 8,
      customInsightText: insightText,
    });

    worksheet.addRow([
      "ID Card",
      "Name",
      "Gender",
      "Department",
      "State",
      "Hostel",
      "Block / Floor",
      "Room No",
    ]);
    const headerRow = worksheet.getRow(3);
    headerRow.height = 22;
    headerRow.eachCell((cell) => {
      cell.font = { bold: true };
      cell.alignment = { horizontal: "center", vertical: "middle" };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFD9D9D9" },
      };
    });

    worksheet.columns = [
      { width: 14 },
      { width: 28 },
      { width: 12 },
      { width: 26 },
      { width: 18 },
      { width: 22 },
      { width: 18 },
      { width: 14 },
    ];

    residentList.forEach((row) => {
      worksheet.addRow([
        row.IDCARD,
        row.FNAME,
        row.GENDER,
        row.DEPARTMENT,
        row.STATE,
        row.HOSTELNAME || "-",
        row.BLOCKFLOOR || "-",
        row.ROOMNO || "Unallocated",
      ]);
    });

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(new Blob([buffer]), "Hostel Resident Report.xlsx");
  };

  if (isLoading) return <CircularProgress size={28} sx={{ m: 2 }} />;
  if (isError) return <div>Error loading hostel data</div>;

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100%",
        backgroundColor: "#F1F5F9",
        px: 2,
        py: 1.5,
      }}
    >
      {/* Light Header + Filters */}
      <Card
        sx={{
          ...bentoCardSx,
          px: 2.5,
          py: 1.5,
          mb: 1.5,
        }}
      >
        <Grid container spacing={1.5} alignItems="center">
          <Grid item xs={12} md={4}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: "12px",
                  background:
                    "linear-gradient(135deg, #14B8A6 0%, #0EA5E9 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <FaBuilding size={18} color="#FFFFFF" />
              </Box>
              <Box>
                <Typography
                  sx={{
                    fontWeight: 700,
                    fontSize: "1.05rem",
                    color: "#0F172A",
                    lineHeight: 1.2,
                  }}
                >
                  Hostel Dashboard
                </Typography>
                <Typography
                  sx={{ color: "#64748B", fontSize: "0.72rem", mt: 0.2 }}
                >
                  {totalEmployees} Residents • {totalRooms} Rooms •{" "}
                  {overallOccupancyRate}% Occupied
                </Typography>
              </Box>
            </Box>
          </Grid>

          <Grid item xs={12} sm={4} md={2.5}>
            <FormControl fullWidth size="small" sx={headerSelectSx}>
              <InputLabel>Hostel</InputLabel>
              <Select
                label="Hostel"
                value={selectedHostel}
                onChange={(e) => handleHostelChange(e.target.value)}
              >
                <MenuItem value="ALL">All Hostels</MenuItem>
                {hostelOptions.map((h) => (
                  <MenuItem key={h} value={h}>
                    {h}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={4} md={2.5}>
            <FormControl fullWidth size="small" sx={headerSelectSx}>
              <InputLabel>Block / Floor</InputLabel>
              <Select
                label="Block / Floor"
                value={selectedBlock}
                onChange={(e) => handleBlockChange(e.target.value)}
              >
                <MenuItem value="ALL">All Blocks</MenuItem>
                {blockOptions.map((b) => (
                  <MenuItem key={b} value={b}>
                    {b}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={4} md={hasActiveFilter ? 2 : 3}>
            <FormControl fullWidth size="small" sx={headerSelectSx}>
              <InputLabel>Room No</InputLabel>
              <Select
                label="Room No"
                value={selectedRoom}
                onChange={(e) => setSelectedRoom(e.target.value)}
              >
                <MenuItem value="ALL">All Rooms</MenuItem>
                {roomOptions.map((r) => (
                  <MenuItem key={r} value={r}>
                    {r}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {hasActiveFilter && (
            <Grid item xs={12} md={1}>
              <Button
                fullWidth
                size="small"
                variant="outlined"
                onClick={handleResetFilters}
                startIcon={<FaRedo size={11} />}
                sx={{
                  height: 36,
                  fontSize: "0.72rem",
                  textTransform: "none",
                  borderRadius: "8px",
                  borderColor: "#E2E8F0",
                  color: "#475569",
                  "&:hover": {
                    borderColor: "#CBD5E1",
                    backgroundColor: "#F1F5F9",
                  },
                }}
              >
                Reset
              </Button>
            </Grid>
          )}
        </Grid>
      </Card>

      {/* Bento KPI Grid: Left 6 Metric Tiles + Right Occupancy Gauge */}
      <Grid container spacing={1.5} sx={{ mb: 1.5 }}>
        <Grid item xs={12} lg={9}>
          <Grid container spacing={1.25}>
            {/* Total Employees */}
            <Grid item xs={12} sm={6} md={4}>
              <Card
                onClick={() =>
                  openModal({
                    title: "Total Hostel Employees",
                    mode: "employees",
                  })
                }
                sx={{
                  ...bentoCardSx,
                  borderTop: "3px solid #6366F1",
                  p: 1.5,
                  height: "100%",
                  cursor: "pointer",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Box>
                    <Typography
                      sx={{
                        fontSize: "0.7rem",
                        fontWeight: 600,
                        color: "#64748B",
                        textTransform: "uppercase",
                      }}
                    >
                      Total Employees
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "1.6rem",
                        fontWeight: 800,
                        color: "#0F172A",
                        mt: 0.25,
                      }}
                    >
                      {totalEmployees.toLocaleString("en-IN")}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      width: 38,
                      height: 38,
                      borderRadius: "10px",
                      backgroundColor: "#EEF2FF",
                      color: "#6366F1",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <FaUsers size={18} />
                  </Box>
                </Box>
              </Card>
            </Grid>

            {/* Allocated / Unallocated */}
            <Grid item xs={12} sm={6} md={4}>
              <Card
                sx={{
                  ...bentoCardSx,
                  borderTop: "3px solid #14B8A6",
                  p: 1.5,
                  height: "100%",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Box sx={{ display: "flex", gap: 2.5 }}>
                    <Box
                      onClick={() =>
                        openModal({
                          title: "Allocated Hostel Employees",
                          mode: "employees",
                          initialFilters: { empStatus: "ALLOCATED" },
                        })
                      }
                      sx={{ cursor: "pointer" }}
                    >
                      <Typography
                        sx={{
                          fontSize: "0.7rem",
                          fontWeight: 600,
                          color: "#64748B",
                          textTransform: "uppercase",
                        }}
                      >
                        Allocated
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: "1.6rem",
                          fontWeight: 800,
                          color: "#0D9488",
                          mt: 0.25,
                        }}
                      >
                        {empAllocatedCount}
                      </Typography>
                    </Box>
                    <Box
                      onClick={() =>
                        openModal({
                          title: "Unallocated Hostel Employees",
                          mode: "employees",
                          initialFilters: { empStatus: "UNALLOCATED" },
                        })
                      }
                      sx={{ cursor: "pointer" }}
                    >
                      <Typography
                        sx={{
                          fontSize: "0.7rem",
                          fontWeight: 600,
                          color: "#64748B",
                          textTransform: "uppercase",
                        }}
                      >
                        Unallocated
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: "1.6rem",
                          fontWeight: 800,
                          color: "#F59E0B",
                          mt: 0.25,
                        }}
                      >
                        {empUnallocatedCount}
                      </Typography>
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      width: 38,
                      height: 38,
                      borderRadius: "10px",
                      backgroundColor: "#CCFBF1",
                      color: "#0D9488",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <FaBed size={18} />
                  </Box>
                </Box>
              </Card>
            </Grid>

            {/* Male / Female */}
            <Grid item xs={12} sm={6} md={4}>
              <Card
                sx={{
                  ...bentoCardSx,
                  borderTop: "3px solid #EC4899",
                  p: 1.5,
                  height: "100%",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Box sx={{ display: "flex", gap: 2.5 }}>
                    <Box
                      onClick={() =>
                        openModal({
                          title: "Male Hostel Employees",
                          mode: "employees",
                          initialFilters: { gender: "Male" },
                        })
                      }
                      sx={{ cursor: "pointer" }}
                    >
                      <Typography
                        sx={{
                          fontSize: "0.7rem",
                          fontWeight: 600,
                          color: "#64748B",
                          textTransform: "uppercase",
                        }}
                      >
                        Male
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: "1.6rem",
                          fontWeight: 800,
                          color: "#2563EB",
                          mt: 0.25,
                        }}
                      >
                        {maleCount}
                      </Typography>
                    </Box>
                    <Box
                      onClick={() =>
                        openModal({
                          title: "Female Hostel Employees",
                          mode: "employees",
                          initialFilters: { gender: "Female" },
                        })
                      }
                      sx={{ cursor: "pointer" }}
                    >
                      <Typography
                        sx={{
                          fontSize: "0.7rem",
                          fontWeight: 600,
                          color: "#64748B",
                          textTransform: "uppercase",
                        }}
                      >
                        Female
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: "1.6rem",
                          fontWeight: 800,
                          color: "#DB2777",
                          mt: 0.25,
                        }}
                      >
                        {femaleCount}
                      </Typography>
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      width: 38,
                      height: 38,
                      borderRadius: "10px",
                      backgroundColor: "#FCE7F3",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 0.25,
                    }}
                  >
                    <FaMars size={14} color="#2563EB" />
                    <FaVenus size={14} color="#DB2777" />
                  </Box>
                </Box>
              </Card>
            </Grid>

            {/* Rooms: Total / Allocated / Available */}
            <Grid item xs={12} sm={4}>
              <Card
                onClick={() =>
                  openModal({ title: "Room Wise Occupancy", mode: "rooms" })
                }
                sx={{
                  ...bentoCardSx,
                  borderTop: "3px solid #0EA5E9",
                  p: 1.5,
                  cursor: "pointer",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Box>
                    <Typography
                      sx={{
                        fontSize: "0.68rem",
                        fontWeight: 600,
                        color: "#64748B",
                        textTransform: "uppercase",
                      }}
                    >
                      Total Rooms
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "1.35rem",
                        fontWeight: 800,
                        color: "#0F172A",
                      }}
                    >
                      {totalRooms}
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: "right" }}>
                    <Typography
                      sx={{
                        fontSize: "0.68rem",
                        color: "#0D9488",
                        fontWeight: 600,
                      }}
                    >
                      Allocated: {allocatedRoomsCount}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "0.68rem",
                        color: "#0284C7",
                        fontWeight: 600,
                      }}
                    >
                      Available: {availableRoomsCount}
                    </Typography>
                  </Box>
                </Box>
              </Card>
            </Grid>

            {/* Total Capacity (Beds) */}
            <Grid item xs={12} sm={4}>
              <Card
                onClick={() =>
                  openModal({ title: "Room Capacity Details", mode: "rooms" })
                }
                sx={{
                  ...bentoCardSx,
                  borderTop: "3px solid #8B5CF6",
                  p: 1.5,
                  cursor: "pointer",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Box>
                    <Typography
                      sx={{
                        fontSize: "0.68rem",
                        fontWeight: 600,
                        color: "#64748B",
                        textTransform: "uppercase",
                      }}
                    >
                      Total Capacity (Beds)
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "1.35rem",
                        fontWeight: 800,
                        color: "#6D28D9",
                      }}
                    >
                      {totalCapacity}
                    </Typography>
                  </Box>
                  <FaDoorOpen size={20} color="#8B5CF6" />
                </Box>
              </Card>
            </Grid>

            {/* Occupied vs Vacant Beds */}
            <Grid item xs={12} sm={4}>
              <Card
                onClick={() =>
                  openModal({
                    title: "Occupied & Vacant Room Details",
                    mode: "rooms",
                  })
                }
                sx={{
                  ...bentoCardSx,
                  borderTop: "3px solid #F59E0B",
                  p: 1.5,
                  cursor: "pointer",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Box>
                    <Typography
                      sx={{
                        fontSize: "0.68rem",
                        fontWeight: 600,
                        color: "#64748B",
                        textTransform: "uppercase",
                      }}
                    >
                      Occupied Beds
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "1.35rem",
                        fontWeight: 800,
                        color: "#0D9488",
                      }}
                    >
                      {totalRoomAllocated}
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: "right" }}>
                    <Typography
                      sx={{
                        fontSize: "0.68rem",
                        fontWeight: 600,
                        color: "#64748B",
                        textTransform: "uppercase",
                      }}
                    >
                      Vacant Beds
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "1.35rem",
                        fontWeight: 800,
                        color: "#D97706",
                      }}
                    >
                      {totalRoomAvailable}
                    </Typography>
                  </Box>
                </Box>
              </Card>
            </Grid>
          </Grid>
        </Grid>

        {/* Right: Occupancy Rate Gauge Card */}
        <Grid item xs={12} lg={3}>
          <Card
            onClick={() =>
              openModal({
                title: "Overall Room Occupancy Details",
                mode: "rooms",
              })
            }
            sx={{
              ...bentoCardSx,
              borderTop: "3px solid #10B981",
              p: 1.75,
              height: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <Typography
              sx={{
                fontSize: "0.75rem",
                fontWeight: 700,
                color: "#475569",
                textTransform: "uppercase",
                mb: 1,
              }}
            >
              Overall Occupancy Rate
            </Typography>
            <Box sx={{ position: "relative", display: "inline-flex" }}>
              <CircularProgress
                variant="determinate"
                value={100}
                size={84}
                thickness={5}
                sx={{ color: "#E2E8F0" }}
              />
              <CircularProgress
                variant="determinate"
                value={Math.min(100, overallOccupancyRate)}
                size={84}
                thickness={5}
                sx={{ color: "#14B8A6", position: "absolute", left: 0 }}
              />
              <Box
                sx={{
                  top: 0,
                  left: 0,
                  bottom: 0,
                  right: 0,
                  position: "absolute",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Typography
                  sx={{ fontWeight: 800, fontSize: "1rem", color: "#0F172A" }}
                >
                  {overallOccupancyRate}%
                </Typography>
              </Box>
            </Box>
            <Typography sx={{ fontSize: "0.72rem", color: "#64748B", mt: 1 }}>
              <b>{totalRoomAllocated}</b> of <b>{totalCapacity}</b> beds
              occupied
            </Typography>
          </Card>
        </Grid>
      </Grid>

      {/* Section Switcher Tabs */}
      <Card sx={{ ...bentoCardSx, px: 1.5, mb: 1.5 }}>
        <Tabs
          value={activeSection}
          onChange={(e, val) => setActiveSection(val)}
          sx={{
            minHeight: 38,
            "& .MuiTab-root": {
              minHeight: 38,
              fontSize: "0.78rem",
              fontWeight: 600,
              textTransform: "none",
            },
          }}
        >
          <Tab label="All Reports" value="ALL" />
          <Tab label="Occupancy & Analytics Charts" value="CHARTS" />
          <Tab label="Room & Resident Tables" value="TABLES" />
        </Tabs>
      </Card>

      {/* Charts Section */}
      {(activeSection === "ALL" || activeSection === "CHARTS") && (
        <>
          <Grid container spacing={1.5} sx={{ mb: 1.5 }}>
            <Grid item xs={12} md={6}>
              <Card sx={{ ...bentoCardSx, height: "100%" }}>
                <Box
                  sx={{ px: 2, py: 1.25, borderBottom: "1px solid #F1F5F9" }}
                >
                  <Typography
                    sx={{
                      fontSize: "0.9rem",
                      fontWeight: 700,
                      color: "#0F172A",
                    }}
                  >
                    Hostel Wise Occupancy
                  </Typography>
                </Box>
                <Box sx={{ p: 1.25 }}>
                  <Grid container spacing={1}>
                    {hostelWise.map((h) => (
                      <Grid
                        item
                        xs={12}
                        sm={hostelWise.length === 1 ? 12 : 6}
                        key={h.name}
                      >
                        <Box
                          onClick={() =>
                            openModal({
                              title: `Hostel Rooms - ${h.name}`,
                              mode: "rooms",
                              initialFilters: { HOSTELNAME: h.name },
                            })
                          }
                          sx={{
                            cursor: "pointer",
                            borderRadius: "10px",
                            border: "1px solid #F1F5F9",
                            p: 1,
                            textAlign: "center",
                            "&:hover": { backgroundColor: "#F8FAFC" },
                          }}
                        >
                          <Typography sx={{ fontSize: "0.78rem", fontWeight: 700, color: "#0F172A" }}>
                            {h.name}
                          </Typography>
                          <HighchartsReact
                            highcharts={Highcharts}
                            options={getHostelGaugeOptions(h)}
                          />
                          <Box sx={{ display: "flex", justifyContent: "center", gap: 2, mt: -1 }}>
                            <Typography sx={{ fontSize: "0.68rem", color: "#64748B" }}>
                              Rooms: <b>{h.rooms}</b>
                            </Typography>
                            <Typography sx={{ fontSize: "0.68rem", color: "#0D9488" }}>
                              Alloc: <b>{h.allocated}</b>
                            </Typography>
                            <Typography sx={{ fontSize: "0.68rem", color: "#4F46E5" }}>
                              Avail: <b>{h.available}</b>
                            </Typography>
                          </Box>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card sx={bentoCardSx}>
                <Box
                  sx={{ px: 2, py: 1.25, borderBottom: "1px solid #F1F5F9" }}
                >
                  <Typography
                    sx={{
                      fontSize: "0.9rem",
                      fontWeight: 700,
                      color: "#0F172A",
                    }}
                  >
                    Floor Wise Occupancy
                  </Typography>
                </Box>
                <Box sx={{ p: 1.25 }}>
                  <HighchartsReact
                    highcharts={Highcharts}
                    options={floorChartOptions}
                  />
                </Box>
              </Card>
            </Grid>
          </Grid>

          <Grid container spacing={1.5} sx={{ mb: 1.5 }}>
            <Grid item xs={12} md={6}>
              <Card sx={bentoCardSx}>
                <Box
                  sx={{ px: 2, py: 1.25, borderBottom: "1px solid #F1F5F9" }}
                >
                  <Typography
                    sx={{
                      fontSize: "0.9rem",
                      fontWeight: 700,
                      color: "#0F172A",
                    }}
                  >
                    Department Wise Hostel Residents
                  </Typography>
                </Box>
                <Box sx={{ p: 1.25 }}>
                  <HighchartsReact
                    highcharts={Highcharts}
                    options={deptChartOptions}
                  />
                </Box>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card sx={bentoCardSx}>
                <Box
                  sx={{ px: 2, py: 1.25, borderBottom: "1px solid #F1F5F9" }}
                >
                  <Typography
                    sx={{
                      fontSize: "0.9rem",
                      fontWeight: 700,
                      color: "#0F172A",
                    }}
                  >
                    State Wise Hostel Residents
                  </Typography>
                </Box>
                <Box sx={{ p: 1.25 }}>
                  <HighchartsReact
                    highcharts={Highcharts}
                    options={stateChartOptions}
                  />
                </Box>
              </Card>
            </Grid>
          </Grid>
        </>
      )}

      {/* Tables Section */}
      {(activeSection === "ALL" || activeSection === "TABLES") && (
        <>
          <Card sx={{ ...bentoCardSx, mb: 1.5, overflow: "hidden" }}>
            <Box
              sx={{
                px: 2,
                py: 1.25,
                borderBottom: "1px solid #F1F5F9",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Typography
                sx={{ fontSize: "0.9rem", fontWeight: 700, color: "#0F172A" }}
              >
                Room Wise Occupancy
              </Typography>
              <Chip
                label={`${filteredRooms.length} Rooms`}
                size="small"
                sx={{
                  height: 22,
                  fontSize: "0.7rem",
                  backgroundColor: "#F1F5F9",
                  color: "#475569",
                  fontWeight: 600,
                }}
              />
            </Box>
            <Box sx={{ overflow: "auto", height: 260 }}>
              <table className="w-full border-collapse text-xs">
                <thead className="bg-slate-50 text-slate-600 sticky top-0 border-b border-slate-200">
                  <tr>
                    <th className="p-2 text-left font-semibold uppercase text-[10px]">
                      S.No
                    </th>
                    <th className="p-2 text-left font-semibold uppercase text-[10px]">
                      Hostel Name
                    </th>
                    <th className="p-2 text-left font-semibold uppercase text-[10px]">
                      Block / Floor
                    </th>
                    <th className="p-2 text-left font-semibold uppercase text-[10px]">
                      Room No
                    </th>
                    <th className="p-2 text-right font-semibold uppercase text-[10px]">
                      Capacity
                    </th>
                    <th className="p-2 text-right font-semibold uppercase text-[10px]">
                      Allocated
                    </th>
                    <th className="p-2 text-right font-semibold uppercase text-[10px]">
                      Available
                    </th>
                    <th className="p-2 text-right font-semibold uppercase text-[10px]">
                      Occupancy Rate
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRooms.map((row, idx) => (
                    <tr
                      key={`${row.HOSTELNAME}-${row.BLOCKFLOOR}-${row.ROOMNO}-${idx}`}
                      className="hover:bg-slate-50"
                    >
                      <td className="p-2 text-slate-500">{idx + 1}</td>
                      <td className="p-2 text-slate-800 font-medium">
                        {row.HOSTELNAME}
                      </td>
                      <td className="p-2 text-slate-600">{row.BLOCKFLOOR}</td>
                      <td className="p-2 text-slate-900 font-semibold">
                        {row.ROOMNO}
                      </td>
                      <td className="p-2 text-right text-slate-700">
                        {row.CAPACITY}
                      </td>
                      <td className="p-2 text-right text-teal-600 font-semibold">
                        {row.ALLOCATED}
                      </td>
                      <td className="p-2 text-right text-indigo-600 font-semibold">
                        {row.AVAILABLE}
                      </td>
                      <td className="p-2 text-right">
                        <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700">
                          {row.OCCUPANCY_RATE}%
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filteredRooms.length === 0 && (
                    <tr>
                      <td
                        colSpan={8}
                        className="p-4 text-center text-slate-400"
                      >
                        No room records found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </Box>
          </Card>

          <Card sx={{ ...bentoCardSx, overflow: "hidden" }}>
            <Box
              sx={{
                px: 2,
                py: 1.25,
                borderBottom: "1px solid #F1F5F9",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography
                  sx={{ fontSize: "0.9rem", fontWeight: 700, color: "#0F172A" }}
                >
                  Hostel Resident Details
                </Typography>
                <Chip
                  label={residentList.length}
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: "0.7rem",
                    backgroundColor: "#EEF2FF",
                    color: "#4F46E5",
                    fontWeight: 700,
                  }}
                />
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                {["ALL", "ALLOCATED", "UNALLOCATED"].map((status) => (
                  <Chip
                    key={status}
                    label={
                      status === "ALL"
                        ? "All"
                        : status === "ALLOCATED"
                          ? "Allocated"
                          : "Unallocated"
                    }
                    size="small"
                    onClick={() => setResidentStatusFilter(status)}
                    sx={{
                      cursor: "pointer",
                      fontSize: "0.72rem",
                      fontWeight: 600,
                      backgroundColor:
                        residentStatusFilter === status ? "#0F172A" : "#F1F5F9",
                      color:
                        residentStatusFilter === status ? "#FFFFFF" : "#475569",
                    }}
                  />
                ))}
                <button
                  onClick={downloadResidentExcel}
                  className="p-0 rounded-full hover:brightness-110 transition-all"
                  title="Download Excel"
                >
                  <img
                    src="https://cdn-icons-png.flaticon.com/512/732/732220.png"
                    alt="Download Excel"
                    className="w-6 h-6 rounded"
                  />
                </button>
              </Box>
            </Box>

            <Box sx={{ overflow: "auto", height: 300 }}>
              <table className="w-full border-collapse text-xs">
                <thead className="bg-slate-50 text-slate-600 sticky top-0 border-b border-slate-200">
                  <tr>
                    <th className="p-2 text-left font-semibold uppercase text-[10px]">
                      S.No
                    </th>
                    <th className="p-2 text-left font-semibold uppercase text-[10px]">
                      ID Card
                    </th>
                    <th className="p-2 text-left font-semibold uppercase text-[10px]">
                      Name
                    </th>
                    <th className="p-2 text-left font-semibold uppercase text-[10px]">
                      Gender
                    </th>
                    <th className="p-2 text-left font-semibold uppercase text-[10px]">
                      Department
                    </th>
                    <th className="p-2 text-left font-semibold uppercase text-[10px]">
                      State
                    </th>
                    <th className="p-2 text-left font-semibold uppercase text-[10px]">
                      Hostel
                    </th>
                    <th className="p-2 text-left font-semibold uppercase text-[10px]">
                      Block / Floor
                    </th>
                    <th className="p-2 text-left font-semibold uppercase text-[10px]">
                      Room No
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {residentList.map((row, idx) => (
                    <tr
                      key={`${row.IDCARD}-${idx}`}
                      className="hover:bg-slate-50"
                    >
                      <td className="p-2 text-slate-500">{idx + 1}</td>
                      <td className="p-2 text-slate-700 font-medium">
                        {row.IDCARD}
                      </td>
                      <td className="p-2 text-slate-900 font-semibold">
                        {row.FNAME}
                      </td>
                      <td className="p-2 text-slate-600">{row.GENDER}</td>
                      <td className="p-2 text-slate-600">{row.DEPARTMENT}</td>
                      <td className="p-2 text-slate-600">{row.STATE || "-"}</td>
                      <td className="p-2 text-slate-600">
                        {row.HOSTELNAME || "-"}
                      </td>
                      <td className="p-2 text-slate-600">
                        {row.BLOCKFLOOR || "-"}
                      </td>
                      <td className="p-2">
                        {row.ROOMNO ? (
                          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-teal-50 text-teal-700">
                            {row.ROOMNO}
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700">
                            Unallocated
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {residentList.length === 0 && (
                    <tr>
                      <td
                        colSpan={9}
                        className="p-4 text-center text-slate-400"
                      >
                        No resident records found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </Box>
          </Card>
        </>
      )}

      {modalConfig.open && (
        <HostelDetailsModal
          closeModal={() =>
            setModalConfig((prev) => ({ ...prev, open: false }))
          }
          title={modalConfig.title}
          mode={modalConfig.mode}
          employeesData={filteredEmployees}
          roomsData={filteredRooms}
          initialFilters={modalConfig.initialFilters}
          parentFilters={{
            hostel: selectedHostel,
            block: selectedBlock,
            room: selectedRoom,
          }}
        />
      )}
    </Box>
  );
};

export default HostelDashboard;
