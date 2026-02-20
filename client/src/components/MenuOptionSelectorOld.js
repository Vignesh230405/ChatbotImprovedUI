import React, { useState } from 'react';

const MenuOptionSelector = ({ 
  menuType, 
  onQueryGenerated,
  metadata = {
    machines: [],
    shifts: [],
    lines: []
  }
}) => {
  const [selectedSubMenu, setSelectedSubMenu] = useState('');
  const [inputData, setInputData] = useState({
    date: '',
    line: '',
    machine: '',
    shift: '',
    logType: '',
    reminderDate: '',
    reminderText: ''
  });
  const [showInputSection, setShowInputSection] = useState(true);

  const menuConfig = {
    Production: {
      options: ['OEE', 'Production Count', 'Target Production Count', 'Actual Production Count', 'Rejection Production Count'],
      fields: ['date', 'line', 'machine', 'shift']
    },
    Machines: {
      options: ['IdleTime', 'Cycle time', 'Parts Per Cycle', 'Scheduled Downtime Vs Actual Downtime'],
      fields: ['date', 'line', 'machine']
    },
    Logs: {
      options: ['Create Ticket', 'Ticket Status'],
      fields: ['logType']
    },
    Reminders: {
      options: ['Add Reminder'],
      fields: ['reminderDate', 'reminderText']
    }
  };

  const handleSubMenuSelection = (subMenu) => {
    setSelectedSubMenu(subMenu);
    setShowInputSection(true);
    resetInputs();
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setInputData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const resetInputs = () => {
    setInputData({
      date: '',
      line: '',
      machine: '',
      shift: '',
      logType: '',
      reminderDate: '',
      reminderText: ''
    });
  };

  const handleGenerateQuery = () => {
    if (!selectedSubMenu) {
      return "Please select an option";
    }

    let query = `${selectedSubMenu}`;
    const relevantFields = menuConfig[menuType].fields;
    const conditions = [];

    relevantFields.forEach(field => {
      if (inputData[field]) {
        conditions.push(`${field}: ${inputData[field]}`);
      }
    });

    if (conditions.length === 0) {
      return "Please fill in at least one field";
    }

    return `${query} (${conditions.join(', ')})`;
  };

  const handleGenerateAndSendQuery = () => {
    const query = handleGenerateQuery();
    if (query !== "Please select an option" && query !== "Please fill in at least one field") {
      onQueryGenerated(query);
      setShowInputSection(false);
      resetInputs();
    }
  };

  const renderFields = () => {
    const fields = menuConfig[menuType].fields;
    
    return (
      <div className="grid grid-cols-2 gap-4">
        {fields.map(field => {
          switch(field) {
            case 'date':
              return (
                <div key={field}>
                  <label className="block text-gray-700 text-sm">Date:</label>
                  <input
                    type="date"
                    name="date"
                    className="p-1 border rounded-lg w-full text-sm"
                    value={inputData.date}
                    onChange={handleInputChange}
                  />
                </div>
              );
            case 'line':
              return (
                <div key={field}>
                  <label className="block text-gray-700 text-sm">Line:</label>
                  <select
                    name="line"
                    className="p-1 border rounded-lg w-full text-sm"
                    value={inputData.line}
                    onChange={handleInputChange}
                  >
                    <option value="">All Lines</option>
                    {metadata.lines.map(line => (
                      <option key={line.line_id} value={line.line_id}>
                        {line.line_id} ({line.plant})
                      </option>
                    ))}
                  </select>
                </div>
              );
            case 'machine':
              return (
                <div key={field}>
                  <label className="block text-gray-700 text-sm">Machine:</label>
                  <select
                    name="machine"
                    className="p-1 border rounded-lg w-full text-sm"
                    value={inputData.machine}
                    onChange={handleInputChange}
                  >
                    <option value="">All Machines</option>
                    {metadata.machines.map(machine => (
                      <option key={machine.machine_id} value={machine.machine_id}>
                        {machine.machine_id}
                      </option>
                    ))}
                  </select>
                </div>
              );
            case 'shift':
              return (
                <div key={field}>
                  <label className="block text-gray-700 text-sm">Shift:</label>
                  <select
                    name="shift"
                    className="p-1 border rounded-lg w-full text-sm"
                    value={inputData.shift}
                    onChange={handleInputChange}
                  >
                    <option value="">All Shifts</option>
                    {metadata.shifts.map(shift => (
                      <option key={shift.shift_id} value={shift.shift_id}>
                        {shift.shift_id}
                      </option>
                    ))}
                  </select>
                </div>
              );
            case 'logType':
              return (
                <div key={field}>
                  <label className="block text-gray-700 text-sm">Log Type:</label>
                  <select
                    name="logType"
                    className="p-1 border rounded-lg w-full text-sm"
                    value={inputData.logType}
                    onChange={handleInputChange}
                  >
                    <option value="">Select Log Type</option>
                    <option value="Error">Error</option>
                    <option value="Warning">Warning</option>
                    <option value="Info">Info</option>
                  </select>
                </div>
              );
            case 'reminderDate':
              return (
                <div key={field}>
                  <label className="block text-gray-700 text-sm">When to remind?</label>
                  <input
                    type="datetime-local"
                    name="reminderDate"
                    className="p-1 border rounded-lg w-full text-sm"
                    value={inputData.reminderDate}
                    onChange={handleInputChange}
                  />
                </div>
              );
            case 'reminderText':
              return (
                <div key={field}>
                  <label className="block text-gray-700 text-sm">What to remind?</label>
                  <textarea
                    name="reminderText"
                    className="p-1 border rounded-lg w-full text-sm"
                    value={inputData.reminderText}
                    onChange={handleInputChange}
                    rows="3"
                  />
                </div>
              );
            default:
              return null;
          }
        })}
      </div>
    );
  };

  if (!menuConfig[menuType]) {
    return <div>Invalid menu type</div>;
  }

  return (
    <div className="mb-6">
      {/* SubMenu Options */}
      <div className="grid grid-cols-3 gap-2">
        {menuConfig[menuType].options.map((option) => (
          <button
            key={option}
            className={`p-1 border-2 border-teal-700 text-teal-700 rounded-lg shadow-md hover:bg-teal-100 focus:outline-none text-sm
              ${selectedSubMenu === option ? 'bg-teal-100' : ''}`}
            onClick={() => handleSubMenuSelection(option)}
          >
            {option}
          </button>
        ))}
      </div>

      {/* Input Section */}
      {selectedSubMenu && showInputSection && (
        <div className="mt-4 p-4 border rounded-lg bg-gray-50">
          <h3 className="text-md font-semibold mb-4">
            Enter details for {selectedSubMenu}
          </h3>
          {renderFields()}
          <button
            className="mt-4 p-2 bg-green-600 text-white rounded-lg shadow-md hover:bg-green-700 focus:outline-none text-sm w-full"
            onClick={handleGenerateAndSendQuery}
          >
            Get Details
          </button>
        </div>
      )}
    </div>
  );
};

export default MenuOptionSelector;