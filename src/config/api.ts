/**
 * API Configuration
 * Configure the backend API endpoint here
 */

export const API_CONFIG = {
  // Base URL for the PHP backend API
  // Leave empty string to use relative paths (same origin)
  // Or set to full URL like 'http://your-php-server.com'
  // If your PHP files are in the parent directory, use '../'
  baseUrl: import.meta.env.VITE_API_BASE_URL || '',
  
  // Default endpoint for wallboard data
  // File structure:
  // - wallboardv1.php is at: /srv/www/htdocs/vicidial/wallboardv1.php
  // - React app (dist) is at: /srv/www/htdocs/wallboard/
  // - AST_timeonVDADall.php is at: /srv/www/htdocs/vicidial/AST_timeonVDADall.php
  // So from /wallboard/, we need to go up one level and into vicidial directory
  // You can override this with environment variable VITE_API_ENDPOINT
  wallboardEndpoint: import.meta.env.VITE_API_ENDPOINT || '../vicidial/AST_timeonVDADall.php',
  
  // Default refresh rate in seconds
  defaultRefreshRate: 40,
  
  // Request timeout in milliseconds
  timeout: 30000,
  
  // Enable debug logging
  debug: import.meta.env.DEV || false,
};

/**
 * Get the full API URL for a given endpoint
 */
export const getApiUrl = (endpoint: string): string => {
  if (API_CONFIG.baseUrl) {
    // If baseUrl is provided, use it
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
    const cleanBase = API_CONFIG.baseUrl.endsWith('/') 
      ? API_CONFIG.baseUrl.slice(0, -1) 
      : API_CONFIG.baseUrl;
    return `${cleanBase}/${cleanEndpoint}`;
  }
  
  // If no baseUrl, use endpoint as-is (can be relative or absolute)
  // If endpoint starts with '../', it's a relative path - keep it
  // If endpoint starts with '/', it's absolute from root - keep it
  // Otherwise, make it relative to current location
  if (endpoint.startsWith('../') || endpoint.startsWith('/')) {
    return endpoint;
  }
  
  // For relative paths, resolve from current location
  // Since app is at /wallboard/, we need to go up one level for parent directory files
  return endpoint;
};

