// src/utils/constants.js
export const menuOptions = [
    {
      id: 'production',
      label: 'Production',
      icon: 'factory',
      queries: ['production status', 'production rate', 'output', 'efficiency'],
      responses: {
        default: 'Current production status: Operating at normal capacity',
        status: 'Production line is running at 85% efficiency',
        rate: 'Current production rate: 150 units per hour',
        efficiency: 'Overall equipment effectiveness (OEE): 87%'
      }
    },
    {
      id: 'machine',
      label: 'Machine Status',
      icon: 'cpu',
      queries: ['machine status', 'maintenance', 'repairs', 'downtime'],
      responses: {
        default: 'All machines are operating normally',
        status: 'Machine status: 12 active, 2 in maintenance',
        maintenance: 'Next scheduled maintenance: Tomorrow at 8:00 AM',
        repairs: 'No pending repairs at this time'
      }
    },
    {
      id: 'work',
      label: 'Work Status',
      icon: 'users',
      queries: ['work status', 'shift', 'attendance', 'performance'],
      responses: {
        default: 'Current shift is operating normally',
        status: 'Active workers: 45, Shift: Morning',
        attendance: 'Attendance rate: 96%',
        performance: 'Team performance rating: 4.2/5'
      }
    },
    {
      id: 'help',
      label: 'Help',
      icon: 'help-circle',
      queries: ['help', 'support', 'guide', 'instructions'],
      responses: {
        default: 'How can I assist you today?',
        guide: 'Available commands: check status, view reports, show metrics',
        support: 'For technical support, contact: support@indxo.com'
      }
    },
    {
      id: 'others',
      label: 'Others',
      icon: 'more-horizontal',
      queries: ['settings', 'about', 'version'],
      responses: {
        default: 'Additional options and settings',
        about: 'INDXO BOT Version 1.0',
        settings: 'System settings and preferences'
      }
    }
  ];
  
  export const errorMessages = [
    'Query not understood. Try asking about: - Production - Machine Status - Work Status - Help',
    'I didn\'t catch that. Could you rephrase your question?',
    'Please select a topic from the menu below.'
  ];