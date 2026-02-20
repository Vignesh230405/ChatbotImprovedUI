import React, { useState, useEffect } from 'react';
import {mach} from '../Fanuc.png'
const SpecificationsDisplay = () => {
  const [showImage, setShowImage] = useState(false);
  const [displayData, setDisplayData] = useState([]);
  
  useEffect(() => {
    if (showImage) {
      const timer = setTimeout(() => {
        setShowImage(false);
        // Convert specifications to display data format
        setDisplayData([
          {
            Feature: "Power Efficiency",
            Description: "Segment leader in ensuring least power consumption"
          },
          {
            Feature: "HMI Interface",
            Description: "New iHMI is highly user friendly and enables full maintenance planning"
          },
          {
            Feature: "Maintenance",
            Description: "Dedicated maintenance screen – Easy instructions ensure quick recovery"
          },
          {
            Feature: "Design & Accuracy",
            Description: "Rigid design, stronger spindle, higher accuracy and repeatability"
          },
          {
            Feature: "Operation",
            Description: "Manual Guide-i's easy operation enables quick, simple & intuitive set-up options"
          },
          {
            Feature: "Coolant System",
            Description: "Option to select range of center through coolant pressure from 15 to 70 bar"
          },
          {
            Feature: "DDRiB 4th Axis",
            Description: "Direct drive 4th axis table rotates 90 degrees in 0.33 seconds. Can be mounted across models without compromising X-axis stroke."
          }
        ]);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showImage]);



  return (
    <div className="w-full max-w-4xl p-4">
      {/* <div className="mb-4">
        <label className="block text-gray-700 text-sm">Version:</label>
        <select
          name="version"
          className="px-1 py-0.5 border rounded w-3/4 text-xs"
          onChange={handleVersionSelect}
        >
          <option value="">Select Version</option>
          <option value="Standard">Standard</option>
        </select>
      </div> */}

      {showImage && (
        <div className="mb-4">
          <img 
            src="../Fanuc.png"
            alt="Fanuc Machine"
            className="w-full max-w-md mx-auto rounded-lg shadow-lg"
          />

        </div>
      )}

      {(!showImage && displayData.length > 0) && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-full table-fixed border-collapse">
            <thead
              className="bg-gradient-to-r"
              style={{
                background: "linear-gradient(to right, rgb(19, 42, 52), #01708c, #013752, #01445e, #01708c)",
              }}
            >
              <tr>
                {Object.keys(displayData[0]).map((header) => (
                  <th
                    key={header}
                    className="px-2 py-0.5 text-left text-sm font-medium text-white border border-gray-200 break-words whitespace-normal"
                  >
                    {header.charAt(0).toUpperCase() + header.slice(1).replace(/_/g, " ")}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 overflow-y scroll">
              {displayData.map((row, index) => (
                <tr
                  key={index}
                  className={`hover:bg-blue-50 ${index % 2 === 0 ? "bg-gray-50" : "bg-white"}`}
                >
                  {Object.values(row).map((value, i) => (
                    <td
                      key={i}
                      className="px-3 py-1 text-sm text-gray-900 border border-gray-200"
                    >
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
  );
};

export default SpecificationsDisplay;