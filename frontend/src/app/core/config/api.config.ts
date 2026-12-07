/**
 * API Configuration
 * Dynamically determines the API base URL based on the environment.
 * - Local development (port 4200): Uses http://localhost:5139/api
 * - Production (any other domain): Uses /api (relative path, served by ASP.NET Core)
 */
export const API_BASE_URL = (typeof window !== 'undefined' && window.location.port === '4200')
  ? 'http://localhost:5139/api'
  : '/api';