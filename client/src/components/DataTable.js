import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Download, FileSpreadsheet, FileDown, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import * as XLSX from 'xlsx';
// import MetricSelector from './Tryouts/MetricSelector';
import MenuOptionSelector from './MenuOptionSelectorOld'

const DataTable = ({ onFetchData, selectedOption,handleSendMessage }) => {
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [showGraph, setShowGraph] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [metadata, setMetadata] = useState({
    machines: [],
    shifts: [],
    lines: []
  });
  const handleQueryGenerated = (query) => {
    // Pass the query up to parent component or handle it here
    console.log('Query received in DataTable:', query);
    handleSendMessage(query);
    // You can either handle the query here or pass it up to the parent
    // onQueryGenerated(query);
  };

  useEffect(() => {
    if (selectedOption) {
      fetchData(selectedOption);
    }
  }, [selectedOption]);

  
const fetchData = async (option) => {
  setLoading(true);

  try {
    let url = "";
    // Map options to URLs
    switch (option) {
      case "Production": url = "http://localhost:5000/production_data"; break;
      case "Machines":   url = "http://localhost:5000/machine"; break;
      case "Logs":       url = "http://localhost:5000/line"; break;
      case "Reminders":  url = "http://localhost:5000/shift"; break;
      case "help":       url = "http://localhost:5000/help"; break;
      default:
        setTableData([]);
        setLoading(false);
        return;
    }

    const response = await fetch(url);

    // --- FIX STARTS HERE ---
    if (!response.ok) {
        // This catches the 500 error and prevents the "Unexpected token S" crash
        const errorText = await response.text();
        throw new Error(`Server Error (${response.status}): ${errorText.substring(0, 100)}`);
    }
    // --- FIX ENDS HERE ---

    const data = await response.json();

    // Map the data based on the option
    let mappedData = [];
    switch (option) {
      case "Production":
        mappedData = data.map(item => ({
          Date: item.createdDate,
          Target: item.target,
          OEE: item.oee,
          TotalIdleTime: item.totalIdleTime
        }));
        break;
   case "Machines":
  // We use the JSON you provided: [{"MachineId":"MC1","Name":"A-1...", ...}]
  mappedData = data.map(item => ({
    "Machine ID": item.MachineId || item.machineId || "N/A",
    "Name": item.Name || item.name || "N/A",
    "Line": item.LineId || item.lineId || "N/A",
    "Plant": item.Plant || item.plant || "N/A",
    "Status": (item.Active ?? item.active) ? "Active" : "Inactive"
  }));
  setTableData(mappedData); // Ensure this line exists to update the UI
  break;
      case "Logs":
        mappedData = data.map(item => ({
          line_id: item.line_id,
          name: item.name,
          Active: item.active
        }));
        break;
     case "Reminders":
    console.log("Raw Shift Data:", data); // Check your F12 console for this!
    mappedData = data.map(item => ({
        "Name": item.Name || item.name || "N/A",
        "Group": item.GroupName || item.groupName || "N/A",
        "Start Time": item.StartTime || item.startTime || "N/A",
        "End Time": item.EndTime || item.endTime || "N/A"
    }));
    break;
      case "help":
        mappedData = data.map(item => ({
          topic: item.topic,
          description: item.description
        }));
        break;
    }

    setTableData(mappedData);

    if (onFetchData) {
      onFetchData();
    }
  } catch (error) {
    console.error("Error fetching data:", error);
    setTableData([]); // Clear table so it doesn't show old data on error
  } finally {
    setLoading(false);
  }
};

  const exportToCSV = () => {
    const headers = Object.keys(tableData[0]).join(',');
    const rows = tableData.map(row => 
      Object.values(row).map(value => 
        typeof value === 'string' ? `"${value}"` : value
      ).join(',')
    );
    
    const csvContent = [headers, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedOption}_data.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(tableData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data");
    XLSX.writeFile(workbook, `${selectedOption}_data.xlsx`);
  };

  const displayData = showAll ? tableData : tableData.slice(0, 5);

  return (
    <div className="w-full p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">{selectedOption} Data</h2>
        <div className="flex gap-2">          
          <button
            onClick={() => setShowTable(!showTable)}
            className="px-3 py-2 border rounded hover:bg-gray-50 text-sm font-serif"
          >
            {showTable ? "Hide Data" : "Show Data"}
          </button>
          <button
            onClick={() => setShowGraph(!showGraph)}
            className="px-3 py-2 border rounded hover:bg-gray-50 text-sm font-serif"
          >
            {showGraph ? "Hide Graph" : "Show Graph"}
          </button>
          <button 
            onClick={exportToCSV}
            className="flex items-center gap-1 px-3 py-2 border rounded hover:bg-gray-50 text-sm font-serif"
          >
            <FileDown className="h-4 w-4" />
            CSV
          </button>
          <button 
            onClick={exportToExcel}
            className="flex items-center gap-1 px-3 py-2 border rounded hover:bg-gray-50 text-sm font-serif"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Excel
          </button>
        </div>
        
      </div>
      {/* <MetricSelector onQueryGenerated={handleQueryGenerated} /> */}
      {/* <MenuMetricSelector onQueryGenerated={(query) => {
        console.log(query);
        // Handle the generated query
      }} /> */}
      {/* <MenuOptionSelector 
        menuType={selectedOption}// or "Machines", "Logs", "Reminders"
        onQueryGenerated={(query) => {
          console.log(query);
          // Handle the generated query
        }} 
      /> */}
      <MenuOptionSelector 
        menuType="Production"
        metadata={metadata}
        onQueryGenerated={handleQueryGenerated}
      />
      {showGraph && (
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={tableData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="Date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="Target" stroke="#8884d8" />
            <Line type="monotone" dataKey="OEE" stroke="#82ca9d" />
          </LineChart>
        </ResponsiveContainer>
      )}

      {showTable && (
        <div className="relative">
          {loading ? (
            <div className="flex justify-center items-center p-8">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : (
            <div className="overflow-x-auto border rounded">
              <table className="w-full min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    {displayData.length > 0 && Object.keys(displayData[0]).map((header) => (
                      <th key={header} className="px-4 py-3 text-left text-sm font-medium text-gray-900">
                        {header.charAt(0).toUpperCase() + header.slice(1).replace(/_/g, ' ')}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {displayData.map((row, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      {Object.values(row).map((value, i) => (
                        <td key={i} className="px-4 py-3 text-sm text-gray-900">
                          {value}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DataTable;