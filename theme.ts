// theme.ts

// A central place for styling constants using Tailwind CSS classes.
// This helps maintain consistency and makes future theming easier.

export const theme = {
  // General layout and container styles
  container: {
    main: "min-h-screen bg-gray-50 flex flex-col items-center pt-10 sm:pt-16 px-4 pb-4",
  },

  // Typography
  typography: {
    collegeHeader: "text-xl sm:text-2xl font-semibold text-gray-700 mb-2",
    header: "text-3xl sm:text-4xl font-bold text-gray-800",
    subheader: "text-md sm:text-lg text-gray-600 mt-2",
    sectionTitle: "text-xl font-bold text-gray-800 text-center mb-4",
    body: "text-sm text-gray-600 mb-4 leading-relaxed",
    label: "block text-right text-sm font-medium text-gray-700 mb-2",
    footer: "text-center text-gray-500 text-sm mt-auto py-4",
  },

  // Card and Panel styles
  card: {
    base: "w-full max-w-lg bg-white p-6 sm:p-8 rounded-2xl shadow-md border border-gray-100",
  },
  
  // EmployeeCard specific styles
  employeeCard: {
      container: "w-full max-w-md bg-white rounded-xl shadow-lg p-6 border border-gray-200 transform transition-all hover:scale-105 duration-300",
      item: "flex items-center",
      itemLabel: "text-sm text-gray-500",
      itemName: "text-lg font-bold text-gray-800",
      itemId: "text-lg font-bold text-blue-600 tracking-wider",
      icon: "h-6 w-6 mr-3 text-blue-500",
      copyButton: "p-2 rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-500 transition-colors duration-200 flex items-center text-sm disabled:cursor-default disabled:hover:bg-transparent",
      copyIcon: 'h-5 w-5 text-gray-500',
      checkIcon: 'h-5 w-5 text-green-600',
      copiedText: 'text-xs text-green-600 ml-2 font-semibold',
  },

  // Form elements
  forms: {
    input: "w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out",
    button: {
      primary: "w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors duration-300 flex items-center justify-center",
      secondary: "w-full bg-gray-700 text-white font-bold py-3 px-4 rounded-lg hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:bg-gray-400 transition-colors duration-300 flex items-center justify-center",
      tertiary: "w-full bg-transparent border border-blue-600 text-blue-600 font-bold py-3 px-4 rounded-lg hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-300 disabled:cursor-not-allowed transition-colors duration-300 flex items-center justify-center",
    }
  },

  // Feedback and status indicators
  feedback: {
    spinnerContainer: "w-full max-w-lg mt-8 h-48 flex items-center justify-center",
    placeholder: "text-center text-gray-500",
    error: "w-full text-center bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg",
    importStatus: "mt-4 text-center text-sm font-medium",
  },

  // Icons
  icons: {
    info: "h-12 w-12 text-gray-400",
    spinner: "w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2",
  },

  // Management Section
  management: {
    container: "w-full max-w-lg bg-white p-6 sm:p-8 rounded-2xl shadow-md border border-gray-100 mt-8",
    toggleButton: "w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-300 flex items-center justify-center",
    table: "w-full text-sm text-left text-gray-500 mt-4",
    tableHeader: "text-xs text-gray-700 uppercase bg-gray-50",
    tableHeaderCell: "px-4 py-3",
    tableBody: "bg-white divide-y divide-gray-200",
    tableRow: "hover:bg-gray-50",
    tableCell: "px-4 py-3 font-medium text-gray-900 whitespace-nowrap",
    tableInput: "w-full px-2 py-1 border border-gray-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500",
    actionButtonContainer: "flex items-center gap-4",
    actionButton: {
      edit: "font-medium text-blue-600 hover:underline",
      delete: "font-medium text-red-600 hover:underline",
      save: "font-medium text-green-600 hover:underline",
      cancel: "font-medium text-gray-600 hover:underline",
    },
    addForm: "mt-6 p-4 border-t border-gray-200 flex flex-col sm:flex-row gap-4 items-end",
    addFormContainer: "flex-grow",
  },
};
