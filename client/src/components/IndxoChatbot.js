import React, { useState, useEffect, useRef } from 'react';
// import DataTable from './DataTable';
import DataTableNew from './DataTableNew';
import { ThumbsUp, ThumbsDown,Package } from 'lucide-react';
import FanucImage from '../Fanuc.png';
import FanucImage1 from '../Fanuc1.png';
import WhatsAppShare from './WhatsAppShare';


// import handleProductionQueries from './handleProductionQueries';
import {
    Menu,
    Home,
    X,
    Mic,
    MicOff,
    Send,
    MessageCircle,
    User,
    FileText,
    HelpCircle,
    Activity,
    Grid,
    Volume2,
    Brain, // For Bot
    UserCog, // For user (settings/animated view)
    Cpu, // For machine
    RefreshCcw,Minimize2, Maximize2
} from "lucide-react";
import ChatBubbleButton from "./ChatBubbleButton";
import { useSpeechToText, useTextToSpeech } from "../utils/speechUtils";
import logo from '../LogoRe.png';

import Msg from '../indxo-icon.png';
import { DatePicker } from "react-datepicker";
//import DetectIntent from "../utils/IntentHandler";
//import { menuOptions, errorMessages } from '../utils/constants';

const IndxoChatbot = () => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
   
    const [isOpen, setIsOpen] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false); // ← FIX: expand/minimize state
    const [menuOpen, setMenuOpen] = useState(false);  // State to control menu visibility
    const messagesEndRef = useRef(null);
    const [selectedMenu, setSelectedMenu] = useState(null);  // Track selected menu option
    const [tableData, setTableData] = useState([]);
    const [isListening, setIsListening] = useState(false);
    const { speak } = useTextToSpeech();
    const { startListening, stopListening } = useSpeechToText();
    //const [workStatusData, setWorkStatusData] = useState([]);
    const [productionData, setProductionData] = useState([]);
    const [logData, setLogData] = useState([]);
    const [dataRem, setRemData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedOption, setSelectedOption] = useState('');
    const [showTable, setShowTable] = useState(false);
    const [showMetrics, setShowMetrics] = useState(false);
    const chatEndRef = useRef(null);
    const [selectedMetric, setSelectedMetric] = useState(null);
    const [formData, setFormData] = useState({ date: "", shift: "", machine: "" });
    const [generatedQuery, setGeneratedQuery] = useState("");
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [hasShownGreeting, setHasShownGreeting] = useState(false);
    const [feedback, setFeedback] = useState(null);
    const [isLiked, setIsLiked] = useState(false);
    const [showFeedback, setShowFeedback] = useState(false);


    useEffect(() => {
        const fetchProductionData = async () => {
            try {
                console.log("inside the loop")
                const response = await fetch("http://localhost:5000/production_data");
                const data = await response.json();
                const response1 = await fetch("http://localhost:5000/log");
                const datalog = await response1.json();
                const response2 = await fetch("http://localhost:5000/reminder");
                const dataRem = await response2.json();
                // const response = await fetch("http://127.0.0.1/ChatAPI/production_data");
                // const data = await response.json();
                // const response1 = await fetch("http://127.0.0.1/ChatAPI/log");
                // const datalog = await response1.json();
                // const response2 = await fetch("http://127.0.0.1/ChatAPI/reminder");
                // const dataRem = await response2.json();
                //console.log("Production data 1:", data); // Log the data to verify
                setProductionData(data); // Update state
                setLogData(datalog);
                setRemData(dataRem);
                
            } catch (error) {
                console.error("Error fetching Production data:", error);
            }
        };
        fetchProductionData();
    }, []);

    useEffect(() => {
        if (productionData.length > 0) {
            //console.log("Production data 2 (updated):", productionData);
            processData(productionData); // Use the updated state here
        }
    }, [productionData]);

    const processData = (data) => {
        console.log("Processed data:", data);
    };

    // const handleLike = (messageId) => {
    //     console.log(`Liked message with ID: ${messageId}`);
    //     // Add your logic here, e.g., sending feedback to the server
    // };

    const handleLike = (messageId) => {
        console.log(`Liked message with ID: ${messageId}`);
        const textl=`Liked message`
        handleSendMessage(textl)
        
      };
    
    const handleDislike = (messageId) => {
        console.log(`Disliked message with ID: ${messageId}`);
        // Add your logic here, e.g., sending feedback to the server
        const textl=`Disliked message`
        handleSendMessage(textl)
    };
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

        // ✅ Same fix — raw scalar returned directly
        if (data === null || data === undefined) return "N/A";

        if (typeof data === "boolean")
            return data ? "Running ✅" : "Stopped 🔴";

        if (typeof data === "string") {
            if (data.toLowerCase() === "running") return "Running ✅";
            if (data.toLowerCase() === "stopped") return "Stopped 🔴";
            return data;
        }

        return data;

    } catch (err) {
        console.error("Mongo fetch error:", err);
        return null;
    }
};

   
    const DetectIntent =  async (query) => {
        console.log("Production Data Intent:", productionData);

        const normalizedQuery = query.toLowerCase().trim();
        
        // Check if productionData is available before using it
        if (!productionData || productionData.length === 0) {
            return {
                type: "bot",
                text: "Production data is still loading. Please try again later.",
            };
        }

        console.log("Normialized",normalizedQuery)
        // Updated regex pattern to handle parameters with 'and' between them
        // Create separate regex patterns for each parameter
        // ADD these alongside existing patterns
const startDatePattern = /(?:startdate:?\s*|from\s+)([\d-]+)/i;
const endDatePattern   = /(?:enddate:?\s*|to\s+)([\d-]+)/i;
const linePattern      = /(?:line:?\s*)([\w-]+)/i;
const machinePattern   = /(?:machine:?\s*)([\w-]+)/i;
const shiftPattern     = /(?:shift:?\s*)([\w-]+)/i;
        
        const startDateMatch = normalizedQuery.match(startDatePattern);
        const endDateMatch = normalizedQuery.match(endDatePattern);
        const lineMatch = normalizedQuery.match(linePattern);
        const machineMatch = normalizedQuery.match(machinePattern);
        const shiftMatch = normalizedQuery.match(shiftPattern);
         // Extract values from matches
        const startDate = startDateMatch ? startDateMatch[1] : null;
        const endDate = endDateMatch ? endDateMatch[1] : null;
        const line = lineMatch ? lineMatch[1] : null;
        const machine = machineMatch ? machineMatch[1] : null;
        const shift = shiftMatch ? shiftMatch[1] : null;

        // Log initial extracted parameters
        console.log("Initial Extracted Parameters:");
        console.log("Start Date:", startDate || "Not Provided");
        console.log("End Date:", endDate || "Not Provided");
        console.log("Line:", line || "Not Provided");
        console.log("Machine:", machine || "Not Provided");
        console.log("Shift:", shift || "Not Provided");
        // Check if the basic query structure is valid
        // Format parameters
        // Helper function to format date to MM-DD-YYYY
            const formatDate = (date) => {
                const d = new Date(date);
                const month = String(d.getMonth() + 1).padStart(2, '0'); // Months are zero-based, so add 1
                const day = String(d.getDate()).padStart(2, '0');
                const year = d.getFullYear();
                return `${month}-${day}-${year}`;
            };

        const formattedStartDate = startDate ? formatDate(startDate) : null;
        const formattedEndDate = endDate ? formatDate(endDate) : null;
        const lineFormatted = line ? line.toUpperCase() : null;
        const machineFormatted = machine ? machine.toUpperCase() : null;
        const shiftFormatted = shift ? shift.toUpperCase() : null;

        // Log formatted parameters
        console.log("\nFormatted Parameters:");
        console.log("Start Date:", formattedStartDate);
        console.log("End Date:", formattedEndDate);
        console.log("Line:", lineFormatted);
        console.log("Machine:", machineFormatted);
        console.log("Shift:", shiftFormatted);
        console.log("Normialized",normalizedQuery)

        const matchoee = normalizedQuery.match(/\b(oee)\b.*\b(for|where|at|in)?\b/i);

        if (matchoee) {
            
            // Filter production data based on available query parameters
            const filteredData = productionData.filter((item) => {
                return (
                    (!lineFormatted || item.line === lineFormatted) &&
                    (!machineFormatted || item.machineName === machineFormatted) &&
                    (!shiftFormatted || item.shift === shiftFormatted) &&
                    (!formattedStartDate || new Date(item.createdDate) >= new Date(formattedStartDate)) &&
                    (!formattedEndDate || new Date(item.createdDate) <= new Date(formattedEndDate))
                );
            });

            console.log("Filtered Data:", filteredData);
    
            if (filteredData.length > 0) {
                // Calculate the average OEE
                const totalOEE = filteredData.reduce((sum, item) => sum + item.oee, 0);
                const averageOEE = (totalOEE / filteredData.length).toFixed(2); // Calculate average OEE and format to 2 decimal places
    
                console.log("Average OEE:", averageOEE);
    
                return {
                    type: "bot",
                    text: `The average OEE ${
                        lineFormatted ? `for line ${lineFormatted} ` : ""
                    }${
                        machineFormatted ? `on machine ${machineFormatted} ` : ""
                    }${
                        shiftFormatted ? `during shift ${shiftFormatted} ` : ""
                    }${
                        formattedStartDate && formattedEndDate
                            ? `from ${startDate} to ${endDate}`
                            : ""
                    } is <i><b>${averageOEE}%</b></i>.`,
                };
                    } else {
                        return {
                            type: "bot",
                            text: `No production data found for the specified criteria.`,
                        };
                    }
                }
           
        // Extract query parameters for prodcution count.
        const match = normalizedQuery.match(/\b(Production Count)\b.*\b(for|where|at|in)?\b/i);
        if (match) {

        console.log("Extracted Parameters:");
        console.log("Start Date:", formattedStartDate);
        console.log("End Date:", formattedEndDate);
        console.log("Line:", lineFormatted);
        console.log("Machine:", machineFormatted);
        console.log("Shift:", shiftFormatted);
    
        // Filter production data based on available query parameters
        const filteredData = productionData.filter((item) => {
            return (
                (!lineFormatted || item.line === lineFormatted) &&
                (!machineFormatted || item.machineName === machineFormatted) &&
                (!shiftFormatted || item.shift === shiftFormatted) &&
                (!formattedStartDate || new Date(item.createdDate) >= new Date(formattedStartDate)) &&
                (!formattedEndDate || new Date(item.createdDate) <= new Date(formattedEndDate))
            );
        });
    
        console.log("Filtered Data:", filteredData);
    
        if (filteredData.length > 0) {
            // Sum up the 'actual' values
            const totalActual = filteredData.reduce((sum, item) => sum + item.actual, 0);
    
            console.log("Total Actual Production Count:", totalActual);
    
            return {
                type: "bot",
                text: `The total production count ${
                    lineFormatted ? `for line ${lineFormatted} ` : ""
                }${
                    machineFormatted ? `on machine ${machineFormatted} ` : ""
                }${
                    shiftFormatted ? `during shift ${shiftFormatted} ` : ""
                }${formattedStartDate && formattedEndDate ? `from ${startDate} to ${endDate}` : ""} is <i><b>${totalActual}</b></i>.`,
            };
        } else {
            return {
                type: "bot",
                text: `No production data found for the specified criteria.`,
            };
        }
    }
    
        // Extract query parameters for Target prodcution count.
        const matcht =  normalizedQuery.match(/\b(Target Count)\b.*\b(for|where|at|in)?\b/i);
           
        if (matcht) {
            
            console.log("Start Date:", formattedStartDate);
            console.log("End Date:", formattedEndDate);
            console.log("Line:", lineFormatted);
            console.log("Machine:", machineFormatted);
            console.log("Shift:", shiftFormatted);
    
            // Filter production data based on available query parameters
            const filteredData = productionData.filter((item) => {
                return (
                    (!lineFormatted || item.line === lineFormatted) &&
                    (!machineFormatted || item.machineName === machineFormatted) &&
                    (!shiftFormatted || item.shift === shiftFormatted) &&
                    (!formattedStartDate || new Date(item.createdDate) >= new Date(formattedStartDate)) &&
                    (!formattedEndDate || new Date(item.createdDate) <= new Date(formattedEndDate))
                );
            });
    
            console.log("Filtered Data:", filteredData);
    
            if (filteredData.length > 0) {
                // Sum up the 'actual' values
                const totalTarget = filteredData.reduce((sum, item) => sum + item.target, 0);
    
                console.log("Total Target Production Count:", totalTarget);
    
                return {
                    type: "bot",
                    text: `The Target production count ${
                        lineFormatted ? `for line ${lineFormatted} ` : ""
                    }${
                        machineFormatted ? `on machine ${machineFormatted} ` : ""
                    }${
                        shiftFormatted ? `during shift ${shiftFormatted} ` : ""
                    }${formattedStartDate && formattedEndDate ? `from ${startDate} to ${endDate}` : ""} is <i><b>${totalTarget}</b></i>.`,
                };
            } else {
                return {
                    type: "bot",
                    text: `No Target production data found for the specified criteria.`,
                };
            }
        }
    
        // Extract query parameters for Target prodcution count.
        const matchft = normalizedQuery.match(/\b(Rejection Count)\b.*\b(for|where|at|in)?\b/i);
    
       if (matchft) {

           console.log("Start Date:", formattedStartDate);
           console.log("End Date:", formattedEndDate);
           console.log("Line:", lineFormatted);
           console.log("Machine:", machineFormatted);
           console.log("Shift:", shiftFormatted);
    
           // Filter production data based on available query parameters
           const filteredData = productionData.filter((item) => {
               return (
                   (!lineFormatted || item.line === lineFormatted) &&
                   (!machineFormatted || item.machineName === machineFormatted) &&
                   (!shiftFormatted || item.shift === shiftFormatted) &&
                   (!formattedStartDate || new Date(item.createdDate) >= new Date(formattedStartDate)) &&
                   (!formattedEndDate || new Date(item.createdDate) <= new Date(formattedEndDate))
               );
           });
    
           console.log("Filtered Data:", filteredData);
    
           if (filteredData.length > 0) {
               // Sum up the 'actual' values
               const totalFft = filteredData.reduce((sum, item) => sum + item.fttLoss, 0);
    
               console.log("Total  rejection count:", totalFft);
    
               return {
                   type: "bot",
                   text: `The Target  rejection count ${
                       lineFormatted ? `for line ${lineFormatted} ` : ""
                   }${
                       machineFormatted ? `on machine ${machineFormatted} ` : ""
                   }${
                       shiftFormatted ? `during shift ${shiftFormatted} ` : ""
                   }${formattedStartDate && formattedEndDate ? `from ${startDate} to ${endDate}` : ""} is <i><b>${totalFft}</b></i>.`,
               };
           } else {
               return {
                   type: "bot",
                   text: `No Rejection data found for the specified criteria.`,
               };
           }
       }
    /* POSTGRE IMPLEMENTATION 
       // Extract query parameters for idletime.
       const matchID = normalizedQuery.match(/\b(IdleTime)\b.*\b(for|where|at|in|fetch)?\b/i);
    
        if (matchID) {
    
            // Filter production data based on available query parameters
            const filteredData = productionData.filter((item) => {
                return (
                    (!lineFormatted || item.line === lineFormatted) &&
                    (!machineFormatted || item.machineName === machineFormatted) &&
                    (!shiftFormatted || item.shift === shiftFormatted) &&
                    (!formattedStartDate || new Date(item.createdDate) >= new Date(formattedStartDate)) &&
                    (!formattedEndDate || new Date(item.createdDate) <= new Date(formattedEndDate))
                );
            });
    
            console.log("Filtered Data:", filteredData);
    
            if (filteredData.length > 0) {
                // Sum up the 'actual' values
                const totalIdleTime = filteredData.reduce((sum, item) => sum + item.totalIdleTime, 0);
                const averageIdleTime = (totalIdleTime / filteredData.length).toFixed(2); 
                console.log("Average  Idle Time of the machine:", averageIdleTime);
    
                return {
                    type: "bot",
                    text: `Average Idle Time  ${
                        lineFormatted ? `for line ${lineFormatted} ` : ""
                    }${
                        machineFormatted ? `on machine ${machineFormatted} ` : ""
                    }${
                        shiftFormatted ? `during shift ${shiftFormatted} ` : ""
                    }${formattedStartDate && formattedEndDate ? `from ${startDate} to ${endDate}` : ""} is <i><b>${averageIdleTime}</b></i>.`,
                };
            } else {
                return {
                    type: "bot",
                    text: `No IdleTime data found for the specified criteria.`,
                };
            }
        }
    
        // Extract query parameters for Cycletime.
       const matchCy = normalizedQuery.match(/\b(cycle time)\b.*\b(for|where|at|in|fetch)?\b/i);
    
        if (matchCy) {
    
            // Filter production data based on available query parameters
            const filteredData = productionData.filter((item) => {
                return (
                    (!lineFormatted || item.line === lineFormatted) &&
                    (!machineFormatted || item.machineName === machineFormatted) &&
                    (!shiftFormatted || item.shift === shiftFormatted) &&
                    (!formattedStartDate || new Date(item.createdDate) >= new Date(formattedStartDate)) &&
                    (!formattedEndDate || new Date(item.createdDate) <= new Date(formattedEndDate))
                );
            });
    
            console.log("Filtered Data:", filteredData);
    
            if (filteredData.length > 0) {
                // Sum up the 'actual' values
                const totalCycleTime = filteredData.reduce((sum, item) => sum + item.totalCycleTime, 0);
                const averageCycleTime = (totalCycleTime / filteredData.length).toFixed(2); 
                console.log("Average Cycle Time of the machine:", averageCycleTime);
    
                return {
                    type: "bot",
                    text: `Average Cycle Time  ${
                        lineFormatted ? `for line ${lineFormatted} ` : ""
                    }${
                        machineFormatted ? `on machine ${machineFormatted} ` : ""
                    }${
                        shiftFormatted ? `during shift ${shiftFormatted} ` : ""
                    }${formattedStartDate && formattedEndDate ? `from ${startDate} to ${endDate}` : ""} is <i><b>${averageCycleTime} %</b></i>.`,
                };
            } else {
                return {
                    type: "bot",
                    text: `No CycleTime data found for the specified criteria.`,
                };
            }
        }
        
    
        // Extract query parameters for partspercycle.
       const matchPer = normalizedQuery.match(/\b(Parts Per Cycle)\b.*\b(for|where|at|in|fetch)?\b/i);
    
        if (matchPer) {        
            // Filter production data based on available query parameters
            const filteredData = productionData.filter((item) => {
                return (
                    (!lineFormatted || item.line === lineFormatted) &&
                    (!machineFormatted || item.machineName === machineFormatted) &&
                    (!shiftFormatted || item.shift === shiftFormatted) &&
                    (!formattedStartDate || new Date(item.createdDate) >= new Date(formattedStartDate)) &&
                    (!formattedEndDate || new Date(item.createdDate) <= new Date(formattedEndDate))
                );
            });
    
            console.log("Filtered Data:", filteredData);
    
            if (filteredData.length > 0) {
                // Sum up the 'actual' values
                const totalparts_percycle= filteredData.reduce((sum, item) => sum + item.parts_percycle, 0);
                const averagePartsPerCyc = (totalparts_percycle / filteredData.length).toFixed(2); 
                console.log("Parts Parts Percycle:", averagePartsPerCyc);
    
                return {
                    type: "bot",
                    text: `Average Parts Percycle  ${
                        lineFormatted ? `for line ${lineFormatted} ` : ""
                    }${
                        machineFormatted ? `on machine ${machineFormatted} ` : ""
                    }${
                        shiftFormatted ? `during shift ${shiftFormatted} ` : ""
                    }${formattedStartDate && formattedEndDate ? `from ${startDate} to ${endDate}` : ""} is <i><b>${averagePartsPerCyc} %</b></i>.`,
                };
            } else {
                return {
                    type: "bot",
                    text: `No parts percycle data found for the specified criteria.`,
                };
            }
        }
    
    
        // Extract query parameters for ScheduledDownTime.
       const matchscheduledDowntime = normalizedQuery.match(/\b(Scheduled)\b.*\b(for|where|at|in|fetch|downtime)?\b/i);
    
        if (matchscheduledDowntime) {
            
        console.log("Start Date:", formattedStartDate);
        console.log("End Date:", formattedEndDate);
        console.log("Line:", lineFormatted);
        console.log("Machine:", machineFormatted);
        console.log("Shift:", shiftFormatted);
    
        // Filter production data based on available query parameters
        const filteredData = productionData.filter((item) => {
            return (
                (!lineFormatted || item.line === lineFormatted) &&
                (!machineFormatted || item.machineName === machineFormatted) &&
                (!shiftFormatted || item.shift === shiftFormatted) &&
                (!formattedStartDate || new Date(item.createdDate) >= new Date(formattedStartDate)) &&
                (!formattedEndDate || new Date(item.createdDate) <= new Date(formattedEndDate))
            );
        });
    
        console.log("Filtered Data:", filteredData);
    
        if (filteredData.length > 0) {
            // Sum up the 'actual' values
            const totalscheduledDowntime= filteredData.reduce((sum, item) => sum + item.scheduledDowntime, 0);
            // Ensure totalscheduledDowntime is a valid number and round it to two decimal places
            const averageSchTm = (totalscheduledDowntime / filteredData.length).toFixed(2); 
    
            console.log("Average scheduled downtime of the machine:",averageSchTm);
    
            return {
                type: "bot",
                text: `Average scheduledDowntime  ${
                    lineFormatted ? `for line ${lineFormatted} ` : ""
                }${
                    machineFormatted ? `on machine ${machineFormatted} ` : ""
                }${
                    shiftFormatted ? `during shift ${shiftFormatted} ` : ""
                }${formattedStartDate && formattedEndDate ? `from ${startDate} to ${endDate}` : ""} is <i><b>${averageSchTm} %</b></i>.`,
            };
        } else {
            return {
                type: "bot",
                text: `No scheduledDowntime data found for the specified criteria.`,
            };
        }
    }
    
        // Extract query parameters for ScheduledDownTime.
       const matchDowntime = normalizedQuery.match(/\b(Actual)\b.*\b(for|where|at|in|fetch|downtime)?\b/i);
    
        if (matchDowntime) {
            
    
        // Filter production data based on available query parameters
        const filteredData = productionData.filter((item) => {
            return (
                (!lineFormatted || item.line === lineFormatted) &&
                (!machineFormatted || item.machineName === machineFormatted) &&
                (!shiftFormatted || item.shift === shiftFormatted) &&
                (!formattedStartDate || new Date(item.createdDate) >= new Date(formattedStartDate)) &&
                (!formattedEndDate || new Date(item.createdDate) <= new Date(formattedEndDate))
            );
        });
    
        console.log("Filtered Data:", filteredData);
    
        if (filteredData.length > 0) {
            // Sum up the 'actual' values
            const totalDowntime= filteredData.reduce((sum, item) => sum + item.downTime, 0);
            const averageTtlDownTm = (totalDowntime / filteredData.length).toFixed(2); 
            console.log("Average actual downtime of the machine:", averageTtlDownTm);
    
            return {
                type: "bot",
                text: `Average actual downtime  ${
                    lineFormatted ? `for line ${lineFormatted} ` : ""
                }${
                    machineFormatted ? `on machine ${machineFormatted} ` : ""
                }${
                    shiftFormatted ? `during shift ${shiftFormatted} ` : ""
                }${formattedStartDate && formattedEndDate ? `from ${startDate} to ${endDate}` : ""} is <i><b>${averageTtlDownTm} %</b></i>.`,
            };
        } else {
            return {
                type: "bot",
                text: `No Downtime data found for the specified criteria.`,
            };
        }
    }
        */
       const buildContextText = () => {
    return `${
        lineFormatted ? `for line ${lineFormatted} ` : ""
    }${
        machineFormatted ? `on machine ${machineFormatted} ` : ""
    }${
        shiftFormatted ? `during shift ${shiftFormatted} ` : ""
    }${
        formattedStartDate && formattedEndDate
            ? `from ${startDate} to ${endDate}`
            : ""
    }`;
};
       //Mongo Idle Time
      const matchID = normalizedQuery.match(/\b(IdleTime|Idle Time)\b/i);

if (matchID) {
    const value = await fetchMongoMetric({
        metric: "idletime",
        startDate: formattedStartDate,
        endDate: formattedEndDate,
        line: lineFormatted,
        machine: machineFormatted,
        shift: shiftFormatted
    });

    return {
        type: "bot",
        text: value
            ? `Average Idle Time ${buildContextText()} is <b>${value}</b>.`
            : `No IdleTime data found ${buildContextText()}.`
    };
}
const matchCycle = normalizedQuery.match(/\b(CycleTime|Cycle Time)\b/i);

if (matchCycle) {
    const value = await fetchMongoMetric({
        metric: "cycletime",
        startDate: formattedStartDate,
        endDate: formattedEndDate,
        line: lineFormatted,
        machine: machineFormatted,
        shift: shiftFormatted
    });

    return {
        type: "bot",
        text: value
            ? `Average Cycle Time ${buildContextText()} is <b>${value}</b>.`
            : `No CycleTime data found ${buildContextText()}.`
    };
}
const matchDown = normalizedQuery.match(/\b(DownTime|Down Time|Actual)\b/i);

if (matchDown) {
    const value = await fetchMongoMetric({
        metric: "actualdowntime",
        startDate: formattedStartDate,
        endDate: formattedEndDate,
        line: lineFormatted,
        machine: machineFormatted,
        shift: shiftFormatted
    });

    return {
        type: "bot",
        text: value
            ? `Total Actual Downtime ${buildContextText()} is <b>${value}</b>.`
            : `No Downtime data found ${buildContextText()}.`
    };
}
const matchScheduled = normalizedQuery.match(/\b(ScheduledDowntime|Scheduled Downtime|Scheduled)\b/i);

if (matchScheduled) {
    const value = await fetchMongoMetric({
        metric: "scheduleddowntime",
        startDate: formattedStartDate,
        endDate: formattedEndDate,
        line: lineFormatted,
        machine: machineFormatted,
        shift: shiftFormatted
    });

    return {
        type: "bot",
        text: value
            ? `Scheduled Downtime ${buildContextText()} is <b>${value}</b>.`
            : `No Scheduled Downtime data found ${buildContextText()}.`
    };
}
const matchAvailable = normalizedQuery.match(/\b(AvailableTime|Available Time)\b/i);

if (matchAvailable) {
    const value = await fetchMongoMetric({
        metric: "availabletime",
        startDate: formattedStartDate,
        endDate: formattedEndDate,
        line: lineFormatted,
        machine: machineFormatted,
        shift: shiftFormatted
    });

    return {
        type: "bot",
        text: value
            ? `Available Time ${buildContextText()} is <b>${value}</b>.`
            : `No Available Time data found ${buildContextText()}.`
    };
}
const matchProduction = normalizedQuery.match(/\b(ProductionTime|Production Time)\b/i);


if (matchProduction) {
    const value = await fetchMongoMetric({
        metric: "productiontime",
        startDate: formattedStartDate,
        endDate: formattedEndDate,
        line: lineFormatted,
        machine: machineFormatted,
        shift: shiftFormatted
    });

    return {
        type: "bot",
        text: value
            ? `Production Time ${buildContextText()} is <b>${value}</b>.`
            : `No Production Time data found ${buildContextText()}.`
    };
}
const matchParts = normalizedQuery.match(/\b(PartsPerCycle|Parts Per Cycle)\b/i);


if (matchParts) {
    const value = await fetchMongoMetric({
        metric: "partspercycle",
        startDate: formattedStartDate,
        endDate: formattedEndDate,
        line: lineFormatted,
        machine: machineFormatted,
        shift: shiftFormatted
    });

    return {
        type: "bot",
        text: value
            ? `Average Parts Per Cycle ${buildContextText()} is <b>${value}</b>.`
            : `No Parts Per Cycle data found ${buildContextText()}.`
    };
}
const matchStatus = normalizedQuery.match(/\b(Status|Machine Status)\b/i);

if (matchStatus) {
    const value = await fetchMongoMetric({
        metric: "machinestatus",
        startDate: formattedStartDate,
        endDate: formattedEndDate,
        line: lineFormatted,
        machine: machineFormatted,
        shift: shiftFormatted
    });

    return {
        type: "bot",
        text: value
            ? `Machine ${buildContextText()} is <b>${value}</b>.`
            : `No status data found ${buildContextText()}.`
    };
}
    

        const createLogQuery = normalizedQuery.match(/CREATE 🎫 LogType:\s*(\w+)\s*WITH Description:\s*(.+)/i);
        
        if (createLogQuery) {
            const [, logType, logDescription] = createLogQuery;
        
            // Generate current timestamp
            const currentTimestamp = new Date().toISOString();
        
            // Generate a unique LogID
            const logID = Math.floor(100000 + Math.random() * 900000); // Auto-generated 6-digit number
        
            // Prepare API request payload with default values
            const payload = {
                LogID: logID, // Use generated LogID
                LogType: logType,
                LogCategory: "General", // Default category
                Priority: "Medium", // Default priority
                LogDescription: logDescription,
                LogStatus: "Open", // Default status
                RaisedBy: "System", // Default user
                RaisedOn: currentTimestamp, // Current date-time
                ResolvedBy: "Not Assigned", // Default value
                ResolvedOn: null, // Initially null
                Comments: "No comments", // Default comment
                IntimatedOn: currentTimestamp, // Current date-time
            };
        
            console.log("Payload for API:", payload);
        
            // Make API call to insert data
            fetch("http://localhost:5000/log", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            })
                .then((response) => response.json())
                .then((data) => {
                    console.log("API Response:", data);
        
                    // Bot response with LogID
                    const botResponse = {
                        type: "bot",
                        text: `Log entry created successfully with LogID: ${logID}`,
                    };
        
                    console.log("Bot Response:", botResponse);
                })
                .catch((error) => {
                    console.error("Error inserting log:", error);
                    return {
                        type: "bot",
                        text: "Failed to create log entry.",
                    };
                });
        
                return {
                    type: "bot",
                    text: `Log entry created successfully with LogID: ${logID}`
                };
        
            } 
        
        

            const matchLogQuery = normalizedQuery.match(
                /VIEW 🎫 LogType:\s*(\w+)\s*WITH LogId:\s*(\d+)/i
            );
            
            if (matchLogQuery) {
                const [, logType, logId] = matchLogQuery;
            
                // Format extracted parameters
                const formattedLogType = logType ? logType.toUpperCase() : null;
                const formattedLogId = logId ? parseInt(logId, 10) : null;
            
                console.log("Extracted Parameters:");
                console.log("Log Type:", formattedLogType);
                console.log("Log ID:", formattedLogId);
                console.log(logData)
                // Filter logs based on LogID and LogType
                const filteredlog = logData.filter((log) => 
                    
                    (!formattedLogId || log.LogID === formattedLogId)
                );
                
                console.log("Filtered Logs:", filteredlog);
            
                if (filteredlog.length > 0) {
                    const logDetails = filteredlog[0]; // Assuming LogID is unique, take the first match
            
                    return {
                        type: "bot",
                        text: `**Log Details**
                        **Description:** ${logDetails.LogDescription}
                        **Status:** ${logDetails.LogStatus}
                        **Raised By:** ${logDetails.RaisedBy}
                        **Raised On:** ${new Date(logDetails.RaisedOn).toLocaleString()}`,
                    };
                } else {
                    return {
                        type: "bot",
                        text: `No log found with LogID: ${formattedLogId} and LogType: ${formattedLogType}.`,
                    };
                }
            } else {
                console.error("Query did not match the expected format.");
            }
            
        
            const updateLogQuery = normalizedQuery.match(
                /UPDATE 🎫 LogType:\s*(\w+)\s*WITH LogId:\s*(\d+)\s*WITH Description:\s*(.+)\s*WITH LogStatus:\s*(.+)/i
            );
            
            if (updateLogQuery) {
                const [, logType, logId, logDescription, logStatus] = updateLogQuery;
            
                // Format extracted parameters
                const formattedLogType = logType ? logType.toUpperCase() : null;
                const formattedLogId = logId ? parseInt(logId, 10) : null;
                const formattedLogDescription = logDescription ? logDescription.trim() : null;
                const formattedLogStatus = logStatus ? logStatus.trim() : null;
            
                console.log("Extracted Parameters:");
                console.log("Log Type:", formattedLogType);
                console.log("Log ID:", formattedLogId);
                console.log("New Description:", formattedLogDescription);
                console.log("New Log Status:", formattedLogStatus);
            
                // Prepare API request payload with default values
                const payload = {
                    LogID: formattedLogId,
                    LogType: formattedLogType,
                    LogDescription: formattedLogDescription,
                    LogStatus: formattedLogStatus,
                };
            
                console.log("Payload for API:", payload);
            
                // Make API call to update data
                fetch("http://localhost:5000/update_log", {
                    method: "PUT", // Using PATCH for updates
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                })
                    .then((response) => response.json())
                    .then((data) => {
                        console.log("API Response:", data);
            
                        return {
                            type: "bot",
                            text: `✅ Log entry updated successfully! \n🔹 **Log ID:** ${formattedLogId} \n📌 **Description:** ${formattedLogDescription} \n✅ **Status:** ${formattedLogStatus}`,
                        };
                    })
                    .catch((error) => {
                        console.error("Error updating log:", error);
                        return {
                            type: "bot",
                            text: "❌ Failed to update log entry.",
                        };
                    });
            
                return {
                    type: "bot",
                    text: `✅ Log entry updated successfully! 
                    **Log ID:** ${formattedLogId}
                    **Description:** ${formattedLogDescription}
                    **Status:** ${formattedLogStatus}`,
                };
            }
        
            const createReminderQuery = normalizedQuery.match(/⏰ reminderdate:\s*([\d-:T]+)\s*with remindertext:\s*(.+)/i);

            if (createReminderQuery) {
                const [, reminderDate, reminderText] = createReminderQuery;

                // Generate current timestamp
                const currentTimestamp = new Date().toISOString();

                // Generate a unique RemID
                const reminderID = Math.floor(100000 + Math.random() * 900000); // Auto-generated 6-digit number

                // Prepare API request payload with default values
                const payload = {
                    RemID: reminderID, // Unique ID
                    RemDate: reminderDate,
                    RemDesc: reminderText,
                    CreatedBy: "System", // Default user
                    CreatedOn: currentTimestamp, // Current timestamp
                    status: "Pending", // Default status
                };

                console.log("Payload for API:", payload);

                // Make API call to insert data
                fetch("http://localhost:5000/reminder", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                })
                    .then((response) => response.json())
                    .then((data) => {
                        console.log("API Response:", data);

                        // Bot response with RemID
                        const botResponse = {
                            type: "bot",
                            text: `Reminder created successfully with RemID: ${reminderID}`,
                        };

                        console.log("Bot Response:", botResponse);
                    })
                    .catch((error) => {
                        console.error("Error inserting reminder:", error);
                        return {
                            type: "bot",
                            text: "Failed to create reminder.",
                        };
                    });

                return {
                    type: "bot",
                    text: `Reminder created successfully with RemID: ${reminderID}`
                };
            }

        
            const matchReminderQuery = normalizedQuery.match(/VIEW ⏰ ReminderId:\s*(\d+)/i);

            if (matchReminderQuery) {
                const [, reminderID] = matchReminderQuery;
            
                // Convert extracted ID to integer
                const formattedReminderId = reminderID ? parseInt(reminderID, 10) : null;
            
                console.log("Extracted Parameters:");
                console.log("Reminder ID:", formattedReminderId);
                console.log(dataRem);
            
                const filteredReminder = dataRem.filter((log) => 
                        
                    (!formattedReminderId || log.RemID === formattedReminderId)
                );

                console.log("Filtered Reminders:", filteredReminder);
            
                if (filteredReminder.length > 0) {
                    const reminderDetails = filteredReminder[0]; // Assuming unique RemID, take first match
            
                    return {
                        type: "bot",
                        text: `🔹 **Reminder Details** 🔹<br/>
                        📅 **Date:** ${new Date(reminderDetails.RemDate).toLocaleString()}<br/>
                        📝 **Description:** ${reminderDetails.RemDesc}<br/>
                        👤 **Created By:** ${reminderDetails.CreatedBy}<br/>
                        📅 **Created On:** ${new Date(reminderDetails.CreatedOn).toLocaleString()}<br/>
                        ✅ **Status:** ${reminderDetails.status}`,
                    };
                } else {
                    return {
                        type: "bot",
                        text: `No reminder found with ReminderID: ${formattedReminderId}.`,
                    };
                }
            } else {
                console.error("Query did not match the expected format.");
            }
            
        
                
                const robomachineQueryRegex = /ROBOMACHINE \(ROBODRILL: Standard\)/i;
                if (robomachineQueryRegex.test(normalizedQuery)) {
                    return {
                        type: "bot",
                        text: `RoboDrill-Advanced  <li>High speed</li> <li>High Torque</li> <li>High acceleration</li> <li>Tapping</li> <b><i><u><a href="https://www.sumipol.com/wp-content/uploads/2019/11/Robodrill-Brochure-EN.pdf" target="_blank">Download Robodrill Brochure</a></b></i></u>`,
                        imageUrl:{FanucImage},
                    };
                }

                const roboQueryRegex = /ROBOMACHINE \(ROBODRILL: Advanced\)/i;
                if (roboQueryRegex.test(normalizedQuery)) {
                    return {
                        type: "bot",
                        text: `RoboDrill-Advanced <li>z-axis stroke</li> <li>Change tools in 0.7 seconds</li> <li>weighing up to 4 kg</li> 
           <b><i><u><a href="https://www.sumipol.com/wp-content/uploads/2019/11/Robodrill-Brochure-EN.pdf" target="_blank">Download Robodrill Brochure</a></b></i></u>`,
                        imageUrl:{FanucImage1},
                    };
                }
                // Match query with updated format
            const roboP = normalizedQuery.match(
                /PRODUCTS NEWS ?/i
            );
                
                if (roboP) {
                return {
                    type: "bot",
                    text: `FANUC ROBOCUT α-C800iC 
                        <b><i><u><a href="https://www.fanuc.co.jp/en/product/new_product/2024/202406_roboshot_alphas15ib.html" target="_blank">Download Robodrill Brochure</a></b></i></u>`,
                    imageUrl: FanucImage1,
                };
                }

                const robos = /PRODUCTS NEWS\(ROBODRILL: Standard\)/i;
                if (robos.test(normalizedQuery)) {
                    return {
                        type: "bot",
                        text: `FANUC ROBOSHOT α-S15iB 
           <b><i><u><a href="https://www.fanuc.co.jp/en/product/new_product/2024/202406_robocut_alphac800ic.html" target="_blank">Download Robodrill Brochure</a></b></i></u>`,
                        imageUrl:{FanucImage1},
                    };
                }
                // Handle the "Welcome" query
                const welcomeQueryRegex = /hello|hi|welcome|good morning|good evening/i;
                if (welcomeQueryRegex.test(normalizedQuery)) {
                    return {
                        type: "bot",
                        text: "Hello! How can I assist you with production data today?",
                    };
                }

                const likeRegex = /liked message|disliked message/i;
                if (likeRegex.test(normalizedQuery)) {
                    console.log("Normalized liked message matched the query");
                    return {
                        type: "bot",
                        text: "Thanks for the feedback..",
                    };
                }

                // Handle the "Goodbye" query
                const goodbyeQueryRegex = /goodbye|bye|see you|take care|exit|liked|disliked|liked message|disliked message/i;
                if (goodbyeQueryRegex.test(normalizedQuery)) {
                    return {
                        type: "bot",
                        text: "Goodbye! Have a great day! Feel free to reach out anytime.",
                    };
                }
                // Default response for unknown queries
                return {
                    type: "bot",
                    text: `I couldn't understand your query. Could you rephrase it? or check our webpage for more details
                    <b><i><u><a href="https://indxo.ai/" target="_blank">INDXO AI</a></b></i></u>`,

                };
            };
        

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    
    useEffect(() => {
        if (isOpen && !hasShownGreeting) {
            // Set a default greeting message when the chatbot is maximized
            const greetingMessage = { type: "bot", text: "Hi! Welcome to IndxoAI.. How could I help you today? " };
            setMessages((prev) => [greetingMessage, ...prev]);
            // setShowMetrics(true);
            setHasShownGreeting(true);
        }
        scrollToBottom();
    }, [isOpen, hasShownGreeting]);

    // Add this if you want the greeting to reset when the component unmounts
    // and remounts (e.g., page refresh)
    useEffect(() => {
        return () => {
        setHasShownGreeting(false);
        };
    }, []);


 const handleSendMessage = async (msg) => {

    // ✅ CASE 1: message object (from DataTableNew)
    if (typeof msg === "object") {
        setMessages(prev => [...prev, msg]);
        return;
    }

    // ✅ CASE 2: empty string guard
    if (!msg.trim()) return;

    // ✅ CASE 3: user typed/spoke a message
    const userMessage = { type: "user", text: msg };
    setMessages(prev => [...prev, userMessage]);
    setInput("");

    // ✅ CASE 4: run through DetectIntent
    const botResponse = await DetectIntent(msg);
    if (botResponse) {
        setMessages(prev => [...prev, botResponse]);
    }
};



 const handleVoiceInput = () => {
  if (!isListening) {
    setIsListening(true);

    startListening(
      (transcript) => {
        setInput(transcript);
        handleSendMessage(transcript);
        setIsListening(false);
      },
      (error) => {
        console.error("Speech recognition error:", error);
        setIsListening(false);
      }
    );
  } else {
    stopListening();
    setIsListening(false);
  }
};
    const handleSpeech = (text) => {
    // This Regex removes anything inside < > brackets
    const plainText = text.replace(/<[^>]*>/g, ''); 
    speak(plainText);
};

    const handleKeyPress = (e) => {
        if (e.key === "Enter") {
            handleSendMessage(input.trim());
        }
    };

    const toggleMenu = () => {
        setMenuOpen(!menuOpen);  // Toggle menu visibility
    };

    const handleMenuOptionClick = (option) => {
        
        setShowTable(false);         // Hide table first
        setSelectedOption(option);   // Set new option
        setTimeout(() => {
          setShowTable(true);       // Show table again
        }, 100);                    // Small delay for visual feedback
        setMenuOpen(false);
      };
    
     
    
    const handleRefresh = () => {
        setMessages([]); // Clear the messages
        setShowTable(false);         // Hide table
        setSelectedOption(null);     // Reset selected option
        setTimeout(() => {
        setShowTable(true);        // Show table again
        }, 100);                    // Small delay for visual feedback
        setMenuOpen(true);          // Close the menu
        };
    
 
    const formatDate = (timestamp) => {
            // Handle different timestamp formats
            try {
              let date;
              
              // If timestamp is a number (unix timestamp)
              if (typeof timestamp === 'number') {
                date = new Date(timestamp);
              }
              // If timestamp is a string
              else if (typeof timestamp === 'string') {
                // Try parsing ISO string or other formats
                date = new Date(timestamp);
              }
              // If timestamp is already a Date object
              else if (timestamp instanceof Date) {
                date = timestamp;
              }
              // If no timestamp provided, use current time
              else {
                date = new Date();
              }
        
              // Check if date is valid
              if (isNaN(date.getTime())) {
                return 'Just now'; // Fallback text
              }
        
              return date.toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
              });
            } catch (error) {
              console.error('Error formatting date:', error);
              return 'Just now'; // Fallback text
            }
          };



    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600&display=swap');

                * { box-sizing: border-box; }

                .inx-window {
                    font-family: 'DM Sans', sans-serif;
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    overflow: hidden;
                }

                /* Scrollbar */
                .inx-body::-webkit-scrollbar { width: 3px; }
                .inx-body::-webkit-scrollbar-track { background: transparent; }
                .inx-body::-webkit-scrollbar-thumb { background: #00d9b8; border-radius: 3px; }

                /* Message slide in */
                @keyframes msgIn {
                    from { opacity: 0; transform: translateY(12px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                .inx-msg { animation: msgIn 0.24s cubic-bezier(0.22,1,0.36,1); }

                /* Mic pulse */
                @keyframes micPulse {
                    0%,100% { box-shadow: 0 0 0 0 rgba(255,70,70,0.5); }
                    50%     { box-shadow: 0 0 0 9px rgba(255,70,70,0); }
                }
                .inx-mic-on { animation: micPulse 1.1s infinite; }

                /* Shimmer accent */
                @keyframes shimmer {
                    0%   { background-position: -300% center; }
                    100% { background-position:  300% center; }
                }
                .inx-shimmer {
                    height: 2px;
                    background: linear-gradient(90deg, #005c50, #00d9b8, #00fff0, #00d9b8, #005c50);
                    background-size: 300% auto;
                    animation: shimmer 3.5s linear infinite;
                    flex-shrink: 0;
                }

                /* Send hover */
                .inx-send { transition: all 0.2s; }
                .inx-send:hover {
                    transform: scale(1.08) !important;
                    box-shadow: 0 0 20px rgba(0,217,184,0.7) !important;
                }

                /* Input focus */
                .inx-input:focus {
                    outline: none;
                    border-color: #00d9b8 !important;
                    box-shadow: 0 0 0 3px rgba(0,217,184,0.18);
                }

                /* Feedback btns */
                .inx-fb { transition: transform 0.15s; }
                .inx-fb:hover { transform: scale(1.22); }

                /* Nav tab */
                .inx-tab { transition: all 0.18s; border-top: 2px solid transparent; }
                .inx-tab:hover { background: rgba(0,217,184,0.1) !important; }
                .inx-tab:hover .inx-tab-icon,
                .inx-tab:hover .inx-tab-lbl { color: #00d9b8 !important; }
                .inx-tab-active {
                    background: rgba(0,217,184,0.12) !important;
                    border-top: 2px solid #00d9b8 !important;
                }
                .inx-tab-active .inx-tab-icon,
                .inx-tab-active .inx-tab-lbl { color: #00d9b8 !important; }

                /* Refresh spin on hover */
                .inx-refresh { transition: all 0.2s; }
                .inx-refresh:hover { transform: rotate(180deg) scale(1.1); background: rgba(0,217,184,0.25) !important; }

                /* Expand button */
                .inx-expand { transition: all 0.2s; }
                .inx-expand:hover { background: rgba(0,217,184,0.28) !important; transform: scale(1.1); }
            `}</style>

            <div>
                {/* ── FLOATING CHAT TRIGGER ─────────────────────────────── */}
                <ChatBubbleButton isOpen={isOpen} setIsOpen={setIsOpen} Msg={Msg} />

                {/* ── CHAT WINDOW ───────────────────────────────────────── */}
                {/* FIX 1: {isOpen && ...} eliminates the black ghost bar before opening */}
                {isOpen && (
                <div
                    style={{
                        position: 'fixed',
                        bottom: 0,
                        right: 0,
                        width:  isExpanded ? '50vw'  : '500px',
                        height: isExpanded ? 'calc(100vh - 80px)' : '700px',
                        maxHeight: 'calc(100vh - 80px)',
                        borderRadius: '20px 20px 0 0',
                        overflow: 'hidden',
                        zIndex: 997,
                        boxShadow: '0 -10px 50px rgba(0,0,0,0.45), 0 0 0 1px rgba(0,217,184,0.14)',
                        transition: 'width 0.32s cubic-bezier(0.22,1,0.36,1), height 0.32s cubic-bezier(0.22,1,0.36,1)',
                    }}
                >
                    <div className="inx-window">

                        {/* ══ HEADER ════════════════════════════════════════ */}
                        <div style={{ flexShrink: 0 }}>
                            <div style={{
                                background: 'linear-gradient(160deg, #141414 0%, #2a2a2a 50%, #1a1a1a 100%)',
                                padding: '14px 20px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                            }}>
                                {/* Left: logo + ONLINE badge */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                    <img
                                        src={logo}
                                        alt="Logo"
                                        style={{ height: 44, width: 'auto', filter: 'drop-shadow(0 0 10px rgba(0,217,184,0.3))' }}
                                    />
                                    <div style={{
                                        display: 'flex', alignItems: 'center', gap: 6,
                                        background: 'rgba(0,217,184,0.1)',
                                        border: '1px solid rgba(0,217,184,0.28)',
                                        borderRadius: 20, padding: '4px 12px',
                                    }}>
                                        <div style={{
                                            width: 7, height: 7, borderRadius: '50%',
                                            background: '#00d9b8',
                                            boxShadow: '0 0 8px #00d9b8',
                                        }} />
                                        <span style={{
                                            fontSize: 11, color: '#00d9b8',
                                            fontFamily: "'Rajdhani', sans-serif",
                                            fontWeight: 700, letterSpacing: 2,
                                        }}>ONLINE</span>
                                    </div>
                                </div>

                                {/* Right: Refresh + Expand/Minimize */}
                                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                    <button
                                        className="inx-refresh"
                                        onClick={handleRefresh}
                                        title="Reset chat"
                                        style={{
                                            width: 34, height: 34, borderRadius: '50%',
                                            border: '1px solid rgba(0,217,184,0.3)',
                                            background: 'rgba(0,217,184,0.08)',
                                            color: '#00d9b8', cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        }}
                                    >
                                        <RefreshCcw size={16} />
                                    </button>

                                    {/* EXPAND / MINIMIZE TOGGLE */}
                                    <button
                                        className="inx-expand"
                                        onClick={() => setIsExpanded(prev => !prev)}
                                        title={isExpanded ? "Minimize" : "Expand to half screen"}
                                        style={{
                                            width: 34, height: 34, borderRadius: '50%',
                                            border: `1px solid ${isExpanded ? '#00d9b8' : 'rgba(0,217,184,0.3)'}`,
                                            background: isExpanded ? 'rgba(0,217,184,0.22)' : 'rgba(0,217,184,0.08)',
                                            color: '#00d9b8', cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        }}
                                    >
                                        {isExpanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                                    </button>
                                </div>
                            </div>
                            <div className="inx-shimmer" />
                        </div>


                        {/* ══ DATA TABLE AREA ═══════════════════════════════ */}
                        {showTable && selectedOption && (
                            <div style={{
                                background: '#f0f2f5',
                                borderBottom: '1px solid #dde0e5',
                                maxHeight: isExpanded ? 340 : 230,
                                overflowY: 'auto',
                                flexShrink: 0,
                                transition: 'max-height 0.32s ease',
                            }}>
                                <div style={{ padding: '10px 14px' }}>
                                    <DataTableNew
                                        selectedOption={selectedOption}
                                        onFetchData={() => console.log('Data fetched')}
                                        handleSendMessage={handleSendMessage}
                                    />
                                </div>
                            </div>
                        )}

                        {/* ══ CHAT BODY ═════════════════════════════════════ */}
                        <div
                            className="inx-body"
                            style={{
                                flex: 1,
                                overflowY: 'auto',
                                padding: '16px 16px 10px',
                                background: '#eef0f4',
                                minHeight: 0,
                            }}
                        >
                            {messages.map((message, index) => (
                                <div
                                    key={index}
                                    className="inx-msg"
                                    style={{
                                        display: 'flex',
                                        alignItems: 'flex-end',
                                        marginBottom: 14,
                                        justifyContent: message.type === 'user' ? 'flex-end' : 'flex-start',
                                    }}
                                >
                                    {/* Bot avatar */}
                                    {message.type === 'bot' && (
                                        <div style={{
                                            width: 34, height: 34, borderRadius: '50%',
                                            background: 'linear-gradient(135deg, #00957e, #00d9b8)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            marginRight: 9, flexShrink: 0,
                                            boxShadow: '0 3px 10px rgba(0,217,184,0.45)',
                                        }}>
                                            <Brain size={17} color="#fff" />
                                        </div>
                                    )}

                                    {/* Bubble */}
                                    <div style={{
                                        maxWidth: isExpanded ? '58%' : '72%',
                                        padding: '11px 16px',
                                        borderRadius: message.type === 'user'
                                            ? '18px 18px 4px 18px'
                                            : '18px 18px 18px 4px',
                                        background: message.type === 'user'
                                            ? '#ffffff'
                                            : 'linear-gradient(140deg, #007a66 0%, #00b89c 100%)',
                                        color: message.type === 'user' ? '#1a1a1a' : '#fff',
                                        fontSize: 14,
                                        lineHeight: 1.6,
                                        fontWeight: message.type === 'user' ? 400 : 400,
                                        boxShadow: message.type === 'user'
                                            ? '0 2px 8px rgba(0, 0, 0, 0.1)'
                                            : '0 4px 16px rgba(0,160,130,0.4)',
                                        border: message.type === 'user' ? '1px solid #e0e3e8' : 'none',
                                        transition: 'max-width 0.3s ease',
                                    }}>
                                        <div dangerouslySetInnerHTML={{ __html: message.text }} />

                                        {message.imageUrl && (
                                            <img src={FanucImage1} alt="Machine" style={{
                                                width: '100%', maxWidth: 300,
                                                borderRadius: 10, marginTop: 10,
                                                boxShadow: '0 3px 12px rgba(0,0,0,0.18)',
                                            }} />
                                        )}

                                        {/* Timestamp + feedback row */}
                                        <div style={{ marginTop: 7, fontSize: 11, opacity: 0.72 }}>
                                            {formatDate(message.timestamp)}
                                            {message.type === 'bot' && (
                                                <div style={{ display: 'flex', gap: 7, marginTop: 6, alignItems: 'center' }}>
                                                    <button className="inx-fb" onClick={() => handleLike(message.id)}
                                                        style={{ width: 26, height: 26, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.15)', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                                        onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,0.9)'; e.currentTarget.style.color='#007a66'; }}
                                                        onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,0.15)'; e.currentTarget.style.color='#fff'; }}>
                                                        <ThumbsUp size={13} />
                                                    </button>
                                                    <button className="inx-fb" onClick={() => handleDislike(message.id)}
                                                        style={{ width: 26, height: 26, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.15)', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                                        onMouseEnter={e => { e.currentTarget.style.background='rgba(255,80,80,0.85)'; e.currentTarget.style.borderColor='transparent'; }}
                                                        onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,0.15)'; e.currentTarget.style.borderColor='rgba(255,255,255,0.4)'; }}>
                                                        <ThumbsDown size={13} />
                                                    </button>
                                                    <WhatsAppShare message={message.text} phoneNumber="+919900028978" />
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* TTS btn */}
                                    {message.type === 'bot' && (
                                        <button onClick={() => handleSpeech(message.text)} title="Read aloud"
                                            style={{ width: 30, height: 30, borderRadius: '50%', background: 'rgba(0,185,155,0.18)', border: '1px solid rgba(0,217,184,0.4)', color: '#00d9b8', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', marginLeft: 7, flexShrink: 0, transition: 'all 0.2s' }}
                                            onMouseEnter={e => e.currentTarget.style.background='rgba(0,185,155,0.38)'}
                                            onMouseLeave={e => e.currentTarget.style.background='rgba(0,185,155,0.18)'}>
                                            <Volume2 size={14} />
                                        </button>
                                    )}

                                    {/* User avatar */}
                                    {message.type === 'user' && (
                                        <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#d0d4dc', display: 'flex', alignItems: 'center', justifyContent: 'center', marginLeft: 9, flexShrink: 0 }}>
                                            <UserCog size={16} color="#444" />
                                        </div>
                                    )}
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* ══ INPUT AREA ════════════════════════════════════ */}
                        <div style={{
                            background: 'linear-gradient(160deg, #141414 0%, #282828 100%)',
                            padding: '12px 16px 10px',
                            borderTop: '1px solid rgba(0,217,184,0.2)',
                            flexShrink: 0,
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                                <input
                                    className="inx-input"
                                    type="text"
                                    value={input}
                                    onChange={e => setInput(e.target.value)}
                                    onKeyDown={handleKeyPress}
                                    placeholder="Ask me anything..."
                                    style={{
                                        flex: 1,
                                        borderRadius: 26,
                                        border: '1px solid rgba(0,217,184,0.32)',
                                        padding: '10px 20px',
                                        fontSize: 14,
                                        background: 'rgba(255,255,255,0.97)',
                                        color: '#111',
                                        fontFamily: "'DM Sans', sans-serif",
                                        transition: 'all 0.2s',
                                    }}
                                />
                                <button
                                    className="inx-send"
                                    onClick={() => handleSendMessage(input)}
                                    style={{
                                        width: 42, height: 42, borderRadius: '50%',
                                        background: 'linear-gradient(135deg, #00b89c, #00d9b8)',
                                        border: 'none', color: '#fff', cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        flexShrink: 0,
                                        boxShadow: '0 3px 14px rgba(0,217,184,0.5)',
                                    }}
                                >
                                    <Send size={18} />
                                </button>
                                <button
                                    onClick={handleVoiceInput}
                                    className={isListening ? 'inx-mic-on' : ''}
                                    style={{
                                        width: 42, height: 42, borderRadius: '50%',
                                        border: isListening ? '1px solid rgba(255,70,70,0.6)' : '1px solid rgba(255,255,255,0.14)',
                                        background: isListening ? 'rgba(255,70,70,0.15)' : 'rgba(255,255,255,0.07)',
                                        color: isListening ? '#ff4646' : '#888',
                                        cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        flexShrink: 0, transition: 'all 0.2s',
                                    }}
                                >
                                    {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                                </button>
                            </div>
                            <div style={{ textAlign: 'center', marginTop: 6, fontSize: 11, color: '#4a4a4a', letterSpacing: 0.8 }}>
                                 &nbsp;
                                <span style={{ color: '#00d9b8', fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, letterSpacing: 2, fontSize: 12 }}></span>
                            </div>
                        </div>

                        {/* ══ BOTTOM NAV ════════════════════════════════════ */}
                        {/* paddingRight: 80px leaves space so FAB (right:0, 62px wide) never overlaps */}
                        <div style={{
                            background: '#111111',
                            borderTop: '1px solid rgba(0,217,184,0.14)',
                            display: 'flex',
                            flexShrink: 0,
                            paddingRight: 80,   /* ← key fix: reserve space for the FAB button */
                        }}>
                            {[
                                { key: 'Production', icon: <Grid size={18} />,     label: 'PRODUCTION' },
                                { key: 'Machine',    icon: <Cpu size={18} />,      label: 'MACHINE' },
                                { key: 'Products',   icon: <Package size={18} />,  label: 'PRODUCTS' },
                                { key: 'Log',        icon: <Activity size={18} />, label: 'LOG' },
                                { key: 'Reminder',   icon: <FileText size={18} />, label: 'REMINDER' },
                            ].map(item => {
                                const isActive = selectedOption === item.key && showTable;
                                return (
                                    <button
                                        key={item.key}
                                        className={`inx-tab ${isActive ? 'inx-tab-active' : ''}`}
                                        onClick={() => handleMenuOptionClick(item.key)}
                                        style={{
                                            flex: 1,
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: 4,
                                            padding: '9px 2px 7px',
                                            border: 'none',
                                            background: isActive ? 'rgba(0,217,184,0.12)' : 'transparent',
                                            borderTop: isActive ? '2px solid #00d9b8' : '2px solid transparent',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        <div className="inx-tab-icon" style={{ color: isActive ? '#00d9b8' : '#555' }}>
                                            {item.icon}
                                        </div>
                                        <span className="inx-tab-lbl" style={{
                                            fontSize: 9,
                                            fontFamily: "'Rajdhani', sans-serif",
                                            fontWeight: 700,
                                            letterSpacing: '1px',
                                            color: isActive ? '#00d9b8' : '#555',
                                        }}>
                                            {item.label}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                    </div>
                </div>
                )}
            </div>
        </>
    );
};

export default IndxoChatbot;
