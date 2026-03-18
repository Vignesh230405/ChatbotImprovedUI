import React, { useState, useEffect } from "react";

const MenuOptionSelector = ({
    menuType,
    onQueryGenerated,
    metadata = { machines: [], shifts: [], lines: [] }
}) => {
    const [selectedSubMenu, setSelectedSubMenu] = useState("");
    const [showInputSection, setShowInputSection] = useState(true);
    const [logs, setLogs] = useState([]);

    const [inputData, setInputData] = useState({
        startDate:"", endDate:"", line:"", machine:"", shift:"",
        LogType:"Bug", LogStatus:"Open", RaisedOn:"",
        reminderDate:"", reminderText:"",
    });

    useEffect(() => { setSelectedSubMenu(""); resetInputs(); }, [menuType]);

    const resetInputs = () => setInputData({
        startDate:"", endDate:"", line:"", machine:"", shift:"",
        LogType:"Bug", LogStatus:"Open", RaisedOn:"",
        reminderDate:"", reminderText:"",
    });

    const handleChange = e => setInputData(p => ({ ...p, [e.target.name]: e.target.value }));

    // ✅ STATIC VALUES FOR MACHINE MENU
    const STATIC_LINES = Array.from({ length: 9 }, (_, i) => ({
        id: `LN${i + 1}`,
        name: `LN${i + 1}`
    }));

    const STATIC_MACHINES = Array.from({ length: 26 }, (_, i) => ({
        id: `MC${i + 1}`,
        name: `MC${i + 1}`
    }));

    const STATIC_SHIFTS = ["SH2", "SH3", "SH4"].map(s => ({
        id: s,
        name: s
    }));

    // ✅ OVERRIDE METADATA FOR MACHINE MENU
    const linesData    = menuType === "Machine" ? STATIC_LINES    : metadata.lines;
    const machinesData = menuType === "Machine" ? STATIC_MACHINES : metadata.machines;
    const shiftsData   = menuType === "Machine" ? STATIC_SHIFTS   : metadata.shifts;

    const menuConfig = {
        Production: {
            options: ["OEE", "PRODUCTION COUNT", "TARGET COUNT", "REJECTION COUNT"],
            fields:  ["startDate", "endDate", "line", "machine", "shift"],
        },
        Machine: {
            options: [
                "CycleTime", "DownTime", "ScheduledDowntime", "IdleTime",
                "AvailableTime", "ProductionTime", "PartsPerCycle", "Status"
            ],
            fields: ["startDate", "endDate", "line", "machine", "shift"],
        },
        Log: {
            options: ["CREATE 🎫", "VIEW 🎫", "UPDATE 🎫"],
            fields:  ["LogType", "RaisedOn", "LogStatus"],
        },
        Reminder: {
            options: ["ADD ⏰"],
            fields:  ["reminderDate", "reminderText"],
        },
    };

    if (!menuConfig[menuType]) return null;
const handleSubmit = async () => {

    if (menuType === "Log" && selectedSubMenu.includes("CREATE")) {
        const res = await fetch("http://localhost:5000/log", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                LogType: inputData.LogType,
                RaisedOn: inputData.RaisedOn,
                LogStatus: inputData.LogStatus,
            }),
        });

        if (res.ok) {
            setLogs([{ ...inputData }]);
            alert("Ticket created!");
        }
        return;
    }

    if (!selectedSubMenu) return;

