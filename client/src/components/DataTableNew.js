import React, { useState, useEffect } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
    ResponsiveContainer, BarChart, Bar
} from 'recharts';
import { Loader2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import MenuOptionSelector from './MenuOptionSelector';
import { FiTable, FiBarChart2, FiFileText, FiFile } from "react-icons/fi";

const DataTableNew = ({ onFetchData, selectedOption, handleSendMessage }) => {

    const [tableData, setTableData]   = useState([]);
    const [loading, setLoading]       = useState(false);
    const [showGraph, setShowGraph]   = useState(false);
    const [showTable, setShowTable]   = useState(false);
    const [metadata, setMetadata]     = useState({ machines: [], shifts: [], lines: [] });
    const [selectedMachine, setSelectedMachine] = useState(null);

    const fetchMongoMetric = async (params) => {
    try {
        const queryParams = { metric: params.metric };
        if (params.startDate) queryParams.startDate = params.startDate;
        if (params.endDate)   queryParams.endDate   = params.endDate;
        if (params.line)      queryParams.line      = params.line;
        if (params.machine)   queryParams.machine   = params.machine;
        if (params.shift)     queryParams.shift     = params.shift;

        const query = new URLSearchParams(queryParams);
        const res = await fetch(`http://localhost:5000/api/machine/metric?${query}`);
        if (!res.ok) return null;

        const data = await res.json();

        // ✅ API returns raw scalar (number/string/bool) directly — NOT { value: X }
        if (data === null || data === undefined) return "N/A";

        // Handle boolean status
        if (typeof data === "boolean")
            return data ? "Running ✅" : "Stopped 🔴";

        // Handle string status
        if (typeof data === "string") {
            if (data.toLowerCase() === "running") return "Running ✅";
            if (data.toLowerCase() === "stopped") return "Stopped 🔴";
            return data;
        }

        // Handle number (idletime, cycletime, etc.)
        return data;

    } catch (err) {
        console.error("Mongo fetch error:", err);
        return null;
    }
};

    const fetchMetadata = async () => {
        try {
            const [mRes, sRes, lRes] = await Promise.all([
                fetch("http://localhost:5000/machine"),
                fetch("http://localhost:5000/shift"),
                fetch("http://localhost:5000/line"),
            ]);

            const mData = await mRes.json();
            const sData = await sRes.json();
            const lData = await lRes.json();

            setMetadata({
                machines: Array.isArray(mData) ? mData.map(m => ({
                    id:     m.MachineId || m.machineId || m.id,
                    name:   m.Name     || m.name     || "N/A",
                    line:   m.LineId   || m.lineId   || m.line  || "N/A",
                    plant:  m.Plant    || m.plant    || "N/A",
                    active: m.Active   ?? m.active   ?? false,
                })) : [],

                shifts: Array.isArray(sData) ? sData.map(s => ({
                    id:        s.Id        || s.id,
                    name:      s.Name      || s.name      || "N/A",
                    startTime: s.StartTime || s.startTime || "N/A",
                    endTime:   s.EndTime   || s.endTime   || "N/A",
                    active:    s.Active    ?? s.active    ?? false,
                })) : [],

                lines: Array.isArray(lData) ? lData.map(l => ({
                    id:     l.LineId || l.lineId || l.id || l.line_id,
                    name:   l.Name   || l.name   || l.line_id || "N/A",
                    plant:  l.Plant  || l.plant  || "N/A",
                    active: l.Active ?? l.active ?? false,
                })) : [],
            });

        } catch (err) {
            console.error("Metadata fetch error:", err);
            setMetadata({ machines: [], shifts: [], lines: [] });
        }
    };

    useEffect(() => {
        if (selectedOption) fetchMetadata().then(() => fetchData(selectedOption));
    }, [selectedOption]);

    const fetchData = async (option) => {
        setLoading(true);
        try {
            let endpoint, transform;

            switch (option) {
                case "Production":
                    endpoint  = "production_data";
                    transform = d => d.map(i => ({
                        Machine:  i.MachineName     || i.machineName     || "—",
                        Line:     i.Line            || i.line            || "—",
                        Shift:    i.Shift           || i.shift           || "—",
                        OEE:      i.Oee             || i.oee             || 0,
                        IdleTime: i.TotalIdleTime   || i.totalIdleTime   || 0,
                    })).sort((a, b) => (b.OEE || 0) - (a.OEE || 0)).slice(0, 5);
                    break;

                case "Machine":
                    if (selectedMachine === "mbeat") return;
                    endpoint  = "production_data";
                    transform = d => d.map(i => ({
                        Machine:  i.MachineName     || i.machineName     || "—",
                        Line:     i.Line            || i.line            || "—",
                        Shift:    i.Shift           || i.shift           || "—",
                        Plant:    i.Plant           || i.plant           || "—",
                        ProdTime: i.ProductionTime  || i.productionTime  || 0,
                    })).sort((a, b) => (b.ProdTime || 0) - (a.ProdTime || 0)).slice(0, 5);
                    break;

                case "Log":
                    endpoint  = "log";
                    transform = d => d.map(i => ({
                        Type:   i.LogType        || i.logType        || "—",
                        Desc:   i.LogDescription || i.logDescription || "—",
                        Status: i.LogStatus      || i.logStatus      || "—",
                    }));
                    break;

                case "Reminder":
                    endpoint  = "reminder";
                    transform = d => d.map(i => ({
                        ID:     i.RemID   || i.remId   || "—",
                        Date:   i.RemDate || i.remDate || "—",
                        Desc:   i.RemDesc || i.remDesc || "—",
                        Status: i.Status  || i.status  || "—",
                    }));
                    break;

                default:
                    setTableData([]);
                    setLoading(false);
                    return;
            }

            const res = await fetch(`http://localhost:5000/${endpoint}`);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const raw = await res.json();
            setTableData(transform(Array.isArray(raw) ? raw : []));
            if (onFetchData) onFetchData();

        } catch (err) {
            console.error("Data fetch error:", err);
            setTableData([]);
        } finally {
            setLoading(false);
        }
    };

    // Fetch all Mongo machine metrics (for M-Beat table view)
    const fetchMongoMetrics = async () => {
    setLoading(true);

    try {
        const res = await fetch("http://localhost:5000/api/machine/allmetrics");

        if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
        }

        let data = await res.json();

        // 🔥 HANDLE BOTH CASES:
        // 1. API returns array
        // 2. API returns { value: [...] }
        if (data?.value) {
            data = data.value;
        }

        // ✅ Ensure it's always an array
        if (!Array.isArray(data)) {
            console.error("Unexpected API response:", data);
            setTableData([]);
            return;
        }

        const formatted = data.map((item) => ({
            CycleTime: item?.cycleTime ?? 0,
            DownTime: item?.downTime ?? 0,
            ScheduledDowntime: item?.scheduledDowntime ?? 0,
            IdleTime: item?.totalIdleTime ?? 0,
            AvailableTime: item?.availableTime ?? 0,
            ProductionTime: item?.productionTime ?? 0,
            PartsPerCycle: item?.parts_percycle ?? 0,

            // ✅ Safe status handling
            Status:
                typeof item?.status === "boolean"
                    ? item.status
                        ? "Running"
                        : "Stopped"
                    : item?.status || "Unknown",
        }));

        console.log("✅ Mongo Metrics:", formatted);

        setTableData(formatted);

    } catch (err) {
        console.error("❌ Mongo fetch error:", err);
        setTableData([]);
    } finally {
        setLoading(false);
    }
};

    const exportToCSV = () => {
        if (!tableData.length) return;
        const h = Object.keys(tableData[0]).join(',');
        const r = tableData.map(row =>
            Object.values(row).map(v => typeof v === 'string' ? `"${v}"` : v).join(',')
        );
        const blob = new Blob([[h, ...r].join('\n')], { type: 'text/csv' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${selectedOption}.csv`;
        a.click();
    };

    const exportToExcel = () => {
        if (!tableData.length) return;
        const ws = XLSX.utils.json_to_sheet(tableData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Data");
        XLSX.writeFile(wb, `${selectedOption}.xlsx`);
    };

    const iconBtn = (active) => ({
        width: 32, height: 32,
        borderRadius: 8,
        border: `1px solid ${active ? '#00d9b8' : 'rgba(0,217,184,0.22)'}`,
        background: active ? 'rgba(0,217,184,0.18)' : 'rgba(0,0,0,0.04)',
        color: active ? '#00d9b8' : '#555',
        cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all 0.18s',
        fontSize: 15,
    });

    return (
        <div style={{ fontFamily: "'DM Sans', sans-serif", width: '100%' }}>

            {/* Header */}
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10, padding:'2px 0' }}>

                <div style={{ fontFamily:"'Rajdhani',sans-serif", fontWeight:700, fontSize:16, color:'#1a1a1a', letterSpacing:2, textTransform:'uppercase', display:'flex', alignItems:'center', gap:8 }}>
                    <div style={{ width:4, height:18, background:'#00d9b8', borderRadius:3 }} />
                    {selectedOption}

                    {selectedOption === "Machine" && (
                        <button
                            onClick={() => setSelectedMachine(prev => prev === "mbeat" ? null : "mbeat")}
                            style={{
                                marginLeft: 10, padding: "4px 12px",
                                borderRadius: 14,
                                border: "1px solid #00d9b8",
                                background: selectedMachine === "mbeat" ? "#00d9b8" : "transparent",
                                color: selectedMachine === "mbeat" ? "#000" : "#00d9b8",
                                cursor: "pointer", fontSize: 12, fontWeight: 600,
                            }}
                        >M-Beat</button>
                    )}
                </div>

                <div style={{ display:'flex', gap:6 }}>
                    {[
                        { icon:<FiTable size={15}/>,    fn: () => setShowTable(!showTable),  active: showTable  },
                        { icon:<FiBarChart2 size={15}/>, fn: () => setShowGraph(!showGraph), active: showGraph  },
                        { icon:<FiFileText size={15}/>,  fn: exportToCSV,                   active: false },
                        { icon:<FiFile size={15}/>,      fn: exportToExcel,                 active: false },
                    ].map((b, i) => (
                        <button key={i} className="inx-icon-btn" onClick={b.fn} style={iconBtn(b.active)}>
                            {b.icon}
                        </button>
                    ))}
                </div>
            </div>

            {/* Only show filters when M-Beat is active (for Machine) or for all other menus */}
            {(selectedOption !== "Machine" || selectedMachine === "mbeat") && (
                <MenuOptionSelector
                    menuType={selectedOption}
                    metadata={metadata}
                    // ✅ STEP 2 — Receive params object, call API directly, send result to chat
                 onQueryGenerated={async (params) => {

    // ── Label map ──────────────────────────────────────────────
  const metricLabels = {
    cycletime:         "Cycle Time",
    actualdowntime:    "Down Time",            // ✅ not "downtime"
    scheduleddowntime: "Scheduled Downtime",
    idletime:          "Idle Time",
    availabletime:     "Available Time",
    productiontime:    "Production Time",
    partspercycle:     "Parts Per Cycle",
    machinestatus:     "Machine Status",       // ✅ not "status"
};

    // ── Mongo field map (matches MachineMongoModel exactly) ────
    const metricKeyMap = {
        cycletime:         "cycleTime",
        downtime:          "downTime",
        actualdowntime:    "downTime",
        scheduleddowntime: "scheduledDowntime",
        idletime:          "totalIdleTime",
        availabletime:     "availableTime",
        productiontime:    "productionTime",
        partspercycle:     "parts_percycle",
        status:            "status",
        machinestatus:     "status",
    };

    // ── Context string (for both user + bot messages) ──────────
    const contextText = [
        params.line    && `line ${params.line}`,
        params.machine && `machine ${params.machine}`,
        params.shift   && `shift ${params.shift}`,
        params.startDate && params.endDate && `from ${params.startDate} to ${params.endDate}`,
    ].filter(Boolean).join(" ");

    const label = metricLabels[params.metric];

    // ── STEP 1: User message ───────────────────────────────────
    handleSendMessage({
        type: "user",
        text: `${label} ${contextText}`.trim(),
    });

    // ── STEP 2: Fetch from API ─────────────────────────────────
   const rawData = await fetchMongoMetric(params);
   console.log("metric:", params.metric, "| label:", metricLabels[params.metric], "| value:", rawData);


    // ── STEP 3: Extract correct field from response ────────────
    let displayValue = "N/A";

    if (rawData !== null && rawData !== undefined) {
        const mongoKey = metricKeyMap[params.metric];

        if (mongoKey && rawData[mongoKey] !== undefined) {
            const raw = rawData[mongoKey];

            // Boolean status → human readable
            if (mongoKey === "status") {
                displayValue = typeof raw === "boolean"
                    ? raw ? "Running ✅" : "Stopped 🔴"
                    : raw;
            } else {
                displayValue = raw;
            }
        } else if (typeof rawData !== "object") {
            // API returned a scalar directly
            displayValue = rawData;
        }
    }

    // ── STEP 4: Build bot message ──────────────────────────────
   // ── STEP 3: Build bot message (value is already extracted) ──
const message = label
    ? `${label} ${contextText} is <b>${rawData ?? "N/A"}</b>`.trim()
    : `No data found for: <b>${params.metric}</b>`;

    // ── STEP 5: Bot message ────────────────────────────────────
    handleSendMessage({
        type: "bot",
        text: message,
    });
}}
                />
            )}

            {/* Graph */}
            {showGraph && (
                <div style={{ background:'#fff', borderRadius:10, border:'1px solid #e8eaee', padding:10, marginBottom:10, boxShadow:'0 2px 10px rgba(0,0,0,0.06)' }}>
                    <ResponsiveContainer width="100%" height={150}>
                        {selectedOption === "Production" ? (
                            <LineChart data={tableData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
                                <XAxis dataKey="Machine"/>
                                <YAxis/>
                                <Tooltip/>
                                <Legend/>
                                <Line type="monotone" dataKey="OEE" stroke="#00d9b8" strokeWidth={2}/>
                            </LineChart>
                        ) : (
                            <BarChart data={tableData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
                                <XAxis dataKey="Machine"/>
                                <YAxis/>
                                <Tooltip/>
                                <Legend/>
                                <Bar dataKey="ProdTime" fill="#00d9b8"/>
                            </BarChart>
                        )}
                    </ResponsiveContainer>
                </div>
            )}

            {/* Table */}
            {showTable && (
                <div style={{ borderRadius:10, overflow:'hidden', border:'1px solid #e0e3e8', boxShadow:'0 3px 14px rgba(0,0,0,0.08)', background:'#fff' }}>
                    {loading ? (
                        <div style={{ display:'flex', justifyContent:'center', alignItems:'center', padding:28 }}>
                            <Loader2 size={24}/>
                        </div>
                    ) : tableData.length === 0 ? (
                        <div style={{ textAlign:'center', padding:24 }}>No data available</div>
                    ) : (
                        <table style={{ width:'100%', borderCollapse:'collapse' }}>
                            <thead>
                                <tr>
                                    {Object.keys(tableData[0]).map(h => <th key={h}>{h}</th>)}
                                </tr>
                            </thead>
                            <tbody>
                                {tableData.map((row, i) => (
                                    <tr key={i}>
                                        {Object.values(row).map((v, j) => <td key={j}>{v ?? '—'}</td>)}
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