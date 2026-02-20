import React, { useState, useEffect } from 'react';
import SpecificationsDisplay from './SpecificationsDisplay';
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
    //logType: '',
    reminderDate: '',
    reminderText: '',
    startDate: '',
    endDate: '',
    // Range: 'Daily',
    LogType: "Bug",
    LogStatus:"Open",
    RaisedOn:'',
    ROBODRILL:''
  });
  const [showInputSection, setShowInputSection] = useState(true);
  const [logs, setLogs] = useState([]); // ✅ Add this state to store logs
 
  
  // Define state variables for form inputs
  const [logId, setLogId] = useState('');
  const [logType, setLogType] = useState('');
  const [raisedOn, setRaisedOn] = useState('');
  const [logStatus, setLogStatus] = useState('');
 
  
  // Function to fetch logs from the backend after insertion
  const fetchLogs = async () => {
    try {
      const response = await fetch("http://localhost:5000/log");
      const data = await response.json();      
      setLogs(data); // ✅ Store logs in state
    } catch (error) {
      console.error("Error fetching logs:", error);
    }
  };

  const menuConfig = {
    Production: {
      options: ['OEE', 'PRODUCTION COUNT', 'TARGET COUNT', 'REJECTION COUNT'],
      fields: ['Range', 'startDate', 'endDate', 'line', 'machine', 'shift']
    },
    Machine: {
      options: ['IDLETIME', 'CYCLE TIME', 'PARTS PER CYCLE', 'SCHEDULED ⇩ TIME', 'ACTUAL ⇩ TIME'],
      fields: ['startDate', 'endDate', 'line', 'machine']
    },
    Products: {
      options: [ 'ROBOMACHINE','PRODUCTS NEWS'],
      fields: ['ROBODRILL','OTHERS']
    },
    Log: {
      options: ['CREATE 🎫', 'VIEW 🎫', 'UPDATE 🎫'],
      fields: ['LogType', 'RaisedOn', 'LogStatus'] 
    },
    Reminder: {
      options: ['ADD ⏰', 'VIEW ⏰', 'UPDATE ⏰'],
      fields: ['reminderDate', 'reminderText', 'ReminderType']
    }
  };

  useEffect(() => {
    resetInputs();
  }, [menuType]);

  const handleSubMenuSelection = (subMenu) => {
    setSelectedSubMenu(subMenu);
    setShowInputSection(true);
    setLogs([]); 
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
      reminderText: '',
      startDate: '',
      endDate: '',
      // Range: 'daily',
      LogType: "Bug",
      LogStatus:"Open",
      RaisedOn:'',
      ROBODRILL:''
    });
  };
  
  const generateQueryString = () => {
    console.log("log 2");
    console.log("selectedSubMenu", selectedSubMenu);
    if (!selectedSubMenu) return null;

    const relevantFields = menuConfig[menuType].fields;
    console.log("menuType", menuType);
    const conditions = [];

    // Add time-based conditions
    // if (inputData.Range) {
    //   conditions.push(`Range: ${inputData.Range}`);
    // }
    if (inputData.startDate) {
      conditions.push(`startDate: ${inputData.startDate}`);
    }
    if (inputData.endDate) {
      conditions.push(`endDate: ${inputData.endDate}`);
    }

    // Add metadata-based conditions
    relevantFields.forEach(field => {
      if (inputData[field]  && field !== 'startDate' && field !== 'endDate') {
        const metadataItem = metadata[`${field}s`]?.find(item => 
          item[`${field}_id`] === inputData[field]
        );
        
        if (metadataItem) {
          conditions.push(`${field}: ${metadataItem.name || metadataItem[`${field}_id`]}`);
        } else if (inputData[field]) {
          conditions.push(`${field}: ${inputData[field]}`);
        }
      }
    });

    // Special handling for different menu types
    switch (menuType) {
      case 'Production':
        return `GET ${selectedSubMenu} WHERE ${conditions.join(' AND ')}`;
      case 'Machine':
        return `FETCH ${selectedSubMenu} FOR ${conditions.join(' AND ')}`;
      case 'Log':
        return `${selectedSubMenu.toUpperCase()} ${conditions.join(' WITH ')}`;
      case 'Reminder':
        return `${selectedSubMenu.toUpperCase()} ${conditions.join(', ')}`;
      default:
        return `${selectedSubMenu} (${conditions.join(', ')})`;
    }
  };
  // Define the resetInputs function
  const resetLogInputs = () => {
    setLogId('');
    setLogType('');   // Clear LogType input
    setRaisedOn('');   // Clear RaisedOn input
    setLogStatus('');  // Clear LogStatus input
  };

  const handleGenerateAndSendQuery = async() => {    
    if (menuType === "Log") {
      console.log("clear")
      // 🔹 Clear logs before fetching new data
      setLogs([]);  
      // Prepare data payload
      const logData = {
          LogType: inputData.LogType,
          RaisedOn: inputData.RaisedOn,
          LogStatus: inputData.LogStatus          
      };

      try {
          // Send POST request to Flask backend
          const response = await fetch("http://localhost:5000/log", {
              method: "POST",
              headers: {
                  "Content-Type": "application/json"
              },
              body: JSON.stringify(logData)
          });

          const result = await response.json();
          console.log("Server Response:", result);

         
        // Check if insertion is successful based on the response message or data
        if (response.ok && result.data !== false) {
          console.log("Insertion successful:", result.data);
          // Assuming result.data is an array like ["Incident", "2025-01-23", "Resolved"]
          const newLog = {
            LogType: result.data[0], 
            RaisedOn: result.data[1], 
            LogStatus: result.data[2]
          };

          setLogs((prevLogs) => [newLog, ...prevLogs]);  // Access prevLogs here
          //setLogs(prevLogs => [result.data, ...prevLogs]); // Update frontend state
          setLogs([newLog]); // Only show the latest inserted data
          alert("Ticket Raised Successfully!");

          // Reset inputs function
          resetInputs();
          //resetLogInputs();
          

        } else {
          console.log("Insertion failed:", result.message || result.error || "Unknown error");
          alert("Error: " + (result.message || result.error || "Unknown error"));
        }
      } catch (error) {
          console.error("Error inserting log:", error);
          alert("Failed to raise ticket.");
      }
  } else {
      const query = generateQueryString();
      console.log("query", query);
      if (query) {
          onQueryGenerated(query);
          setShowInputSection(false);
          resetInputs();
      }
  }
  };
  useEffect(() => {
    fetchLogs(); // ✅ Fetch logs when component loads
  }, []);

  const buttonLabel = (() => {
    if (menuType === "Log" && selectedSubMenu.includes("CREATE")) return "RAISE A TICKET";
    if (menuType === "Log" && selectedSubMenu.includes("VIEW")) return "VIEW A TICKET";
    if (menuType === "Log" && selectedSubMenu.includes("UPDATE")) return "UPDATE A TICKET";
    return "GET DETAILS"; // Default fallback
  })(); 
  
  //added on 01-02-2025
  const MenuComponent = () => {
    const [logId, setLogId] = useState('');
    const [textboxes, setTextboxes] = useState([]);
    const [selectedSubMenu, setSelectedSubMenu] = useState('');
  
    // Handle adding a new textbox when submenu is updated
    const addTextbox = () => {
      setTextboxes([...textboxes, '']);
    };
  
    // Handle updating the textbox value
    const handleTextboxChange = (index, event) => {
      const updatedTextboxes = [...textboxes];
      updatedTextboxes[index] = event.target.value;
      setTextboxes(updatedTextboxes);
    };
  
    // Handle updating the logid
    const handleLogidUpdate = () => {
      if (textboxes.length > 0) {
        const newLogid = textboxes.join(' '); // Example logic: Combine all textbox values to form the logid
        setLogId(newLogid);
      }
    };
    return (
      <div>
        {/* Conditionally render LogId input field for UPDATE submenu */}
        {selectedSubMenu === 'UPDATE' && (
          <div>
            <label className="block text-gray-700 text-sm">Log ID:</label>
            <input
              type="text"
              name="logId"
              value={logId}
              onChange={(e) => setLogId(e.target.value)}
              className="px-1 py-0.5 border rounded w-full text-xs"
            />
          </div>
        )}
  
        {/* Conditionally render textboxes dynamically */}
        {selectedSubMenu === 'UPDATE' && (
          <div>
            <button onClick={addTextbox} className="mt-2 text-sm text-blue-600">Add New Textbox</button>
            {textboxes.map((textbox, index) => (
              <div key={index} className="mt-2">
                <input
                  type="text"
                  value={textbox}
                  onChange={(e) => handleTextboxChange(index, e)}
                  placeholder={`Textbox ${index + 1}`}
                  className="px-1 py-0.5 border rounded w-full text-xs"
                />
              </div>
            ))}
          </div>
        )}
  
        {/* Button to trigger logId update */}
        {selectedSubMenu === 'UPDATE' && (
          <button onClick={handleLogidUpdate} className="mt-2 text-sm text-green-600">
            Update Log ID
          </button>
        )}
      </div>
    );
  };
  

  const renderFields = () => {
    //const fields = menuConfig[menuType].fields;
    const fields = menuConfig[menuType]?.fields || [];
    console.log("fields :", fields);
    return (
      <div className="grid grid-cols-3 gap-1">
        {fields.map(field => {
          switch(field) {
            case 'LogStatus':
              return (
                <div key={field}>
                  <label className="block text-gray-700 text-sm">Log Status:</label>
                  <select
                    name="LogStatus"
                    className="p-1 border rounded-lg w-full text-xs"
                    value={inputData.LogStatus}
                    onChange={handleInputChange}
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              );
              case 'LogType':
              return (
                <div key={field}>
                  <label className="block text-gray-700 text-sm">Log Type:</label>
                  <select
                    name="LogType"
                    className="p-1 border rounded-lg w-full text-xs"
                    value={inputData.LogType}
                    onChange={handleInputChange}
                  >
                    <option value="Bug">Production</option>
                    <option value="Enhancement">Machine</option>
                    <option value="Incident">Products</option>
                  </select>
                </div>
              );
            case 'RaisedOn':
              return (
                <div key={field}>
                  <label className="block text-gray-700 text-sm">Raised On:</label>
                  <input
                    type="date"
                    name="RaisedOn"
                    className="px-1 py-0.5 border rounded w-3/4 text-xs"
                    value={inputData.RaisedOn}
                    onChange={handleInputChange}
                  />
                </div>
              );
            case 'startDate':
              return (
                <div key={field}>
                  <label className="block text-gray-700 text-sm">Start Date:</label>
                  <input
                    type="date"
                    name="startDate"
                    className="px-1 py-0.5 border rounded w-3/4 text-xs"
                    value={inputData.startDate}
                    onChange={handleInputChange}
                  />
                </div>
              );
            case 'endDate':
              return (
                <div key={field}>
                  <label className="block text-gray-700 text-sm">End Date:</label>
                  <input
                    type="date"
                    name="endDate"
                    className="px-1 py-0.5 border rounded w-3/4 text-xs"
                    value={inputData.endDate}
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
                    className="px-1 py-0.5 border rounded w-3/4 text-xs"
                    value={inputData.line}
                    onChange={handleInputChange}
                  >
                    <option value="">All Lines</option>
                    {metadata.lines.map(line => (
                      <option key={line.id} value={line.id}>
                        {line.id}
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
                    className="px-1 py-0.5 border rounded w-3/4 text-xs"
                    value={inputData.machine}
                    onChange={handleInputChange}
                  >
                    <option value="">All Machines</option>
                    {/* {metadata.machines
                      .filter(machine => !inputData.line || machine.line === inputData.line)
                      .map(machine => (
                        <option key={machine.id} value={machines.id}>
                          {machine.id}
                        </option>
                    ))} */}
                    {metadata.machines.map(machine => (
                      <option key={machine.id} value={machine.id}>
                        {machine.id}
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
                    className="px-1 py-0.5 border rounded w-3/4 text-xs"
                    value={inputData.shift}
                    onChange={handleInputChange}
                  >
                    <option value="">All Shifts</option>
                    {metadata.shifts.map(shift => (
                      <option key={shift.id} value={shift.id}>
                            {shift.id}
                      </option>
                    ))}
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
                      className="px-1 py-0.5 border rounded w-3/4 text-xs"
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
                      className="px-1 py-0.5 border rounded w-3/4 text-xs"
                      value={inputData.reminderText}
                      onChange={handleInputChange}
                      rows="3"
                    />
                  </div>
                );
                
            
            case 'logType':
              return (
                <div key={field}>
                  <label className="block text-gray-700 text-sm">Log Type:</label>
                  <select
                    name="logType"
                    className="px-1 py-0.5 border rounded w-3/4 text-xs"
                    value={inputData.logType}
                    onChange={handleInputChange}
                  >
                    <option value="">Log Type</option>
                    <option value="Error">Production</option>
                    <option value="Warning">Machine</option>
                    <option value="Info">Products</option>
                  </select>
                </div>
              );

              case 'ROBODRILL':
              return (
                <div key={field}>
                  <label className="block text-gray-700 text-sm">ROBODRILL:</label>
                  <select
                    name="ROBODRILL"
                    className="px-1 py-0.5 border rounded w-3/4 text-xs"
                    value={inputData.ROBODRILL}
                    onChange={handleInputChange}
                  >
                    <option value="">Select Version</option>
                    <option value="Standard">Standard Version</option>
                    <option value="Advanced">Advanced Version</option>
                  </select>
                  <SpecificationsDisplay version={inputData.logType} />
                </div>
              );


            default:
              return null;
          }
        })}


        {/* Conditionally render logId input field for UPDATE submenu */}
        {selectedSubMenu === 'UPDATE' && (
          <div>
            <label className="block text-gray-700 text-sm">Log ID:</label>
            <input
              type="text"
              name="logId"
              value={logId}
              onChange={(e) => setLogId(e.target.value)}
              className="px-1 py-0.5 border rounded w-full text-xs"
            />
          </div>
        )}       
     

          {/*Conditionally render additional numeric input field when submenu is "UPDATE"*/}
          {selectedSubMenu === 'UPDATE' && (
            <div key="logId">
              <label className="block text-gray-700 text-sm">Additional Info (Numeric):</label>
              <input
                type="number"  // Ensures only numeric input
                name="LogId"
                className="px-1 py-0.5 border rounded w-full text-xs"
                value={inputData.logId || ''}
                onChange={handleInputChange}
                // min="0"  // Optional: set minimum value if needed
                // step="1"  // Optional: set step size for integer input
              />
            </div>
          )}
          
      </div>
    );
  };

  if (!menuConfig[menuType]) {
    return <div>Invalid menu type</div>;
  }

  return (
    <div className="mb-5">
      <div className="grid grid-cols-4 gap-1 ">
        {menuConfig[menuType].options.map((option) => (
          <button
            key={option}
            className={`px-1 py-1 border border-teal-700 text-teal-700 rounded shadow hover:bg-teal-100 focus:outline-none text-xs
              ${selectedSubMenu === option ? 'bg-teal-100' : ''}`}
            onClick={() => handleSubMenuSelection(option)}
          >
            {option}
          </button>
        ))}
      </div>     
     
      {selectedSubMenu && showInputSection && (
      <div className="mt-2 p-4 border rounded-lg bg-gray-50">
    <h3 className="text-md font-semibold mb-2">
      FILTERS FOR {selectedSubMenu}?
    </h3>
    {renderFields()}
    <button
      className="mt-2 p-2 bg-cyan-600 text-white rounded-lg shadow-md hover:bg-teal-500 focus:outline-none text-sm w-full"
      onClick={handleGenerateAndSendQuery}
    >
       {/* {menuType === "Log" ? "RAISE A TICKET" : "GET DETAILS"} */}
      {buttonLabel}
    </button>
    {/* Render logs only if there is data */}
    {logs.length > 0 && (
      <div>
        <ul>
          {logs.map((log, index) => (
            <center key={index}>
              <li>
                <h1>Hi! Your Ticket Status here...</h1>
                <h2><strong>Ticket Reference Id:</strong> {log.LogType[0]}</h2>
                <div><strong>LogType:</strong> {log.LogType[1]}</div>
                <div><strong>RaisedOn:</strong> {log.LogType[2]}</div>
                <div><strong>LogStatus:</strong> {log.LogType[3]}</div>
              </li>
            </center>
          ))}
        </ul>
      </div>
    )}
  </div>
)}
      
    </div>
  );
};

export default MenuOptionSelector;