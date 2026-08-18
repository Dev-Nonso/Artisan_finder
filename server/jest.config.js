/**
 * FILE PURPOSE:
 * Jest Test Runner Configuration File.
 * 
 * WHY THIS IS NEEDED:
 * Configures the Node environment for backend API integration testing with Supertest,
 * sets custom timeout limits for database operations, and specifies test file patterns.
 */

module.exports = {
  // Use Node environment for testing backend Express server APIs
  testEnvironment: 'node',

  // Pattern matching test files ending in .test.js or .spec.js inside the tests folder
  testMatch: ['**/tests/**/*.test.js'],

  // Increase timeout to 30s to allow memory MongoDB server initialization during automated tests
  testTimeout: 30000,

  // Verbose output provides detailed status for every test case run
  verbose: true,

  // Automatically clear mock calls and instances between every single test
  clearMocks: true,
};
