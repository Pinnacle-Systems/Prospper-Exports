import { useEffect, useMemo, useState } from "react";
import {
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaStepBackward,
  FaStepForward,
  FaSearch,
  FaMars,
  FaVenus,
} from "react-icons/fa";
import { IoMaleFemale } from "react-icons/io5";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { addInsightsRow } from "../../utils/hleper";

const HostelDetailsModal = ({
  closeModal,
  title = "Hostel Details",
  mode = "employees", // "employees" | "rooms"
  employeesData = [],
  roomsData = [],
  initialFilters = {},
  parentFilters = {},
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState({
    HOSTELNAME: initialFilters.HOSTELNAME || "",
    BLOCKFLOOR: initialFilters.BLOCKFLOOR || "",
    ROOMNO: initialFilters.ROOMNO || "",
    DEPARTMENT: initialFilters.DEPARTMENT || "",
    STATE: initialFilters.STATE || "",
    IDCARD: "",
    FNAME: "",
  });
  const [empStatus, setEmpStatus] = useState(initialFilters.empStatus || "ALL");
  const [selectedGender, setSelectedGender] = useState(
    initialFilters.gender || "Both",
  );
  const [roomStatus, setRoomStatus] = useState(
    initialFilters.roomStatus || "ALL",
  );

  const recordsPerPage = 20;

  useEffect(() => {
    setCurrentPage(1);
  }, [mode, search, empStatus, selectedGender, roomStatus]);

  // Dropdown options
  const hostelOptions = useMemo(() => {
    const src = mode === "rooms" ? roomsData : employeesData;
    return [...new Set(src.map((r) => r.HOSTELNAME).filter(Boolean))].sort();
  }, [mode, roomsData, employeesData]);

  const blockOptions = useMemo(() => {
    const src = mode === "rooms" ? roomsData : employeesData;
    return [...new Set(src.map((r) => r.BLOCKFLOOR).filter(Boolean))].sort();
  }, [mode, roomsData, employeesData]);

  const departmentOptions = useMemo(
    () =>
      [...new Set(employeesData.map((r) => r.DEPARTMENT).filter(Boolean))].sort(),
    [employeesData],
  );

  const stateOptions = useMemo(
    () =>
      [...new Set(employeesData.map((r) => r.STATE).filter(Boolean))].sort(),
    [employeesData],
  );

  // Filtered dataset
  const filteredRows = useMemo(() => {
    if (mode === "rooms") {
      return roomsData
        .filter((r) => {
          if (
            search.HOSTELNAME &&
            r.HOSTELNAME?.toLowerCase() !== search.HOSTELNAME.toLowerCase()
          ) {
            return false;
          }
          if (
            search.BLOCKFLOOR &&
            r.BLOCKFLOOR?.toLowerCase() !== search.BLOCKFLOOR.toLowerCase()
          ) {
            return false;
          }
          if (
            search.ROOMNO &&
            !String(r.ROOMNO || "")
              .toLowerCase()
              .includes(search.ROOMNO.toLowerCase())
          ) {
            return false;
          }
          return true;
        })
        .filter((r) => {
          if (roomStatus === "ALLOCATED") return (Number(r.ALLOCATED) || 0) > 0;
          if (roomStatus === "AVAILABLE") return (Number(r.AVAILABLE) || 0) > 0;
          return true;
        });
    }

    return employeesData
      .filter((r) => {
        if (
          search.HOSTELNAME &&
          r.HOSTELNAME?.toLowerCase() !== search.HOSTELNAME.toLowerCase()
        ) {
          return false;
        }
        if (
          search.DEPARTMENT &&
          (r.DEPARTMENT || "NA").trim().toLowerCase() !==
            search.DEPARTMENT.trim().toLowerCase()
        ) {
          return false;
        }
        if (
          search.STATE &&
          (r.STATE || "NA").trim().toLowerCase() !==
            search.STATE.trim().toLowerCase()
        ) {
          return false;
        }
        if (
          search.IDCARD &&
          !String(r.IDCARD || "")
            .toLowerCase()
            .includes(search.IDCARD.toLowerCase())
        ) {
          return false;
        }
        if (
          search.FNAME &&
          !String(r.FNAME || "")
            .toLowerCase()
            .includes(search.FNAME.toLowerCase())
        ) {
          return false;
        }
        return true;
      })
      .filter((r) => {
        const isAlloc =
          r.ROOMNO !== null &&
          r.ROOMNO !== undefined &&
          String(r.ROOMNO).trim() !== "";
        if (empStatus === "ALLOCATED") return isAlloc;
        if (empStatus === "UNALLOCATED") return !isAlloc;
        return true;
      })
      .filter((r) => {
        if (selectedGender === "Male")
          return String(r.GENDER || "").trim().toUpperCase() === "MALE";
        if (selectedGender === "Female")
          return String(r.GENDER || "").trim().toUpperCase() === "FEMALE";
        return true;
      })
      .sort((a, b) =>
        String(a.IDCARD || "").localeCompare(String(b.IDCARD || ""), undefined, {
          numeric: true,
        }),
      );
  }, [
    mode,
    roomsData,
    employeesData,
    search,
    roomStatus,
    empStatus,
    selectedGender,
  ]);

  const totalPages = Math.ceil(filteredRows.length / recordsPerPage);
  const currentRecords = filteredRows.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage,
  );

  const downloadExcel = async () => {
    if (filteredRows.length === 0) {
      alert("No data to export!");
      return;
    }
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Hostel Data");

    if (mode === "rooms") {
      worksheet.addRow([title]);
      worksheet.mergeCells(1, 1, 1, 7);
      worksheet.getCell("A1").font = { bold: true, size: 14 };
      worksheet.getCell("A1").alignment = {
        horizontal: "center",
        vertical: "middle",
      };
      worksheet.getRow(1).height = 28;

      const roomInsight = [
        `Hostel : ${search.HOSTELNAME || parentFilters.hostel || "ALL"}`,
        `Block / Floor : ${search.BLOCKFLOOR || parentFilters.block || "ALL"}`,
        `Room No : ${search.ROOMNO || parentFilters.room || "ALL"}`,
        `Status : ${roomStatus}`,
      ].join("    |    ");

      addInsightsRow({
        worksheet,
        startRow: 2,
        totalColumns: 7,
        customInsightText: roomInsight,
      });

      worksheet.addRow([
        "Hostel Name",
        "Block / Floor",
        "Room No",
        "Capacity",
        "Allocated",
        "Available",
        "Occupancy Rate (%)",
      ]);
      worksheet.getRow(3).eachCell((cell) => {
        cell.font = { bold: true };
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFD9D9D9" },
        };
      });
      worksheet.columns = [
        { width: 22 },
        { width: 20 },
        { width: 14 },
        { width: 14 },
        { width: 14 },
        { width: 14 },
        { width: 18 },
      ];
      filteredRows.forEach((r) => {
        worksheet.addRow([
          r.HOSTELNAME,
          r.BLOCKFLOOR,
          r.ROOMNO,
          r.CAPACITY,
          r.ALLOCATED,
          r.AVAILABLE,
          r.OCCUPANCY_RATE,
        ]);
      });
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(new Blob([buffer]), "Hostel Rooms Report.xlsx");
    } else {
      worksheet.addRow([title]);
      worksheet.mergeCells(1, 1, 1, 8);
      worksheet.getCell("A1").font = { bold: true, size: 14 };
      worksheet.getCell("A1").alignment = {
        horizontal: "center",
        vertical: "middle",
      };
      worksheet.getRow(1).height = 28;

      const empInsight = [
        `Hostel : ${search.HOSTELNAME || parentFilters.hostel || "ALL"}`,
        `Block / Floor : ${parentFilters.block || "ALL"}`,
        `Room No : ${parentFilters.room || "ALL"}`,
        `Department : ${search.DEPARTMENT || "ALL"}`,
        `State : ${search.STATE || "ALL"}`,
        `Status : ${empStatus}`,
        `Gender : ${selectedGender}`,
      ].join("    |    ");

      addInsightsRow({
        worksheet,
        startRow: 2,
        totalColumns: 8,
        customInsightText: empInsight,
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
      worksheet.getRow(3).eachCell((cell) => {
        cell.font = { bold: true };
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
      filteredRows.forEach((r) => {
        worksheet.addRow([
          r.IDCARD,
          r.FNAME,
          r.GENDER,
          r.DEPARTMENT,
          r.STATE || "-",
          r.HOSTELNAME || "-",
          r.BLOCKFLOOR || "-",
          r.ROOMNO || "Unallocated",
        ]);
      });
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(new Blob([buffer]), "Hostel Employees Report.xlsx");
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-[9999]">
      <div className="bg-white p-4 rounded-xl shadow-2xl w-[1300px] max-w-[95vw] h-[590px] flex flex-col relative">
        <button
          onClick={closeModal}
          className="absolute top-2.5 right-3 text-red-500 hover:text-red-700 p-1.5 rounded-full transition-all"
        >
          <FaTimes size={18} />
        </button>

        {/* Header & Quick Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-2 pr-8 mb-2">
          <div>
            <h2 className="text-sm font-bold text-slate-800 uppercase">
              {title}
            </h2>
            <p className="text-[11px] text-slate-500 font-medium">
              Total Records: {filteredRows.length}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {mode === "employees" ? (
              <>
                <div className="bg-slate-100 rounded-lg flex gap-1 p-1">
                  {["ALL", "ALLOCATED", "UNALLOCATED"].map((st) => (
                    <button
                      key={st}
                      onClick={() => setEmpStatus(st)}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all ${
                        empStatus === st
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {st === "ALL"
                        ? "All"
                        : st === "ALLOCATED"
                          ? "Allocated"
                          : "Unallocated"}
                    </button>
                  ))}
                </div>

                <div className="bg-slate-100 rounded-lg flex gap-1 p-1">
                  {[
                    { key: "Male", icon: <FaMars className="text-blue-500" /> },
                    {
                      key: "Female",
                      icon: <FaVenus className="text-pink-500" />,
                    },
                    {
                      key: "Both",
                      icon: <IoMaleFemale className="text-emerald-600" />,
                    },
                  ].map((g) => (
                    <button
                      key={g.key}
                      onClick={() => setSelectedGender(g.key)}
                      className={`flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all ${
                        selectedGender === g.key
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {g.icon} {g.key}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="bg-slate-100 rounded-lg flex gap-1 p-1">
                {["ALL", "ALLOCATED", "AVAILABLE"].map((st) => (
                  <button
                    key={st}
                    onClick={() => setRoomStatus(st)}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all ${
                      roomStatus === st
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {st === "ALL"
                      ? "All Rooms"
                      : st === "ALLOCATED"
                        ? "Occupied"
                        : "Available"}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Filter Bar + Excel Export */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="grid grid-cols-5 gap-1.5 flex-1">
            <select
              value={search.HOSTELNAME}
              onChange={(e) =>
                setSearch({ ...search, HOSTELNAME: e.target.value })
              }
              className="h-7 px-2 text-[11px] border border-slate-300 rounded-lg bg-white text-slate-800"
            >
              <option value="">All Hostels</option>
              {hostelOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>

            {mode === "rooms" ? (
              <>
                <select
                  value={search.BLOCKFLOOR}
                  onChange={(e) =>
                    setSearch({ ...search, BLOCKFLOOR: e.target.value })
                  }
                  className="h-7 px-2 text-[11px] border border-slate-300 rounded-lg bg-white text-slate-800"
                >
                  <option value="">All Blocks / Floors</option>
                  {blockOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search Room No..."
                    value={search.ROOMNO}
                    onChange={(e) =>
                      setSearch({ ...search, ROOMNO: e.target.value })
                    }
                    className="w-full h-7 pl-7 pr-2 text-[11px] border border-slate-300 rounded-lg"
                  />
                  <FaSearch className="absolute left-2 top-2 text-slate-400 text-xs" />
                </div>
              </>
            ) : (
              <>
                <select
                  value={search.DEPARTMENT}
                  onChange={(e) =>
                    setSearch({ ...search, DEPARTMENT: e.target.value })
                  }
                  className="h-7 px-2 text-[11px] border border-slate-300 rounded-lg bg-white text-slate-800"
                >
                  <option value="">All Departments</option>
                  {departmentOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>

                <select
                  value={search.STATE}
                  onChange={(e) =>
                    setSearch({ ...search, STATE: e.target.value })
                  }
                  className="h-7 px-2 text-[11px] border border-slate-300 rounded-lg bg-white text-slate-800"
                >
                  <option value="">All States</option>
                  {stateOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>

                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search ID Card..."
                    value={search.IDCARD}
                    onChange={(e) =>
                      setSearch({ ...search, IDCARD: e.target.value })
                    }
                    className="w-full h-7 pl-7 pr-2 text-[11px] border border-slate-300 rounded-lg"
                  />
                  <FaSearch className="absolute left-2 top-2 text-slate-400 text-xs" />
                </div>

                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search Name..."
                    value={search.FNAME}
                    onChange={(e) =>
                      setSearch({ ...search, FNAME: e.target.value })
                    }
                    className="w-full h-7 pl-7 pr-2 text-[11px] border border-slate-300 rounded-lg"
                  />
                  <FaSearch className="absolute left-2 top-2 text-slate-400 text-xs" />
                </div>
              </>
            )}
          </div>

          <button
            onClick={downloadExcel}
            className="p-0 rounded-full hover:brightness-110 transition-all"
            title="Download Excel"
          >
            <img
              src="https://cdn-icons-png.flaticon.com/512/732/732220.png"
              alt="Download Excel"
              className="w-7 h-7 rounded"
            />
          </button>
        </div>

        {/* Fixed-Height Table Container (avoids UI fluctuation) */}
        <div
          className="overflow-auto border border-slate-200 rounded-xl"
          style={{ height: "420px" }}
        >
          {mode === "rooms" ? (
            <table className="w-full border-collapse text-xs">
              <thead className="bg-slate-50 text-slate-600 sticky top-0 border-b border-slate-200">
                <tr>
                  <th className="p-2 text-left">S.No</th>
                  <th className="p-2 text-left">Hostel Name</th>
                  <th className="p-2 text-left">Block / Floor</th>
                  <th className="p-2 text-left">Room No</th>
                  <th className="p-2 text-right">Capacity</th>
                  <th className="p-2 text-right">Allocated</th>
                  <th className="p-2 text-right">Available</th>
                  <th className="p-2 text-right">Occupancy Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {currentRecords.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-2 text-slate-500">
                      {(currentPage - 1) * recordsPerPage + idx + 1}
                    </td>
                    <td className="p-2 font-medium text-slate-800">
                      {row.HOSTELNAME}
                    </td>
                    <td className="p-2 text-slate-600">{row.BLOCKFLOOR}</td>
                    <td className="p-2 font-semibold text-slate-900">
                      {row.ROOMNO}
                    </td>
                    <td className="p-2 text-right">{row.CAPACITY}</td>
                    <td className="p-2 text-right text-teal-600 font-semibold">
                      {row.ALLOCATED}
                    </td>
                    <td className="p-2 text-right text-indigo-600 font-semibold">
                      {row.AVAILABLE}
                    </td>
                    <td className="p-2 text-right font-semibold">
                      {row.OCCUPANCY_RATE}%
                    </td>
                  </tr>
                ))}
                {currentRecords.length === 0 && (
                  <tr>
                    <td colSpan={8} className="p-6 text-center text-slate-400">
                      No room records found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full border-collapse text-xs">
              <thead className="bg-slate-50 text-slate-600 sticky top-0 border-b border-slate-200">
                <tr>
                  <th className="p-2 text-left">S.No</th>
                  <th className="p-2 text-left">ID Card</th>
                  <th className="p-2 text-left">Name</th>
                  <th className="p-2 text-left">Gender</th>
                  <th className="p-2 text-left">Department</th>
                  <th className="p-2 text-left">State</th>
                  <th className="p-2 text-left">Hostel</th>
                  <th className="p-2 text-left">Block / Floor</th>
                  <th className="p-2 text-left">Room No</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {currentRecords.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-2 text-slate-500">
                      {(currentPage - 1) * recordsPerPage + idx + 1}
                    </td>
                    <td className="p-2 font-medium text-slate-700">
                      {row.IDCARD}
                    </td>
                    <td className="p-2 font-semibold text-slate-900">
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
                {currentRecords.length === 0 && (
                  <tr>
                    <td colSpan={9} className="p-6 text-center text-slate-400">
                      No employee records found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        <div className="flex justify-end items-center mt-2 space-x-2 text-[11px] h-7">
          {totalPages > 1 && (
            <>
              <button
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
                className={`p-1.5 rounded ${
                  currentPage === 1
                    ? "text-slate-300 cursor-not-allowed"
                    : "text-indigo-600 hover:bg-slate-100"
                }`}
              >
                <FaStepBackward size={13} />
              </button>
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className={`p-1.5 rounded ${
                  currentPage === 1
                    ? "text-slate-300 cursor-not-allowed"
                    : "text-indigo-600 hover:bg-slate-100"
                }`}
              >
                <FaChevronLeft size={13} />
              </button>
              <span className="text-xs font-semibold px-2">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(p + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className={`p-1.5 rounded ${
                  currentPage === totalPages
                    ? "text-slate-300 cursor-not-allowed"
                    : "text-indigo-600 hover:bg-slate-100"
                }`}
              >
                <FaChevronRight size={13} />
              </button>
              <button
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage === totalPages}
                className={`p-1.5 rounded ${
                  currentPage === totalPages
                    ? "text-slate-300 cursor-not-allowed"
                    : "text-indigo-600 hover:bg-slate-100"
                }`}
              >
                <FaStepForward size={13} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default HostelDetailsModal;
