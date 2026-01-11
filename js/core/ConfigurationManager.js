/**
 * ConfigurationManager - Centralized state management for tree clock configuration
 * Implements observer pattern for reactive updates
 */
export class ConfigurationManager {
  constructor() {
    this.config = this.getDefaultConfig();
    this.listeners = []; // Observer pattern for UI updates
  }

  /**
   * Get default configuration
   * @returns {Object} Default configuration object
   */
  getDefaultConfig() {
    return {
      global: {
        backgroundColor: '#ffffff',
        enableGlow: false,
        enableBlur: false,
        enableShadow: false
      },
      hourParams: {
        da: 0.4,
        dl: 0.75,
        ar: 0.6,
        baseLength: 0.1, // Relative to viewBox (10%)
        maxDepthRange: [1, 6],
        strokeWidthFactor: 1.5,
        color: '#333333'
      },
      minuteParams: {
        da: 0.5,
        dl: 0.8,
        ar: 0.7,
        baseLength: 0.1375, // Relative to viewBox (13.75%)
        maxDepthRange: [1, 8],
        strokeWidthFactor: 1.0,
        color: '#555555'
      },
      secondParams: {
        da: 0.6,
        dl: 0.82,
        ar: 0.8,
        baseLength: 0.175, // Relative to viewBox (17.5%)
        maxDepthRange: [1, 10],
        strokeWidthFactor: 0.8,
        color: '#777777'
      }
    };
  }

  /**
   * Get current configuration
   * @returns {Object} Current configuration
   */
  getConfig() {
    return JSON.parse(JSON.stringify(this.config)); // Deep copy
  }

  /**
   * Update configuration using path notation
   * @param {string} path - Dot-notation path (e.g., 'hourParams.da', 'global.enableGlow')
   * @param {*} value - New value
   */
  updateConfig(path, value) {
    const keys = path.split('.');
    let current = this.config;

    // Navigate to the parent object
    for (let i = 0; i < keys.length - 1; i++) {
      if (!current[keys[i]]) {
        current[keys[i]] = {};
      }
      current = current[keys[i]];
    }

    // Set the value
    const lastKey = keys[keys.length - 1];
    current[lastKey] = value;

    // Notify listeners
    this.notify();
  }

  /**
   * Update multiple configuration values at once
   * @param {Object} updates - Object with path/value pairs
   */
  updateMultiple(updates) {
    Object.entries(updates).forEach(([path, value]) => {
      const keys = path.split('.');
      let current = this.config;

      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) {
          current[keys[i]] = {};
        }
        current = current[keys[i]];
      }

      const lastKey = keys[keys.length - 1];
      current[lastKey] = value;
    });

    this.notify();
  }

  /**
   * Replace entire configuration
   * @param {Object} newConfig - New configuration object
   */
  replaceConfig(newConfig) {
    this.config = this.mergeWithDefaults(newConfig);
    this.notify();
  }

  /**
   * Merge user config with defaults
   * @param {Object} userConfig - User configuration
   * @returns {Object} Merged configuration
   */
  mergeWithDefaults(userConfig) {
    const defaults = this.getDefaultConfig();

    return {
      global: { ...defaults.global, ...(userConfig.global || {}) },
      hourParams: { ...defaults.hourParams, ...(userConfig.hourParams || {}) },
      minuteParams: { ...defaults.minuteParams, ...(userConfig.minuteParams || {}) },
      secondParams: { ...defaults.secondParams, ...(userConfig.secondParams || {}) }
    };
  }

  /**
   * Subscribe to configuration changes (observer pattern)
   * @param {Function} listener - Callback function that receives updated config
   * @returns {Function} Unsubscribe function
   */
  subscribe(listener) {
    this.listeners.push(listener);

    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Notify all listeners of configuration changes
   */
  notify() {
    const config = this.getConfig();
    this.listeners.forEach(listener => {
      try {
        listener(config);
      } catch (error) {
        console.error('Error in configuration listener:', error);
      }
    });
  }

  /**
   * Export configuration as JSON string
   * @returns {string} JSON string
   */
  exportConfig() {
    return JSON.stringify(this.config, null, 2);
  }

  /**
   * Import configuration from JSON string
   * @param {string} jsonString - JSON string
   * @returns {boolean} True if successful, false otherwise
   */
  importConfig(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      this.replaceConfig(parsed);
      return true;
    } catch (error) {
      console.error('Failed to import configuration:', error);
      return false;
    }
  }

  /**
   * Save configuration to localStorage
   * @param {string} key - Storage key (default: 'treeClockConfig')
   */
  saveToLocalStorage(key = 'treeClockConfig') {
    try {
      localStorage.setItem(key, this.exportConfig());
      return true;
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
      return false;
    }
  }

  /**
   * Load configuration from localStorage
   * @param {string} key - Storage key (default: 'treeClockConfig')
   * @returns {boolean} True if successful, false otherwise
   */
  loadFromLocalStorage(key = 'treeClockConfig') {
    try {
      const stored = localStorage.getItem(key);
      if (stored) {
        return this.importConfig(stored);
      }
      return false;
    } catch (error) {
      console.error('Failed to load from localStorage:', error);
      return false;
    }
  }

  /**
   * Reset to default configuration
   */
  reset() {
    this.config = this.getDefaultConfig();
    this.notify();
  }

  /**
   * Validate configuration object
   * @param {Object} config - Configuration to validate
   * @returns {Object} {valid: boolean, errors: string[]}
   */
  validateConfig(config) {
    const errors = [];

    // Validate global settings
    if (config.global) {
      // Warn if old width/height fields are present
      if (config.global.width !== undefined || config.global.height !== undefined) {
        errors.push('Width/Height fields should be removed - use migration script to convert configs');
      }
    }

    // Validate hand parameters
    ['hourParams', 'minuteParams', 'secondParams'].forEach(hand => {
      if (config[hand]) {
        const params = config[hand];

        if (params.da !== undefined && (params.da < 0.1 || params.da > 1.0)) {
          errors.push(`${hand}.da must be between 0.1 and 1.0`);
        }
        if (params.dl !== undefined && (params.dl < 0.5 || params.dl > 0.95)) {
          errors.push(`${hand}.dl must be between 0.5 and 0.95`);
        }
        if (params.ar !== undefined && (params.ar < 0.0 || params.ar > 1.0)) {
          errors.push(`${hand}.ar must be between 0.0 and 1.0`);
        }
        // New validation for relative baseLength
        if (params.baseLength !== undefined) {
          if (params.baseLength > 1) {
            errors.push(`${hand}.baseLength appears to be absolute pixels (${params.baseLength}) - should be relative (0-1). Use migration script.`);
          }
          if (params.baseLength < 0.05 || params.baseLength > 0.3) {
            errors.push(`${hand}.baseLength must be between 0.05 and 0.3 (currently ${params.baseLength})`);
          }
        }
        if (params.maxDepthRange && params.maxDepthRange.length === 2) {
          const [min, max] = params.maxDepthRange;
          if (min < 1 || min > 8 || max < 3 || max > 12 || min >= max) {
            errors.push(`${hand}.maxDepthRange must be [min, max] where 1 ≤ min < max and 3 ≤ max ≤ 12`);
          }
        }
        if (params.strokeWidthFactor !== undefined && (params.strokeWidthFactor < 0.3 || params.strokeWidthFactor > 2.0)) {
          errors.push(`${hand}.strokeWidthFactor must be between 0.3 and 2.0`);
        }
      }
    });

    return {
      valid: errors.length === 0,
      errors
    };
  }
}
