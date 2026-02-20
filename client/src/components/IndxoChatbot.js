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
import IMhover from '../image_hover.png';
import Msg from '../indxo-icon.png';
import { DatePicker } from "react-datepicker";
//import DetectIntent from "../utils/IntentHandler";
//import { menuOptions, errorMessages } from '../utils/constants';

const IndxoChatbot = () => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [isListening, setIsListening] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);  // State to control menu visibility
    const messagesEndRef = useRef(null);
    const [selectedMenu, setSelectedMenu] = useState(null);  // Track selected menu option
    const [tableData, setTableData] = useState([]);
    const { startListening, stopListening } = useSpeechToText();
    const { speak } = useTextToSpeech();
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

   
    const DetectIntent = (query) => {
        console.log("Production Data Intent:", productionData);

        const normalizedQuery = query.toLowerCase().trim();
        
        // Check if productionData is available before using it
        if (!productionData || productionData.length === 0) {
            return {
                type: "bot",
                text: "Production data is still loading. Please try again later.",
            };
        }



                    // // Extract relevant data for machine metrics
                    // const machines = productionData.map((item) => ({
                    //     createdDate: item.createdDate,
                    //     machineName: item.machineName.toLowerCase(),
                    //     line: item.line.toLowerCase(),
                    //     totalIdleTime: item.totalIdleTime,
                    //     oee: item.oee,
                    //     availableTime: item.availableTime,
                    //     target:item.target,
                    //     shift:item.shift,
                    //     fttLoss:item.fftLoss,
                    //     cycleTime:item.cycleTime

                    // }));
        

                    console.log("Normialized",normalizedQuery)
                    // Updated regex pattern to handle parameters with 'and' between them
                    // const matchoee = normalizedQuery.match(
                    //     /get oee where\s+(?:(?:startdate:\s*([\d-]+)|enddate:\s*([\d-]+)|line:\s*([\w-]+)|machine:\s*([\w-]+)|shift:\s*([\w-]+))(?:\s+and\s+(?:startdate:\s*([\d-]+)|enddate:\s*([\d-]+)|line:\s*([\w-]+)|machine:\s*([\w-]+)|shift:\s*([\w-]+)))*)?/i
                    // );

                     // Create separate regex patterns for each parameter
                    const startDatePattern = /startdate:?\s*([\d-]+)/i;
                    const endDatePattern = /enddate:?\s*([\d-]+)/i;
                    const linePattern = /line:?\s*([\w-]+)/i;
                    const machinePattern = /machine:?\s*([\w-]+)/i;
                    const shiftPattern = /shift:?\s*([\w-]+)/i;
                    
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

                    // const formattedStartDate = startDate
                    //     ? new Date(startDate).toISOString()
                    //     : null;
                    // const formattedEndDate = endDate
                    //     ? new Date(endDate).toISOString()
                    //     : null;
                    // Format start and end dates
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
        

            // const CreateQuery = "CREATE 🎫 LogType: Production WITH Description: dsgfd"; // Example query

            // Extract LogType and Description using regex
            //const CreateQuery = "CREATE 🎫 LogType: Production WITH Description: dsgfd"; // Example query

            // Extract LogType and Description using regex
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

            
            


            // // Match query with updated format
            // const matchRemQuery = normalizedQuery.match(
            //     /VIEW ⏰ (?:, machine: (\w+))?/i
            // );

            // if (matchRemQuery) {
            //     const [, Range, machine] = matchRemQuery;

            //     // Format extracted parameters
            //     const formattedRange = Range ? Range.toLowerCase() : null;
            //     const formattedMachine = machine ? machine.toUpperCase() : null;

            //     console.log("Extracted Parameters:");
            //     // console.log("Time Range:", formattedRange);
            //     console.log("Machine:", formattedMachine);
            //     console.log(dataRem)
            //     // Filter logs based on extracted parameters
            //     const filteredLogs = dataRem.filter((log) => {
            //         return (
            //             (!formattedMachine || log.machine_id === formattedMachine) // Match machine_id
            //         );
            //     });

            //     console.log("Filtered Logs:", filteredLogs);

            //     if (filteredLogs.length > 0) {
            //         // Summarize or format the filtered data for the response
            //         const logCount = filteredLogs.length;

            //         return {
            //             type: "bot",
            //             text: `Found ${logCount} Remainder matching the criteria ${
            //                 formattedRange ? `for time range: ${formattedRange}` : ""
            //             } ${formattedMachine ? `on machine: ${formattedMachine}` : ""}.`,
            //         };
            //     } else {
            //         return {
            //             type: "bot",
            //             text: `No logs found for the specified criteria.`,
            //         };
            //     }
            // } else {
            //     console.error("Query did not match the expected format.");
            // }

        
            const matchReminderQuery = normalizedQuery.match(/VIEW ⏰ ReminderId:\s*(\d+)/i);

            if (matchReminderQuery) {
                const [, reminderID] = matchReminderQuery;
            
                // Convert extracted ID to integer
                const formattedReminderId = reminderID ? parseInt(reminderID, 10) : null;
            
                console.log("Extracted Parameters:");
                console.log("Reminder ID:", formattedReminderId);
                console.log(dataRem);
            
                // // Filter reminders based on ReminderId
                // const filteredReminder =dataRem.filter((reminder) => 
                //     reminder.RemID === formattedReminderId
                // );
                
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

                  // Handle the "Welcome" query
                 
                //   const likeRegex = normalizedQuery.match(/\b(liked message)\b.*\b(for|where|at|in|with)?\b/i);
                //   if (likeRegex.test(normalizedQuery)) {
                //       return {
                //           type: "bot",
                //           text: "Thanks for the feedback..",
                //       };
                //   }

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


    const handleSendMessage = (text) => {
        console.log(text);
        if (!text.trim()) return;

        const userMessage = { type: "user", text };
        //const botResponse = processQuery(text);
        const botResponse = DetectIntent(text);
        //console.log('check');
        console.log(botResponse);
        setMessages((prev) => [...prev, userMessage, botResponse]);
        setInput("");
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
        speak(text);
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

            <div>
                {/* Floating Button */}
                <div className="relative">
                    {/* <img
                        src={IMhover}
                        alt="Hover Image"
                        className="fixed bottom-6 right-8 bg-teal-700 flex items-center justify-center text-white"
                    /> */}
                    <ChatBubbleButton 
                    isOpen={isOpen} 
                    setIsOpen={setIsOpen} 
                    Msg={Msg} 
                    />
                                                           
                </div>
                {/* Chatbot Window */}
                <div
                    className={`fixed bottom-0 right-0 w-full sm:w-[500px] h-[700px] bg-white rounded-t-lg shadow-lg transition-transform transform ${isOpen ? 'translate-y-0' : 'translate-y-full'
                        }`}
                    >
                    {/* Header */}
                    <div
                        className="p-4 flex items-center justify-between text-white"
                        style={{
                            background: 'linear-gradient(to right, rgb(19, 42, 52), #01708c, #013752, #01445e, #01708c)',
                        }}
                    >
                        <div className="flex items-center space-x-4">
                            <Menu className="w-6 h-6" onClick={toggleMenu} />
                            {/* <Home className="w-6 h-6" /> */}                            
                            <div className="flex items-center space-x-2">
                            <img src={logo} alt="ChatBot Logo" className="chat-logo w-30 h-10" />
                            <span className="font-bold text-xl font-serif">
                                <span className="text-yellow-400 text-4xl font-Ubuntu">AI</span>
                            </span>
                            </div>
                            
                        </div>
                        <div className="flex items-center space-x-2">
                        <RefreshCcw className="w-6 h-6 cursor-pointer" onClick={handleRefresh} />
                        <button
                            onClick={() => setIsOpen(false)}
                            className="text-white hover:text-gray-300 focus:outline-none"
                        >
                            <Minimize2 className="w-6 h-6" />
                            {/* <img src={logo} alt="ChatBot Logo" className="chat-logo w-20 h-20" /> */}
                        </button>
                        </div>
                    </div>

                    {/* Menu Bar - Only visible when menuOpen is true */}
                    {menuOpen && (
                        <div className="bg-cyan-200 text-white-700 flex justify-around py-0.5">
                            <div className="flex flex-col items-center cursor-pointer" onClick={() => handleMenuOptionClick('Production')}>
                                <Grid className="w-6 h-6" />
                                <span className="text-sm">PRODUCTION</span>
                            </div>
                            <div className="flex flex-col items-center cursor-pointer" onClick={() => handleMenuOptionClick('Machine')}>
                                <Cpu className="w-6 h-6" />
                                <span className="text-sm">MACHINE</span>
                            </div>
                            <div className="flex flex-col items-center cursor-pointer" onClick={() => handleMenuOptionClick('Products')}>
                                <Package className="w-6 h-6" />
                                <span className="text-sm">PRODUCTS</span>
                            </div>
                            <div className="flex flex-col items-center cursor-pointer" onClick={() => handleMenuOptionClick('Log')}>
                                <Activity className="w-6 h-6" />
                                <span className="text-sm">LOG</span>
                            </div>
                            <div className="flex flex-col items-center cursor-pointer" onClick={() => handleMenuOptionClick('Reminder')}>
                                <FileText className="w-6 h-6" />
                                <span className="text-sm">REMINDER</span>
                            </div>

                        </div>
                        
                    )}

                        <div className="p-4">
                            {/* Conditionally render DataTable only if menuOpen is false */}
                            {!menuOpen && showTable && (
                                <DataTableNew 
                                    selectedOption={selectedOption}
                                    onFetchData={() => console.log('Data fetched')}
                                    handleSendMessage={handleSendMessage} // Pass to DataTable
                                />
                            )}
                        </div>
                    {/* Chat Body */}
                    
                    <div
                        className="p-4 overflow-auto"
                        style={{
                            flex: 1,
                            maxHeight: '430px', // Increased height for better view
                            backgroundColor: 'white', // Plain white background for body
                        }}
                    >
                        {messages.map((message, index) => (
                            <div key={index} className={`mb-3 flex items-center ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                                {message.type === 'bot' && (
                                    <div className="mr-2 w-8 h-8 bg-cyan-700 rounded-full flex items-center justify-center">
                                        <Brain className="w-5 h-5 text-white" />
                                    </div>
                                )}

                                <div
                                    className={`inline-block p-2 rounded-lg ${message.type === "user" ? "bg-gray-200 text-white-700" : "bg-cyan-700 text-white"}`}
                                >
                                    {/* {message.text} */}
                                    <div dangerouslySetInnerHTML={{ __html: message.text }} />
                                    {message.imageUrl && (
                                        <img 
                                            src={FanucImage1}
                                            alt="RoboDrill Machine"
                                            className="w-full max-w-md mx-auto rounded-lg shadow-lg"
                                        />
                                        )}

                                    {/* Render the date and time */}
                                   <div className={`text-xs mt-1 ${
                                    message.type === 'user' 
                                        ? 'text-gray-500' 
                                        : 'text-gray-200'
                                    }`}>
                                    {formatDate(message.timestamp)}
                                    
                                    
                                    {/* Add Like/Dislike icons for bot messages */}
                                    {message.type === 'bot' && (
                                        <div className="flex mt-2 space-x-2">
                                            <button
                                                className="w-6 h-6 flex items-center justify-center bg-gray-200 rounded-full text-black hover:bg-green-300"
                                                onClick={() => handleLike(message.id)}
                                            >
                                                <ThumbsUp className="w-4 h-4" />
                                            </button>
                                            
                                            <button
                                                className="w-6 h-6 flex items-center justify-center bg-gray-200 rounded-full text-black hover:bg-red-300"
                                                onClick={() => handleDislike(message.id)}
                                            >
                                                <ThumbsDown className="w-4 h-4" />
                                            </button>
                                            <WhatsAppShare 
                                                message={message.text }
                                                phoneNumber="+919900028978"
                                                />
                                        </div>
                                    )}
                                </div>
                                </div>
                                {message.type === 'bot' && (
                                    <button
                                        className="ml-2 w-8 h-8 bg-cyan-700 rounded-full flex items-center justify-center text-white"
                                        onClick={() => handleSpeech(message.text)}
                                    >
                                        <Volume2 className="w-5 h-5" />
                                    </button>
                                )}
                                {message.type === 'user' && (
                                    <div className="ml-2 w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                                        <UserCog className="w-5 h-5 text-black" />
                                    </div>
                                )}
                            </div>
                        ))}
                       
                         
                        <div ref={messagesEndRef} />
                    </div>
                    {/* Footer */}
                    <div
                        className="p-1 text-white fixed bottom-0 w-full sm:w-[500px]"
                        style={{
                            background: 'linear-gradient(to right, rgb(19, 42, 52), #01708c, #013752, #01445e, #01708c)',
                        }}
                    >
                        <div className="flex items-center">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={handleKeyPress}
                                placeholder="Type your message..."
                                className="flex-1 rounded-full px-4 py-1.5 focus:outline-none text-black text-sm mr-2"
                            />
                            <button
                                onClick={() => handleSendMessage(input)}
                                className="w-10 h-10 bg-white rounded-full flex items-center justify-center hover:bg-teal-500"
                            >
                                <Send className="w-5 h-5 text-teal-800" />
                            </button>
                            <button
                                onClick={handleVoiceInput}
                                className={`w-10 h-10 bg-white rounded-full hover:bg-teal-500 flex items-center justify-center ml-2 ${isListening ? 'text-red-500' : 'text-teal-800'
                                    }`}
                            >
                                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                            </button>
                        </div>
                        <div className="text-center mt-0.5">
                            {/* <span className="text-sm">Powered by INDXO AI </span> */}
                            <span className="text-sm">Powered by
                                <span className="text-yellow-400  font-Ubuntu"><i><b> INDXO AI</b> </i></span>

                            </span>
                        </div>
                    </div>
                </div>

            </div>
        </>
    );
};

export default IndxoChatbot;
