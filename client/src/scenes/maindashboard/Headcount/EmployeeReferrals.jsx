import { useState } from "react";
import {
  Box,
  Card,
  CardHeader,
  CircularProgress,
  Typography,
  useTheme,
} from "@mui/material";
import HighchartsReact from "highcharts-react-official";
import Highcharts from "highcharts";
import Highcharts3D from "highcharts/highcharts-3d";
import {
  useGetEmployeeReferralDetailsQuery,
  useGetEmployeeReferralsQuery,
} from "../../../redux/service/misDashboardService";
import EmployeeReferralDetails from "../../../components/Headcount/EmployeeReferralDetails";

Highcharts3D(Highcharts);

const COLORS = [
  "#F44F5E",
  "#4BC3E6",
  "#B57BED",
  "#E55A89",
  "#62ACEA",
  "#CA6CD8",
  "#8D95EB",
  "#D863B1",
];

const EmployeeReferrals = () => {
  const theme = useTheme();
  const [showTable, setShowTable] = useState(false);
  const [selectedGender, setSelectedGender] = useState();
  const [search, setSearch] = useState({
    REFEREDBY: "",
    COMPCODE: "",
    DEPARTMENT: "",
    STATE: "",
    IDCARD: "",
    FNAME: "",
  });

  const { data: referralData, isLoading, isError } = useGetEmployeeReferralsQuery({
    params: {},
  });
  const { data: referralDetailsData } = useGetEmployeeReferralDetailsQuery({
    params: {},
  });

  if (isLoading) return <CircularProgress />;
  if (isError) return <div>Error loading data</div>;

  const rows = referralData?.data || [];
  const allReferralDetails = referralDetailsData?.data || [];
  const totalCount = rows.reduce((sum, item) => sum + (Number(item.count) || 0), 0);

  const options = {
    chart: {
      type: "pie",
      options3d: {
        enabled: true,
        alpha: 40,
      },
      backgroundColor: "#FFFFFF",
      height: 300,
      borderRadius: 10,
    },
    title: {
      text: "",
    },
    legend: {
      enabled: true,
      itemStyle: {
        fontSize: "11px",
      },
    },
    plotOptions: {
      pie: {
        innerSize: 80,
        depth: 45,
        cursor: "pointer",
        showInLegend: true,
        dataLabels: {
          enabled: true,
          format: "<b>{point.y}</b> ({point.percentage:.1f}%)",
          style: {
            color: "#000000",
            fontSize: "11px",
            fontWeight: "normal",
          },
        },
        point: {
          events: {
            click: function () {
              setSearch({
                REFEREDBY: this.name,
                COMPCODE: "",
                DEPARTMENT: "",
                STATE: "",
                IDCARD: "",
                FNAME: "",
              });
              setSelectedGender(undefined);
              setShowTable(true);
            },
          },
        },
      },
    },
    tooltip: {
      style: {
        color: "#374151",
        fontSize: "11px",
      },
      headerFormat: "<b>{point.key}</b><br/>",
      pointFormat:
        '<span style="color:{point.color}">\u25CF</span> Referrals: <b>{point.y}</b> ({point.percentage:.1f}%)',
    },
    series: [
      {
        name: "Referrals",
        data: rows.map((item, index) => ({
          name: item.referedBy,
          y: Number(item.count) || 0,
          color: COLORS[index % COLORS.length],
        })),
      },
    ],
  };

  return (
    <Card
      sx={{
        borderRadius: 3,
        boxShadow: 4,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <CardHeader
        title="Employee Referrals"
        titleTypographyProps={{
          sx: { fontSize: "1rem", fontWeight: 600 },
        }}
        sx={{
          borderBottom: (theme) => `2px solid ${theme.palette.divider}`,
        }}
      />
      <Box>
        <HighchartsReact highcharts={Highcharts} options={options} />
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
          OverAll Referrals : {totalCount.toLocaleString("en-IN")}
        </Typography>
      </Box>

      {showTable && (
        <EmployeeReferralDetails
          selectedBuyer={search.COMPCODE ? [search.COMPCODE] : []}
          closeTable={() => setShowTable(false)}
          setSearch={setSearch}
          search={search}
          HeadData={allReferralDetails}
          selectedGender={selectedGender}
          setSelectedGender={setSelectedGender}
        />
      )}
    </Card>
  );
};

export default EmployeeReferrals;
