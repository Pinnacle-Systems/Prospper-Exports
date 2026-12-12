import React, { useMemo, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Typography,
} from "@mui/material";
import moment from "moment";
import { FaAward, FaSearch } from "react-icons/fa";
import { useGetWorkAnniversaryReportQuery } from "../../redux/service/misDashboardService";

const getTodayDisplay = () => moment().format("DD-MM-YYYY");

const WorkAnniversaryReport = () => {
  const todayDisplay = useMemo(() => getTodayDisplay(), []);
  const [searchText, setSearchText] = useState("");

  const {
    data: response,
    isLoading,
    isFetching,
    isError,
  } = useGetWorkAnniversaryReportQuery({ params: {} });

  const allRows = useMemo(
    () =>
      (Array.isArray(response?.data) ? response.data : []).filter(
        (row) => String(row.idActive).toUpperCase() === "YES",
      ),
    [response],
  );

  const filteredRows = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return allRows;
    return allRows.filter((row) =>
      [
        row.idCard,
        row.midCard,
        row.name,
        row.department,
        row.compCode,
        row.payCat,
      ].some((v) => v && String(v).toLowerCase().includes(q)),
    );
  }, [allRows, searchText]);

  return (
    <Card
      sx={{
        borderRadius: 3,
        boxShadow: 4,
        width: "99%",
        height: 460,
        display: "flex",
        flexDirection: "column",
        ml: 1,
      }}
    >
      <CardHeader
        title={
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <FaAward className="text-amber-600" />
            <span>Work Anniversary Report</span>
          </Box>
        }
        titleTypographyProps={{
          sx: { fontSize: "1rem", fontWeight: 600 },
        }}
        sx={{
          borderBottom: (t) => `2px solid ${t.palette.divider}`,
        }}
      />

      <CardContent
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          {/* Current Date Badge */}
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-600 text-white shadow-sm">
              Today ({todayDisplay})
            </span>
          </div>

          {/* Active Count + Search */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <input
                type="text"
                placeholder="Search name, ID, dept..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="pl-7 w-80 pr-2 py-1 text-xs border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
              />
              <FaSearch className="absolute left-2 top-2 text-gray-400 text-xs" />
            </div>
          </div>
        </div>

        {/* Table */}
        {isLoading || isFetching ? (
          <div className="w-full h-[320px] flex items-center justify-center border border-gray-200 rounded-lg">
            <CircularProgress size={28} />
          </div>
        ) : isError ? (
          <div className="w-full h-[320px] flex items-center justify-center border border-gray-200 rounded-lg">
            <Typography color="error" sx={{ textAlign: "center" }}>
              Failed to load Work Anniversary Report
            </Typography>
          </div>
        ) : (
          <div className="w-full h-[320px] overflow-auto border border-gray-200 rounded-lg">
            <table className="w-full min-w-[900px] table-fixed bg-white text-xs overflow-x-auto">
              <thead className="bg-gray-100 text-gray-800 sticky top-0 z-10">
                <tr>
                  <th className="py-2 px-2 w-8 border-b text-center">S.No</th>
                  <th className="py-2 px-2 w-20 border-b text-center">
                    ID Card
                  </th>
                  <th className="py-2 px-2 w-80 border-b text-center">Name</th>
                  <th className="py-2 px-2 w-60 border-b text-center">
                    Department
                  </th>
                  <th className="py-2 px-2 w-32 border-b text-center">
                    Category
                  </th>
                  <th className="py-2 px-2 w-16 border-b text-center">
                    Gender
                  </th>
                  <th className="py-2 px-2 w-24 border-b text-center">DOJ</th>
                  <th className="py-2 px-2 w-16 border-b text-center">Years</th>
                  <th className="py-2 px-2 w-20 border-b text-center">DOB</th>
                  <th className="py-2 px-2 w-20 border-b text-center">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-6 text-center text-gray-500">
                      No work anniversaries found for today
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((row, idx) => {
                    const isActive =
                      String(row.idActive).toUpperCase() === "YES";

                    return (
                      <tr
                        key={`${row.idCard || idx}-${idx}`}
                        className="border-b hover:bg-blue-50 bg-amber-50/40 even:bg-gray-50"
                      >
                        <td className="py-1.5 px-2 text-center">{idx + 1}</td>
                        <td className="py-1.5 px-2 text-left font-medium">
                          {row.idCard}
                        </td>
                        <td className="py-1.5 px-2 text-left font-medium">
                          {row.name}
                        </td>
                        <td className="py-1.5 px-2 text-left">
                          {row.department}
                        </td>
                        <td className="py-1.5 px-2 text-left">{row.payCat}</td>
                        <td className="py-1.5 px-2 text-left">{row.gender}</td>
                        <td className="py-1.5 px-2 text-left">
                          {row.doj ? moment(row.doj).format("DD-MM-YYYY") : "-"}
                        </td>
                        <td className="py-1.5 px-2 text-right">
                          {row.exp ?? "-"}
                        </td>
                        <td className="py-1.5 px-2 text-left">
                          {row.dob ? moment(row.dob).format("DD-MM-YYYY") : "-"}
                        </td>
                        <td className="py-1.5 px-2 text-left">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              isActive
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default WorkAnniversaryReport;
