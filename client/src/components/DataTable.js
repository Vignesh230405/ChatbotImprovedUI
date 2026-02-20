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
      switch (option) {
        case "Production":
          const prodResponse = await fetch("http://localhost:5000/production_data");
          const prodData = await prodResponse.json();
          const prodTableData = prodData.map(item => ({
            Date: item.createdDate,
            Target: item.target,
            OEE: item.oee,
            TotalIdleTime: item.totalIdleTime
          }));
          setTableData(prodTableData);
          break;

        case "Machines":
          const machineResponse = await fetch("http://localhost:5000/machine");
          const machineData = await machineResponse.json();
          const machineTableData = machineData.map(item => ({
            machine_id: item.machine_id,
            Plant: item.plant,
            Line: item.line,
            active: item.active
          }));
          setTableData(machineTableData);
          break;

        case "Logs":
          const lineResponse = await fetch("http://localhost:5000/line");
          const lineData = await lineResponse.json();
          const lineTableData = lineData.map(item => ({
            line_id: item.line_id,
            name: item.name,
            Active: item.active
          }));
          setTableData(lineTableData);
          break;

        case "Reminders":
          const shiftResponse = await fetch("http://localhost:5000/shift");
          const shiftData = await shiftResponse.json();
          const shiftTableData = shiftData.map(item => ({
            shift_id: item.shift_id,
            start_time: item.startTime,
            end_time: item.endTime,
            active: item.active
          }));
          setTableData(shiftTableData);
          break;

        case "help":
          const helpResponse = await fetch("http://localhost:5000/help");
          const helpData = await helpResponse.json();
          const helpTableData = helpData.map(item => ({
            topic: item.topic,
            description: item.description
          }));
          setTableData(helpTableData);
          break;
        
        
        
        default:
          setTableData([]);
          break;
      }
      if (onFetchData) {
        onFetchData();
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      setTableData([]);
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