const metricMap = {
    CycleTime:         "cycletime",
    DownTime:          "actualdowntime",       // ✅ not "downtime"
    ScheduledDowntime: "scheduleddowntime",
    IdleTime:          "idletime",
    AvailableTime:     "availabletime",
    ProductionTime:    "productiontime",
    PartsPerCycle:     "partspercycle",
    Status:            "machinestatus",        // ✅ not "status"
};
    const metric = metricMap[selectedSubMenu];

    // ✅ 👉 ADD DEBUG HERE
    console.log("Sending params:", {
        metric,
        startDate: inputData.startDate,
        endDate: inputData.endDate,
        line: inputData.line,
        machine: inputData.machine,
        shift: inputData.shift
    });

   onQueryGenerated({
    metric: metricMap[selectedSubMenu] || selectedSubMenu.toLowerCase(),
    startDate: inputData.startDate,
    endDate: inputData.endDate,
    line: inputData.line,
    machine: inputData.machine,
    shift: inputData.shift
});

    setShowInputSection(false);
};
   
   

    const fields = menuConfig[menuType]?.fields || [];

    /* shared styles */
    const inp = {
        border: '1px solid rgba(0,217,184,0.28)',
        borderRadius: 8, padding: '8px 12px',
        fontSize: 13, color: '#111',
        background: '#fff', width: '100%', outline: 'none',
        fontFamily: "'DM Sans',sans-serif",
        transition: 'border-color 0.2s, box-shadow 0.2s',
    };
    const lbl = {
        display: 'block', fontSize: 11, fontWeight: 700,
        color: '#444', letterSpacing: 1,
        textTransform: 'uppercase', marginBottom: 4,
        fontFamily: "'Rajdhani',sans-serif",
    };

    return (
        <div style={{ marginBottom: 10, fontFamily: "'DM Sans',sans-serif" }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@600;700&family=DM+Sans:wght@400;500;600&display=swap');
                .inx-chip { transition: all 0.18s; cursor: pointer; }
                .inx-chip:hover { border-color: #00d9b8 !important; color: #00d9b8 !important; background: rgba(0,217,184,0.1) !important; }
                .inx-chip-active { background: rgba(0,217,184,0.18) !important; color: #007a66 !important; border-color: #00d9b8 !important; font-weight: 700; }
                .inx-filter-inp:focus { border-color: #00d9b8 !important; box-shadow: 0 0 0 3px rgba(0,217,184,0.14); }
                .inx-submit-btn { transition: all 0.2s; }
                .inx-submit-btn:hover { background: #00b89c !important; transform: translateY(-1px); box-shadow: 0 6px 18px rgba(0,217,184,0.5) !important; }
            `}</style>

            {/* Sub-menu chips */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
                {menuConfig[menuType].options.map(opt => (
                    <button
                        key={opt}
                        className={`inx-chip ${selectedSubMenu === opt ? 'inx-chip-active' : ''}`}
                        onClick={() => { setSelectedSubMenu(opt); setShowInputSection(true); resetInputs(); }}
                        style={{
                            padding: '5px 13px',
                            border: `1px solid ${selectedSubMenu === opt ? '#00d9b8' : 'rgba(0,0,0,0.2)'}`,
                            borderRadius: 22,
                            fontSize: 12, fontWeight: 600,
                            letterSpacing: '0.6px',
                            background: selectedSubMenu === opt ? 'rgba(0,217,184,0.18)' : '#f0f2f5',
                            color: selectedSubMenu === opt ? '#007a66' : '#333',
                            fontFamily: "'Rajdhani',sans-serif",
                        }}
                    >{opt}</button>
                ))}
            </div>

            {/* Filter panel */}
            {selectedSubMenu && showInputSection && (
                <div style={{
                    padding: '14px 16px',
                    border: '1px solid rgba(0,217,184,0.22)',
                    borderRadius: 12,
                    background: 'rgba(0,217,184,0.03)',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                    marginTop: 6,
                }}>
                    <div style={{ fontFamily: "'Rajdhani',sans-serif", fontWeight: 700, fontSize: 13, color: '#333', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 4, height: 14, background: '#00d9b8', borderRadius: 3 }}/>
                        Filters — {selectedSubMenu}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>

                        {fields.includes("startDate") && (
                            <div><label style={lbl}>Start Date</label>
                            <input className="inx-filter-inp" type="date" name="startDate" value={inputData.startDate} onChange={handleChange} style={inp}/></div>
                        )}
                        {fields.includes("endDate") && (
                            <div><label style={lbl}>End Date</label>
                            <input className="inx-filter-inp" type="date" name="endDate" value={inputData.endDate} onChange={handleChange} style={inp}/></div>
                        )}

                        {/* ✅ LINE DROPDOWN */}
                        {fields.includes("line") && (
                            <div><label style={lbl}>Line</label>
                            <select className="inx-filter-inp" name="line" value={inputData.line} onChange={handleChange} style={inp}>
                                <option value="">All Lines</option>
                                {linesData.map(l => (
                                    <option key={l.id} value={l.id}>{l.name}</option>
                                ))}
                            </select></div>
                        )}

                        {/* ✅ MACHINE DROPDOWN */}
                        {fields.includes("machine") && (
                            <div><label style={lbl}>Machine</label>
                            <select className="inx-filter-inp" name="machine" value={inputData.machine} onChange={handleChange} style={inp}>
                                <option value="">All Machines</option>
                                {machinesData.map(m => (
                                    <option key={m.id} value={m.id}>{m.name}</option>
                                ))}
                            </select></div>
                        )}

                        {/* ✅ SHIFT DROPDOWN */}
                        {fields.includes("shift") && (
                            <div><label style={lbl}>Shift</label>
                            <select className="inx-filter-inp" name="shift" value={inputData.shift} onChange={handleChange} style={inp}>
                                <option value="">All Shifts</option>
                                {shiftsData.map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                            </select></div>
                        )}

                        {fields.includes("LogType") && (
                            <div><label style={lbl}>Log Type</label>
                            <select className="inx-filter-inp" name="LogType" value={inputData.LogType} onChange={handleChange} style={inp}>
                                <option value="Bug">Bug</option>
                                <option value="Enhancement">Enhancement</option>
                                <option value="Incident">Incident</option>
                            </select></div>
                        )}
                        {fields.includes("LogStatus") && (
                            <div><label style={lbl}>Status</label>
                            <select className="inx-filter-inp" name="LogStatus" value={inputData.LogStatus} onChange={handleChange} style={inp}>
                                <option value="Open">Open</option>
                                <option value="Resolved">Resolved</option>
                            </select></div>
                        )}
                        {fields.includes("RaisedOn") && (
                            <div><label style={lbl}>Raised On</label>
                            <input className="inx-filter-inp" type="date" name="RaisedOn" value={inputData.RaisedOn} onChange={handleChange} style={inp}/></div>
                        )}
                        {fields.includes("reminderDate") && (
                            <div style={{ gridColumn: 'span 2' }}><label style={lbl}>Date & Time</label>
                            <input className="inx-filter-inp" type="datetime-local" name="reminderDate" value={inputData.reminderDate} onChange={handleChange} style={inp}/></div>
                        )}
                        {fields.includes("reminderText") && (
                            <div style={{ gridColumn: 'span 3' }}><label style={lbl}>Note</label>
                            <textarea className="inx-filter-inp" name="reminderText" value={inputData.reminderText} onChange={handleChange} rows={2} style={{...inp, resize:'none'}} placeholder="Reminder note..."/></div>
                        )}

                    </div>

                    <button
                        className="inx-submit-btn"
                        onClick={handleSubmit}
                        style={{
                            marginTop: 14, width: '100%',
                            padding: '10px 0',
                            background: 'linear-gradient(135deg,#00b89c,#00d9b8)',
                            color: '#fff', border: 'none',
                            borderRadius: 10,
                            fontFamily: "'Rajdhani',sans-serif",
                            fontWeight: 700, fontSize: 14,
                            letterSpacing: 2, cursor: 'pointer',
                            boxShadow: '0 3px 12px rgba(0,217,184,0.38)',
                        }}
                    >GET DETAILS</button>
                </div>
            )}

            {/* Ticket confirmation */}
            {logs.length > 0 && (
                <div style={{ marginTop: 10, padding: '12px 16px', background: 'rgba(0,217,184,0.07)', border: '1px solid rgba(0,217,184,0.28)', borderRadius: 10, fontSize: 13 }}>
                    <div style={{ fontFamily: "'Rajdhani',sans-serif", fontWeight: 700, color: '#007a66', marginBottom: 5, fontSize: 14 }}>🎫 Ticket Created</div>
                    <div style={{ color: '#222' }}>Type: <strong>{logs[0].LogType}</strong></div>
                    <div style={{ color: '#222' }}>Raised On: <strong>{logs[0].RaisedOn}</strong></div>
                    <div style={{ color: '#222' }}>Status: <strong>{logs[0].LogStatus}</strong></div>
                </div>
            )}
        </div>
    );
};

export default MenuOptionSelector;