const handleProductionQueries = (query,data) => {
    if (!query) {
        return {
            type: 'error',
            text: 'Query is required but was not provided',
            metadata: {
                type: 'error',
                metrics: undefined
            }
        };
    }

    // Normalize query text for case-insensitive comparison
    // Ensure query is a string before calling toLowerCase()
    const normalizedQuery = String(query).toLowerCase();

    // Utility functions with error protection
    const parseQueryParameters = (queryString) => {
        // Ensure we have a string to work with
        if (!queryString || typeof queryString !== 'string') {
            throw new Error('Invalid query format');
        }

        const params = {};
        // Look for key-value pairs in the format "key: value"
        const paramRegex = /(\w+):\s*([^:\s]+(?:\s+(?:AND|and)\s+)?|\s*'[^']*')/g;
        let match;

        try {
            while ((match = paramRegex.exec(queryString)) !== null) {
                if (match[1] && match[2]) {  // Ensure both key and value exist
                    const key = match[1].toLowerCase();
                    const value = match[2]
                        .replace(/\s+(AND|and)\s*$/, '')
                        .replace(/^'|'$/g, '')
                        .trim();
                    params[key] = value;
                }
            }
        } catch (err) {
            throw new Error(`Failed to parse query parameters: ${err.message}`);
        }

        return params;
    };
      const standardizeDateFormat = (dateStr) => {
          if (!dateStr) return null;
          const parts = dateStr.split('-');
          if (parts.length === 3) {
              return `${parts[2]}-${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}`;
          }
          throw new Error(`Invalid date format: ${dateStr}`);
      };
  
      const extractDateRange = (params) => {
          const startDate = standardizeDateFormat(params.startdate);
          const endDate = standardizeDateFormat(params.enddate);
          const singleDate = standardizeDateFormat(params.date);
  
          if (startDate && endDate) {
              return { startDate, endDate };
          } else if (singleDate) {
              return { startDate: singleDate, endDate: singleDate };
          }
          
          const today = new Date().toISOString().split('T')[0];
          return { startDate: today, endDate: today };
      };
  
      // Main query type detection
      const detectQueryType = (normalizedQuery) => {
          // Production related queries
          if (normalizedQuery.includes('oee')) {
              return 'OEE';
          } else if (normalizedQuery.includes('production count')) {
              if (normalizedQuery.includes('target')) {
                  return 'TARGET_PRODUCTION';
              } else if (normalizedQuery.includes('actual')) {
                  return 'ACTUAL_PRODUCTION';
              } else if (normalizedQuery.includes('rejection')) {
                  return 'REJECTION_PRODUCTION';
              }
              return 'PRODUCTION_COUNT';
          }
          
          // Machine related queries
          else if (normalizedQuery.includes('idle time')) {
              return 'IDLE_TIME';
          } else if (normalizedQuery.includes('cycle time')) {
              return 'CYCLE_TIME';
          } else if (normalizedQuery.includes('parts per cycle')) {
              return 'PARTS_PER_CYCLE';
          } else if (normalizedQuery.includes('downtime')) {
              return 'DOWNTIME';
          }
          
          // Logs related queries
          else if (normalizedQuery.includes('create ticket')) {
              return 'CREATE_TICKET';
          } else if (normalizedQuery.includes('ticket status')) {
              return 'TICKET_STATUS';
          }
          
          // Reminder related queries
          else if (normalizedQuery.includes('add reminder')) {
              return 'ADD_REMINDER';
          } else if (normalizedQuery.includes('reminder')) {
              return 'GET_REMINDERS';
          }
          
          return 'UNKNOWN';
      };
  
      // Process data based on query type
      const processQuery = (queryType, params, data) => {
          try {
              switch(queryType) {
                  case 'OEE':
                      return processOEEData(params, data);
                  case 'PRODUCTION_COUNT':
                  case 'TARGET_PRODUCTION':
                  case 'ACTUAL_PRODUCTION':
                  case 'REJECTION_PRODUCTION':
                      return processProductionData(queryType, params, data);
                  case 'IDLE_TIME':
                  case 'CYCLE_TIME':
                  case 'PARTS_PER_CYCLE':
                  case 'DOWNTIME':
                      return processMachineData(queryType, params, data);
                  case 'CREATE_TICKET':
                  case 'TICKET_STATUS':
                      return processLogData(queryType, params, data);
                  case 'ADD_REMINDER':
                  case 'GET_REMINDERS':
                      return processReminderData(queryType, params, data);
                  default:
                      return {
                          type: 'error',
                          text: 'Unrecognized query type',
                          receivedQuery: query
                      };
              }
          } catch (error) {
              return {
                  type: 'error',
                  text: error.message,
                  details: error.stack,
                  receivedQuery: query
              };
          }
      };
  
      // Specific data processors
      const processOEEData = (params, data) => {
          const { startDate, endDate } = extractDateRange(params);
          const filteredData = data.filter(item => {
              return (!params.line || item.line.toLowerCase() === params.line.toLowerCase()) &&
                     (!params.machine || item.machine.toLowerCase() === params.machine.toLowerCase()) &&
                     (!params.shift || item.shift.toLowerCase() === params.shift.toLowerCase()) &&
                     item.date >= startDate && item.date <= endDate;
          });
  
          if (filteredData.length === 0) {
              throw new Error('No data found for the specified criteria');
          }
  
          return {
              type: 'oeeMetric',
              data: filteredData,
              params: params
          };
      };
  
      const processProductionData = (queryType, params, data) => {
          const { startDate, endDate } = extractDateRange(params);
          const filteredData = data.filter(item => {
              return (!params.line || item.line.toLowerCase() === params.line.toLowerCase()) &&
                     (!params.shift || item.shift.toLowerCase() === params.shift.toLowerCase()) &&
                     item.date >= startDate && item.date <= endDate;
          });
  
          return {
              type: queryType.toLowerCase(),
              data: filteredData,
              params: params
          };
      };
  
      const processMachineData = (queryType, params, data) => {
          const { startDate, endDate } = extractDateRange(params);
          const filteredData = data.filter(item => {
              return (!params.machine || item.machine.toLowerCase() === params.machine.toLowerCase()) &&
                     (!params.line || item.line.toLowerCase() === params.line.toLowerCase()) &&
                     item.date >= startDate && item.date <= endDate;
          });
  
          return {
              type: queryType.toLowerCase(),
              data: filteredData,
              params: params
          };
      };
  
      const processLogData = (queryType, params, data) => {
          return {
              type: queryType.toLowerCase(),
              action: queryType === 'CREATE_TICKET' ? 'create' : 'status',
              params: params
          };
      };
  
      const processReminderData = (queryType, params, data) => {
          return {
              type: queryType.toLowerCase(),
              action: queryType === 'ADD_REMINDER' ? 'create' : 'get',
              params: params
          };
      };
  
      // Main execution
      try {
          const params = parseQueryParameters(query);
          const queryType = detectQueryType(normalizedQuery);
          return processQuery(queryType, params, data);
      } catch (error) {
          return {
              type: 'error',
              text: `Failed to process query: ${error.message}`,
              details: error.stack,
              receivedQuery: query
          };
      }
  };

export default handleProductionQueries;