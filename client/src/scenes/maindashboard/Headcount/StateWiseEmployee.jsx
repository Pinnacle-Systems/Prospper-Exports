import { useTheme } from "@emotion/react";
import React, { useState } from "react";
import ReactApexChart from "react-apexcharts";
import { Box, Card, CardHeader, Typography } from "@mui/material";
import {
  useGetHeadCountDetailQuery,
  useGetStateWiseHeadCountQuery,
} from "../../../redux/service/misDashboardService";
import StateWiseDetails from "../../../components/Headcount/StateWiseDetails";

const StateWiseEmployee = () => {
  const theme = useTheme();
  const [search, setSearch] = useState({
    FNAME: "",
    GENDER: "",
    MIDCARD: "",
    DEPARTMENT: "",
    COMPCODE: "",
    STATE: "",
  });
  const [showTable, setShowTable] = useState(false);
  const [filterHeadData, setFilteredHeadData] = useState([]);
  const [selectedGender, setSelectedGender] = useState();

  const { data: result } = useGetStateWiseHeadCountQuery({ params: {} });
  const { data: headDetail } = useGetHeadCountDetailQuery({ params: {} });
  const allHeadData = headDetail?.data || [];

  // Aggregate TOTAL across companies per STATE (no male/female separation)
  const stateTotals = (result?.data || []).reduce((acc, item) => {
    const state = item.STATE || "NA";
    acc[state] = (acc[state] || 0) + (Number(item.TOTAL) || 0);
    return acc;
  }, {});

  const categories = Object.keys(stateTotals);
  const totalvalue = Object.values(stateTotals);
  const headcount = totalvalue.reduce((sum, val) => sum + val, 0);

  const filterDataBySearch = (param) => {
    const filtered = allHeadData.filter((row) => {
      const stateVal = row?.STATE?.trim()?.toLowerCase();
      if (param === "NA") {
        return !stateVal;
      }
      return stateVal === param.toLowerCase();
    });
    setFilteredHeadData(filtered);
  };

  const options = {
    chart: {
      type: "bar",
      animations: { enabled: true, easing: "easeinout", speed: 800 },
      events: {
        dataPointSelection: (event, chartContext, config) => {
          const clickedState = categories[config.dataPointIndex];
          if (!clickedState) return;
          setSearch((prev) => ({
            ...prev,
            STATE: clickedState,
          }));
          setSelectedGender(undefined);
          filterDataBySearch(clickedState);
          setShowTable(true);
        },
      },
    },
    tooltip: {
      y: {
        formatter: function (value) {
          return value.toLocaleString("en-IN");
        },
      },
      x: {
        formatter: function (value) {
          return value;
        },
      },
    },
    grid: {
      padding: {
        bottom: 10,
        top: 10,
      },
    },
    plotOptions: {
      bar: {
        borderRadius: 5,
        horizontal: false,
        distributed: true,
        barHeight: "100%",
        columnWidth: "55%",
      },
    },
    colors: [
      "#F44F5E",
      "#E55A89",
      "#D863B1",
      "#CA6CD8",
      "#B57BED",
      "#8D95EB",
      "#62ACEA",
      "#4BC3E6",
    ],
    dataLabels: {
      enabled: false,
    },
    xaxis: {
      categories: categories,
      labels: {
        rotate: -35,
        rotateAlways: true,
        hideOverlappingLabels: false,
        style: {
          fontSize: "11px",
        },
        formatter: function (val) {
          const count = stateTotals[val];
          return count !== undefined ? `${val} (${count.toLocaleString("en-IN")})` : val;
        },
      },
    },
    legend: {
      show: false,
    },
  };

  const series = [
    {
      name: "Employees",
      data: totalvalue,
    },
  ];

  return (
    <Card
      sx={{
        borderRadius: 3,
        boxShadow: 4,
        ml: 1,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <CardHeader
        title="State Wise Employee"
        titleTypographyProps={{
          sx: { fontSize: "1rem", fontWeight: 600 },
        }}
        sx={{
          borderBottom: (theme) => `2px solid ${theme.palette.divider}`,
        }}
      />
      <Box sx={{ "& .apexcharts-bar-area:hover": { cursor: "pointer" } }}>
        <ReactApexChart
          options={options}
          series={series}
          type="bar"
          height={300}
        />
      </Box>

      <Box
        sx={{
          m: 1,
          p: 1,
          bgcolor: "background.default",
          borderRadius: 3,
          textAlign: "center",
          border: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          OverAll Head Count : {headcount.toLocaleString("en-IN")}
        </Typography>
      </Box>

      {showTable && (
        <StateWiseDetails
          selectedBuyer={[]}
          closeTable={() => setShowTable(false)}
          setSearch={setSearch}
          search={search}
          HeadData={filterHeadData}
          selectedGender={selectedGender}
          setSelectedGender={setSelectedGender}
        />
      )}
    </Card>
  );
};

export default StateWiseEmployee;
