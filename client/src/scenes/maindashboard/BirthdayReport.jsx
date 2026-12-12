import React, { useMemo, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Typography,
  useTheme,
} from "@mui/material";
import moment from "moment";
import { FaBirthdayCake, FaSearch } from "react-icons/fa";
import { useGetBirthdayReportQuery } from "../../redux/service/misDashboardService";

const getTodayIso = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const BirthdayReport = () => {
  const theme = useTheme();
  const todayIso = useMemo(() => getTodayIso(), []);
  const todayMmDd = todayIso.slice(5, 10);

  const [filterType, setFilterType] = useState("today");
  const [fromDate, setFromDate] = useState(todayIso);
  const [toDate, setToDate] = useState(todayIso);
  const [statusFilter, setStatusFilter] = useState("Active");
  const [searchText, setSearchText] = useState("");

  const queryParams = useMemo(() => {
    if (filterType === "custom") {
      return { filterType: "custom", fromDate, toDate };
    }
    return { filterType };
  }, [filterType, fromDate, toDate]);

  const {
    data: response,
    isLoading,
    isFetching,
    isError,
  } = useGetBirthdayReportQuery({ params: queryParams });

  const allRows = useMemo(
    () => (Array.isArray(response?.data) ? response.data : []),
    [response],
  );

  const counts = useMemo(() => {
    let active = 0;
    let inactive = 0;
    for (const r of allRows) {
      if (String(r.idActive).toUpperCase() === "YES") active++;
      else inactive++;
    }
    return { active, inactive, all: allRows.length };
  }, [allRows]);

  const filteredRows = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return allRows.filter((row) => {
      const isActive = String(row.idActive).toUpperCase() === "YES";
      if (statusFilter === "Active" && !isActive) return false;
      if (statusFilter === "Inactive" && isActive) return false;

      if (!q) return true;
      return [
        row.idCard,
        row.midCard,
        row.name,
        row.department,
        row.compCode,
        row.payCat,
      ].some((v) => v && String(v).toLowerCase().includes(q));
    });
  }, [allRows, statusFilter, searchText]);

  const handleFromDateChange = (val) => {
    setFromDate(val);
    setFilterType("custom");
  };

  const handleToDateChange = (val) => {
    setToDate(val);
    setFilterType("custom");
  };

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
            <FaBirthdayCake className="text-pink-600" />
            <span>Birthday Report</span>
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
          {/* Date Range Presets + Custom From/To */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: "today", label: "Today" },
              { key: "week", label: "This Week" },
              { key: "month", label: "This Month" },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setFilterType(item.key)}
                className={`px-3 py-1 text-xs font-semibold rounded-full shadow-sm transition-all ${
                  filterType === item.key
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
              >
                {item.label}
              </button>
            ))}

            <div className="flex items-center gap-1.5 ml-1 text-xs">
              <label className="text-gray-600 font-medium">From:</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => handleFromDateChange(e.target.value)}
                className={`px-2 py-1 text-xs border rounded-md ${
                  filterType === "custom"
                    ? "border-blue-600 ring-1 ring-blue-300"
                    : "border-gray-300"
                }`}
              />
              <label className="text-gray-600 font-medium ml-1">To:</label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => handleToDateChange(e.target.value)}
                className={`px-2 py-1 text-xs border rounded-md ${
                  filterType === "custom"
                    ? "border-blue-600 ring-1 ring-blue-300"
                    : "border-gray-300"
                }`}
              />
            </div>
          </div>

          {/* Active / Inactive / All + Search */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-full">
              {[
                { key: "Active", count: counts.active },
                { key: "Inactive", count: counts.inactive },
                { key: "All", count: counts.all },
              ].map((st) => (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => setStatusFilter(st.key)}
                  className={`px-3 w-28 py-1 text-xs font-semibold rounded-full transition-all ${
                    statusFilter === st.key
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {st.key} ({st.count})
                </button>
              ))}
            </div>

            <div className="relative">
              <input
                type="text"
                placeholder="Search name, ID, dept..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="pl-7 w-60 pr-2 py-1 text-xs border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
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
              Failed to load Birthday Report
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
                  {/* <th className="py-2 px-2 border-b text-center">Company</th> */}
                  <th className="py-2 px-2 w-60 border-b text-center">
                    Department
                  </th>
                  <th className="py-2 px-2 w-32 border-b text-center">
                    Category
                  </th>
                  <th className="py-2 px-2 w-16 border-b text-center">
                    Gender
                  </th>
                  <th className="py-2 px-2 w-20 border-b text-center">DOB</th>
                  <th className="py-2 px-2  w-12 border-b text-center">Age</th>
                  <th className="py-2 px-2 w-24 border-b text-center">DOJ</th>
                  <th className="py-2 px-2 w-20 border-b text-center">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="py-6 text-center text-gray-500">
                      No birthdays found for the selected filter
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((row, idx) => {
                    const isActive =
                      String(row.idActive).toUpperCase() === "YES";
                    const dobMmDd = row.dob
                      ? moment(row.dob).format("MM-DD")
                      : "";
                    const isTodayBday = dobMmDd === todayMmDd;

                    return (
                      <tr
                        key={`${row.idCard || idx}-${idx}`}
                        className={`border-b hover:bg-blue-50 ${
                          isTodayBday ? "bg-amber-50" : "even:bg-gray-50"
                        }`}
                      >
                        <td className="py-1.5 px-2 text-center">{idx + 1}</td>
                        <td className="py-1.5 px-2 text-left font-medium">
                          {row.idCard}
                        </td>
                        <td className="py-1.5 px-2 text-left font-medium">
                          {row.name}
                          {isTodayBday && (
                            <span className="ml-2 px-1.5 py-0.5 text-[10px] font-semibold bg-pink-100 text-pink-700 rounded">
                              Today
                            </span>
                          )}
                        </td>
                        {/* <td className="py-1.5 px-2 text-center">
                          {row.compCode}
                        </td> */}
                        <td className="py-1.5 px-2 text-left">
                          {row.department}
                        </td>
                        <td className="py-1.5 px-2 text-left">{row.payCat}</td>
                        <td className="py-1.5 px-2 text-left">{row.gender}</td>
                        <td className="py-1.5 px-2 text-left">
                          {row.dob ? moment(row.dob).format("DD-MM-YYYY") : "-"}
                        </td>
                        <td className="py-1.5 px-2 text-right">
                          {row.age ?? "-"}
                        </td>
                        <td className="py-1.5 px-2 text-left">
                          {row.doj ? moment(row.doj).format("DD-MM-YYYY") : "-"}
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

export default BirthdayReport;
