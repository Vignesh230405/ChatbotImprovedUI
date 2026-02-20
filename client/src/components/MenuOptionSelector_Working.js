import React, { useState, useEffect } from 'react';
import SpecificationsDisplay from './SpecificationsDisplay';

const MenuOptionSelector = ({
  menuType,
  onQueryGenerated,
  metadata = { machines: [], shifts: [], lines: [] }
}) => {

  const [selectedSubMenu, setSelectedSubMenu] = useState('');
  const [logs, setLogs] = useState([]);

  const [inputData, setInputData] = useState({
    line: '',
    machine: '',
    shift: '',
    startDate: '',
    endDate: '',
    LogType: 'Bug',
    LogStatus: 'Open',
    RaisedOn: '',
    reminderDate: '',
    reminderText: '',
    ROBODRILL: ''
  });

  const menuConfig = {
    Production: {
      options: ['OEE', 'PRODUCTION COUNT', 'TARGET COUNT', 'REJECTION COUNT'],
      fields: ['startDate', 'endDate', 'line', 'machine', 'shift']
    },
    Machine: {
      options: ['IDLETIME', 'CYCLE TIME'],
      fields: ['startDate', 'endDate', 'line', 'machine']
    },
    Log: {
      options: ['CREATE 🎫', 'VIEW 🎫', 'UPDATE 🎫'],
      fields: ['LogType', 'RaisedOn', 'LogStatus']
    },
    Reminder: {
      options: ['ADD ⏰'],
      fields: ['reminderDate', 'reminderText']
    }
  };

  useEffect(() => {
    setSelectedSubMenu('');
    setInputData({
      line: '',
      machine: '',
      shift: '',
      startDate: '',
      endDate: '',
      LogType: 'Bug',
      LogStatus: 'Open',
      RaisedOn: '',
      reminderDate: '',
      reminderText: '',
      ROBODRILL: ''
    });
  }, [menuType]);

  const handleInputChange = e =>
    setInputData({ ...inputData, [e.target.name]: e.target.value });

  const generateQueryString = () => {

    const conditions = [];

    if (inputData.startDate)
      conditions.push(`startDate: ${inputData.startDate}`);

    if (inputData.endDate)
      conditions.push(`endDate: ${inputData.endDate}`);

    if (inputData.line) {
      const line = metadata.lines.find(l => l.id === inputData.line);
      conditions.push(`line: ${line?.name}`);
    }

    if (inputData.machine) {
      const machine = metadata.machines.find(m => m.id === inputData.machine);
      conditions.push(`machine: ${machine?.name}`);
    }

    if (inputData.shift) {
      const shift = metadata.shifts.find(s => s.id === inputData.shift);
      conditions.push(`shift: ${shift?.name || shift?.id}`);
    }

    return `GET ${selectedSubMenu} WHERE ${conditions.join(' AND ')}`;
  };

  const handleGenerateAndSendQuery = async () => {

    if (menuType === 'Log' && selectedSubMenu.includes('CREATE')) {

      const res = await fetch('http://localhost:5000/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          LogType: inputData.LogType,
          RaisedOn: inputData.RaisedOn,
          LogStatus: inputData.LogStatus
        })
      });

      const result = await res.json();

      if (res.ok) {
        setLogs([{
          LogType: inputData.LogType,
          RaisedOn: inputData.RaisedOn,
          LogStatus: inputData.LogStatus
        }]);
        alert('Ticket Raised Successfully!');
      }

      return;
    }

    const query = generateQueryString();
    if (query) onQueryGenerated(query);
  };

  const renderFields = () => {

    const fields = menuConfig[menuType]?.fields || [];

    return (
      <div className="grid grid-cols-3 gap-2">

        {fields.includes('startDate') && (
          <input type="date" name="startDate" value={inputData.startDate} onChange={handleInputChange} />
        )}

        {fields.includes('endDate') && (
          <input type="date" name="endDate" value={inputData.endDate} onChange={handleInputChange} />
        )}

        {fields.includes('line') && (
          <select name="line" value={inputData.line} onChange={handleInputChange}>
            <option value="">All Lines</option>
            {metadata.lines.map(l =>
              <option key={l.id} value={l.id}>{l.name}</option>
            )}
          </select>
        )}

        {fields.includes('machine') && (
          <select name="machine" value={inputData.machine} onChange={handleInputChange}>
            <option value="">All Machines</option>
            {metadata.machines
              .filter(m => !inputData.line || m.line === inputData.line)
              .map(m =>
                <option key={m.id} value={m.id}>{m.name}</option>
              )}
          </select>
        )}

        {fields.includes('shift') && (
          <select name="shift" value={inputData.shift} onChange={handleInputChange}>
            <option value="">All Shifts</option>
            {metadata.shifts.map(s =>
              <option key={s.id} value={s.id}>{s.name || s.id}</option>
            )}
          </select>
        )}

        {fields.includes('LogType') && (
          <select name="LogType" value={inputData.LogType} onChange={handleInputChange}>
            <option value="Bug">Bug</option>
            <option value="Enhancement">Enhancement</option>
            <option value="Incident">Incident</option>
          </select>
        )}

        {fields.includes('LogStatus') && (
          <select name="LogStatus" value={inputData.LogStatus} onChange={handleInputChange}>
            <option value="Open">Open</option>
            <option value="Resolved">Resolved</option>
          </select>
        )}

        {fields.includes('RaisedOn') && (
          <input type="date" name="RaisedOn" value={inputData.RaisedOn} onChange={handleInputChange} />
        )}

      </div>
    );
  };

  if (!menuConfig[menuType]) return null;

  return (
    <div className="mb-5">

      <div className="grid grid-cols-4 gap-2">
        {menuConfig[menuType].options.map(option => (
          <button
            key={option}
            onClick={() => setSelectedSubMenu(option)}
            className="border p-1 text-xs"
          >
            {option}
          </button>
        ))}
      </div>

      {selectedSubMenu && (
        <div className="mt-3">
          {renderFields()}

          <button
            className="mt-2 bg-cyan-600 text-white w-full p-2"
            onClick={handleGenerateAndSendQuery}
          >
            GET DETAILS
          </button>
        </div>
      )}

      {logs.length > 0 && (
        <div className="mt-3 text-center">
          <h3>🎫 Ticket Created</h3>
          <p>Type: {logs[0].LogType}</p>
          <p>RaisedOn: {logs[0].RaisedOn}</p>
          <p>Status: {logs[0].LogStatus}</p>
        </div>
      )}

    </div>
  );
};

export default MenuOptionSelector;