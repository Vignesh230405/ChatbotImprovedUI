import React, { useState, useEffect } from "react";

const MenuOptionSelector = ({
  menuType,
  onQueryGenerated,
  metadata = { machines: [], shifts: [], lines: [] }
}) => {
  const [selectedSubMenu, setSelectedSubMenu] = useState("");
  const [showInputSection, setShowInputSection] = useState(true);

  const [inputData, setInputData] = useState({
    startDate: "",
    endDate: "",
    line: "",
    machine: "",
    shift: ""
  });

  // 🔄 Reset when main menu changes
  useEffect(() => {
    setSelectedSubMenu("");
    resetInputs();
  }, [menuType]);

  const resetInputs = () => {
    setInputData({
      startDate: "",
      endDate: "",
      line: "",
      machine: "",
      shift: ""
    });
  };

  const handleInputChange = e => {
    const { name, value } = e.target;
    setInputData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubMenuSelection = option => {
    setSelectedSubMenu(option);
    setShowInputSection(true);
    resetInputs();
  };

  // 🧠 BUILD QUERY
  const generateQueryString = () => {
    const conditions = [];

    if (inputData.startDate)
      conditions.push(`startDate: ${inputData.startDate}`);

    if (inputData.endDate)
      conditions.push(`endDate: ${inputData.endDate}`);

    ["line", "machine", "shift"].forEach(field => {
      if (inputData[field]) {
        const list = metadata[`${field}s`] || [];
        const item = list.find(i => String(i.id) === String(inputData[field]));
        conditions.push(`${field}: ${item?.name || inputData[field]}`);
      }
    });

    if (!selectedSubMenu) return null;

    if (menuType === "Production")
      return `GET ${selectedSubMenu} ${
        conditions.length ? "WHERE " + conditions.join(" AND ") : ""
      }`;

    if (menuType === "Machine")
      return `FETCH ${selectedSubMenu} ${
        conditions.length ? "FOR " + conditions.join(" AND ") : ""
      }`;

    return null;
  };

  const handleGenerateAndSendQuery = () => {
    const query = generateQueryString();
    if (!query) return;

    onQueryGenerated(query);
    setShowInputSection(false);
  };

  // 📦 MENU CONFIG
  const menuConfig = {
    Production: ["OEE", "PRODUCTION COUNT", "TARGET COUNT", "REJECTION COUNT"],
    Machine: [
      "IDLETIME",
      "CYCLE TIME",
      "PARTS PER CYCLE",
      "SCHEDULED ⇩ TIME",
      "ACTUAL ⇩ TIME"
    ]
  };

  if (!menuConfig[menuType]) return null;

  // 🎯 WHICH FIELDS TO SHOW
  const fields = ["startDate", "endDate"];

  if (menuType === "Production") fields.push("line", "machine", "shift");
  if (menuType === "Machine") fields.push("line", "machine");

  return (
    <div className="mb-5">

      {/* SUB MENU BUTTONS */}
      <div className="grid grid-cols-4 gap-1">
        {menuConfig[menuType].map(option => (
          <button
            key={option}
            onClick={() => handleSubMenuSelection(option)}
            className={`px-1 py-1 border border-teal-700 text-teal-700 rounded text-xs
              ${selectedSubMenu === option ? "bg-teal-100" : ""}`}
          >
            {option}
          </button>
        ))}
      </div>

      {/* FILTERS */}
      {selectedSubMenu && showInputSection && (
        <div className="mt-2 p-4 border rounded-lg bg-gray-50">

          <h3 className="text-md font-semibold mb-2">
            FILTERS FOR {selectedSubMenu} ?
          </h3>

          <div className="grid grid-cols-3 gap-2">

            {fields.includes("startDate") && (
              <input
                type="date"
                name="startDate"
                value={inputData.startDate}
                onChange={handleInputChange}
                className="border p-1 rounded text-xs"
              />
            )}

            {fields.includes("endDate") && (
              <input
                type="date"
                name="endDate"
                value={inputData.endDate}
                onChange={handleInputChange}
                className="border p-1 rounded text-xs"
              />
            )}

            {fields.includes("line") && (
              <select
                name="line"
                value={inputData.line}
                onChange={handleInputChange}
                className="border p-1 rounded text-xs"
              >
                <option value="">All Lines</option>
                {metadata.lines.map(line => (
                  <option key={line.id} value={line.id}>
                    {line.name}
                  </option>
                ))}
              </select>
            )}

            {fields.includes("machine") && (
              <select
                name="machine"
                value={inputData.machine}
                onChange={handleInputChange}
                className="border p-1 rounded text-xs"
              >
                <option value="">All Machines</option>
                {metadata.machines
                  .filter(
                    m =>
                      !inputData.line ||
                      String(m.line) === String(inputData.line)
                  )
                  .map(m => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
              </select>
            )}

            {fields.includes("shift") && (
              <select
                name="shift"
                value={inputData.shift}
                onChange={handleInputChange}
                className="border p-1 rounded text-xs"
              >
                <option value="">All Shifts</option>
                {metadata.shifts.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            )}

          </div>

          <button
            onClick={handleGenerateAndSendQuery}
            className="mt-3 p-2 bg-cyan-600 text-white rounded-lg w-full text-sm"
          >
            GET DETAILS
          </button>
        </div>
      )}
    </div>
  );
};

export default MenuOptionSelector;