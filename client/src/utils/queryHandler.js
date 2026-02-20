// src/utils/queryHandler.js
import { menuOptions, errorMessages } from './constants';

export const processQuery = (query) => {
  const normalizedQuery = query.toLowerCase().trim();
  
  // Check each menu option for matching queries
  for (const option of menuOptions) {
    // Check if query contains any of the option's keywords
    const matchingQuery = option.queries.find(q => 
      normalizedQuery.includes(q.toLowerCase())
    );
    
    if (matchingQuery) {
      // Find specific response based on query details
      const responseKey = Object.keys(option.responses).find(key =>
        normalizedQuery.includes(key)
      );
      
      return {
        type: 'bot',
        text: option.responses[responseKey] || option.responses.default,
        category: option.id
      };
    }
  }
  
  // Return error message if no match found
  return {
    type: 'bot',
    text: errorMessages[0],
    error: true
  };
};

export const getMenuResponse = (menuId) => {
  const option = menuOptions.find(opt => opt.id === menuId);
  if (option) {
    return {
      type: 'bot',
      text: option.responses.default,
      category: menuId
    };
  }
  return {
    type: 'bot',
    text: errorMessages[0],
    error: true
  };
};