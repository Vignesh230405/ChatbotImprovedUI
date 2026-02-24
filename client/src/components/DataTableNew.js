import React, { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, BarChart, Bar
} from 'recharts';
import { Loader2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import MenuOptionSelector from './MenuOptionSelector';
import { FiTable, FiBarChart, FiFileText, FiFile } from "react-icons/fi";

const DataTableNew = ({ onFetchData, selectedOption, handleSendMessage }) => {

  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showGraph, setShowGraph] = useState(false);
  const [showTable, setShowTable] = useState(false);

  const [metadata, setMetadata] = useState({
    machines: [],
    shifts: [],
    lines: []
  });

  // ✅ FETCH METADATA (FIXED)
 const fetchMetadata = async () => {
    try {
        const [machinesRes, shiftsRes, linesRes] = await Promise.all([
            fetch("http://localhost:5000/machine"),
            fetch("http://localhost:5000/shift"),
            fetch("http://localhost:5000/line")
        ]);

        const machineData = await machinesRes.json();
        const shiftData = await shiftsRes.json();
        const lineData = await linesRes.json();

        const formattedMetadata = {
            // Mapping Machines with PascalCase and camelCase fallbacks
            machines: Array.isArray(machineData) ? machineData.map(m => ({
                id: m.MachineId || m.machineId || m.id,
                name: m.Name || m.name || "N/A",
                line: m.LineId || m.lineId || m.line || "N/A",
                plant: m.Plant || m.plant || "N/A",
                active: m.Active ?? m.active ?? false
            })) : [],

            // Mapping Shifts
            shifts: Array.isArray(shiftData) ? shiftData.map(s => ({
                id: s.Id || s.id,
                name: s.Name || s.name || "N/A",
                startTime: s.StartTime || s.startTime || "N/A",
                endTime: s.EndTime || s.endTime || "N/A",
                active: s.Active ?? s.active ?? false
            })) : [],

            // Mapping Lines
            lines: Array.isArray(lineData) ? lineData.map(l => ({
                id: l.LineId || l.lineId || l.id || l.line_id,
                name: l.Name || l.name || l.line_id || "N/A",
                plant: l.Plant || l.plant || "N/A",
                active: l.Active ?? l.active ?? false
            })) : []
        };

        console.log("Formatted Metadata Ready:", formattedMetadata);
        setMetadata(formattedMetadata);

    } catch (error) {
        console.error("Error fetching metadata:", error);
        setMetadata({ machines: [], shifts: [], lines: [] });
    }
};

useEffect(() => {
    if (selectedOption) {
        // Fetch metadata first, then fetch the specific category data
        fetchMetadata().then(() => fetchData(selectedOption));
    }
}, [selectedOption]);

  // ✅ FETCH TABLE DATA (UNCHANGED LOGIC)
 const fetchData = async (option) => {
    setLoading(true);
    try {
        let endpoint;
        let transformFunction;

        switch (option) {
            case "Production":
                endpoint = "production_data";
                transformFunction = data =>
                    data.map(item => ({
                        // Matching PascalCase from your API
                        machineId: item.MachineName || item.machineName,
                        lineId: item.Line || item.line,
                        shiftId: item.Shift || item.shift,
                        OEE: item.Oee || item.oee, // API sends 'Oee'
                        TotalIdleTime: item.TotalIdleTime || item.totalIdleTime
                    }))
                    .sort((a, b) => (b.OEE || 0) - (a.OEE || 0))
                    .slice(0, 5);
                break;

            case "Machine":
                endpoint = "production_data";
                transformFunction = (data) =>
                    data.map(item => ({
                        machineId: item.MachineName || item.machineName,
                        lineId: item.Line || item.line,
                        shiftId: item.Shift || item.shift,
                        Plant: item.Plant || item.plant,
                        ProductionTime: item.ProductionTime || item.productionTime || 0
                    }))
                    .sort((a, b) => (b.ProductionTime || 0) - (a.ProductionTime || 0))
                    .slice(0, 5);
                break;

            case "Log":
                endpoint = "log"; // Verify if endpoint is 'log' or 'production_log'
                transformFunction = data =>
                    data.map(item => ({
                        // Matches your DB: LogType, LogDescription, LogStatus
                        LogType: item.LogType || item.logType,
                        LogDesc: item.LogDescription || item.logDescription,
                        LogStatus: item.LogStatus || item.logStatus
                    }));
                break;

            case "Reminder":
                endpoint = "reminder";
                transformFunction = (data) =>
                    data.map(item => ({
                        RemId: item.RemID || item.remId,
                        RemDate: item.RemDate || item.remDate,
                        RemDesc: item.RemDesc || item.remDesc,
                        status: item.Status || item.status
                    }));
                break;

            default:
                setTableData([]);
                setLoading(false);
                return;
        }

        const response = await fetch(`http://localhost:5000/${endpoint}`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const rawData = await response.json();
        
        // Final protection: ensure rawData is an array
        const dataArray = Array.isArray(rawData) ? rawData : [];
        const processedData = transformFunction(dataArray);

        setTableData(processedData);
        if (onFetchData) onFetchData();

    } catch (error) {
        console.error("Error fetching data:", error);
        setTableData([]);
    } finally {
        setLoading(false);
    }
};

  // ✅ EXPORTS
  const exportToCSV = () => {
    const headers = Object.keys(tableData[0]).join(',');
    const rows = tableData.map(row =>
      Object.values(row).map(v => typeof v === 'string' ? `"${v}"` : v).join(',')
    );

    const blob = new Blob([[headers, ...rows].join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedOption}.csv`;
    a.click();
  };

  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(tableData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data");
    XLSX.writeFile(wb, `${selectedOption}.xlsx`);
  };

  const handleQueryGenerated = query => handleSendMessage(query);

  return (
    <div className="w-full p-0.5 overflow-auto">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-blue font-semibold">{selectedOption?.toUpperCase()}</h2>

        <div className="flex gap-2">

          <div onClick={() => setShowTable(!showTable)} className="icon-btn"><FiTable /></div>
          <div onClick={() => setShowGraph(!showGraph)} className="icon-btn"><FiBarChart /></div>
          <div onClick={exportToCSV} className="icon-btn"><FiFileText /></div>
          <div onClick={exportToExcel} className="icon-btn"><FiFile /></div>

        </div>
      </div>

      {/* FILTERS */}
      <MenuOptionSelector
        menuType={selectedOption}
        metadata={metadata}
        onQueryGenerated={handleQueryGenerated}
      />

      {/* GRAPH */}
      {showGraph && (
        <ResponsiveContainer width="100%" height={150}>
          {selectedOption === "Production" && (
            <LineChart data={tableData}>
              <XAxis dataKey="machineId" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="OEE" stroke="#E9967A" />
            </LineChart>
          )}

          {selectedOption === "Machine" && (
            <BarChart data={tableData}>
              <XAxis dataKey="machineId" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="ProductionTime" fill="#E9967A" />
            </BarChart>
          )}
        </ResponsiveContainer>
      )}

      {/* TABLE */}
      {showTable && (
        <div className="overflow-x-auto border rounded-md shadow-md bg-white">

          {loading ? (
            <div className="flex justify-center p-8">
              <Loader2 className="animate-spin" />
            </div>
          ) : (
            <table className="w-full border-collapse">

              <thead className="bg-cyan-800 text-white">
                <tr>
                  {tableData[0] && Object.keys(tableData[0]).map(h => (
                    <th key={h} className="px-2 py-1">{h}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {tableData.map((row, i) => (
                  <tr key={i} className="odd:bg-gray-50">
                    {Object.values(row).map((v, idx) => (
                      <td key={idx} className="px-2 py-1">{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>

            </table>
          )}

        </div>
      )}
    </div>
  );
};

export default DataTableNew;