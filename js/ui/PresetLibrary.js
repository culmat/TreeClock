/**
 * PresetLibrary - Collection of pre-defined tree clock configurations
 * Provides various aesthetic styles for quick selection
 */
export class PresetLibrary {
  /**
   * Get all available presets
   * @returns {Array} Array of preset objects
   */
  static getAllPresets() {
    return [
      this.getPreset('classic'),
      this.getPreset('minimal'),
      this.getPreset('dense'),
      this.getPreset('asymmetric'),
      this.getPreset('fastPulse'),
      this.getPreset('gentleBreathing'),
      this.getPreset('monochrome'),
      this.getPreset('softGlow')
    ];
  }

  /**
   * Get preset by name
   * @param {string} name - Preset name
   * @returns {Object} Preset configuration
   */
  static getPreset(name) {
    const presets = {
      classic: {
        name: 'Classic',
        description: 'Balanced, traditional tree clock with moderate complexity',
        config: {
          global: {
            width: 800,
            height: 800,
            backgroundColor: '#ffffff',
            enableGlow: false,
            enableBlur: false,
            enableShadow: false
          },
          hourParams: {
            da: 0.4,
            dl: 0.75,
            ar: 0.06,
            baseLength: 80,
            maxDepthRange: [2, 6],
            strokeWidthFactor: 1.5,
            color: '#333333'
          },
          minuteParams: {
            da: 0.5,
            dl: 0.8,
            ar: 0.07,
            baseLength: 110,
            maxDepthRange: [3, 8],
            strokeWidthFactor: 1.0,
            color: '#555555'
          },
          secondParams: {
            da: 0.6,
            dl: 0.82,
            ar: 0.08,
            baseLength: 140,
            maxDepthRange: [4, 10],
            strokeWidthFactor: 0.8,
            color: '#777777'
          }
        }
      },

      minimal: {
        name: 'Minimal',
        description: 'Simple, sparse trees with low complexity and wide angles',
        config: {
          global: {
            width: 800,
            height: 800,
            backgroundColor: '#fafafa',
            enableGlow: false,
            enableBlur: false,
            enableShadow: false
          },
          hourParams: {
            da: 0.7,
            dl: 0.85,
            ar: 0.3,
            baseLength: 70,
            maxDepthRange: [1, 4],
            strokeWidthFactor: 1.2,
            color: '#444444'
          },
          minuteParams: {
            da: 0.75,
            dl: 0.85,
            ar: 0.4,
            baseLength: 90,
            maxDepthRange: [2, 5],
            strokeWidthFactor: 1.0,
            color: '#666666'
          },
          secondParams: {
            da: 0.8,
            dl: 0.87,
            ar: 0.5,
            baseLength: 110,
            maxDepthRange: [2, 6],
            strokeWidthFactor: 0.8,
            color: '#888888'
          }
        }
      },

      dense: {
        name: 'Dense Forest',
        description: 'Intricate, complex trees with high depth and narrow angles',
        config: {
          global: {
            width: 800,
            height: 800,
            backgroundColor: '#ffffff',
            enableGlow: false,
            enableBlur: false,
            enableShadow: true
          },
          hourParams: {
            da: 0.3,
            dl: 0.7,
            ar: 0.8,
            baseLength: 90,
            maxDepthRange: [3, 8],
            strokeWidthFactor: 1.8,
            color: '#222222'
          },
          minuteParams: {
            da: 0.35,
            dl: 0.72,
            ar: 0.85,
            baseLength: 120,
            maxDepthRange: [4, 10],
            strokeWidthFactor: 1.2,
            color: '#444444'
          },
          secondParams: {
            da: 0.4,
            dl: 0.75,
            ar: 0.9,
            baseLength: 150,
            maxDepthRange: [5, 12],
            strokeWidthFactor: 0.9,
            color: '#666666'
          }
        }
      },

      asymmetric: {
        name: 'Asymmetric',
        description: 'Each hand has distinctly different parameters for varied appearance',
        config: {
          global: {
            width: 800,
            height: 800,
            backgroundColor: '#f5f5f5',
            enableGlow: false,
            enableBlur: false,
            enableShadow: false
          },
          hourParams: {
            da: 0.3,
            dl: 0.7,
            ar: 0.3,
            baseLength: 60,
            maxDepthRange: [2, 5],
            strokeWidthFactor: 2.0,
            color: '#000000'
          },
          minuteParams: {
            da: 0.6,
            dl: 0.85,
            ar: 0.8,
            baseLength: 100,
            maxDepthRange: [3, 7],
            strokeWidthFactor: 1.0,
            color: '#555555'
          },
          secondParams: {
            da: 0.8,
            dl: 0.9,
            ar: 0.5,
            baseLength: 130,
            maxDepthRange: [4, 9],
            strokeWidthFactor: 0.5,
            color: '#aaaaaa'
          }
        }
      },

      fastPulse: {
        name: 'Fast Pulse',
        description: 'Rapid growth/shrink cycles with quick animations',
        config: {
          global: {
            width: 800,
            height: 800,
            backgroundColor: '#ffffff',
            enableGlow: false,
            enableBlur: false,
            enableShadow: false
          },
          hourParams: {
            da: 0.5,
            dl: 0.8,
            ar: 0.7,
            baseLength: 70,
            maxDepthRange: [1, 5],
            strokeWidthFactor: 1.5,
            color: '#333333'
          },
          minuteParams: {
            da: 0.55,
            dl: 0.82,
            ar: 0.75,
            baseLength: 95,
            maxDepthRange: [2, 6],
            strokeWidthFactor: 1.2,
            color: '#555555'
          },
          secondParams: {
            da: 0.6,
            dl: 0.85,
            ar: 0.8,
            baseLength: 120,
            maxDepthRange: [3, 7],
            strokeWidthFactor: 1.0,
            color: '#777777'
          }
        }
      },

      gentleBreathing: {
        name: 'Gentle Breathing',
        description: 'Slow, meditative growth cycles with subtle changes',
        config: {
          global: {
            width: 800,
            height: 800,
            backgroundColor: '#fafafa',
            enableGlow: true,
            enableBlur: false,
            enableShadow: false
          },
          hourParams: {
            da: 0.45,
            dl: 0.78,
            ar: 0.5,
            baseLength: 75,
            maxDepthRange: [3, 7],
            strokeWidthFactor: 1.3,
            color: '#3a3a3a'
          },
          minuteParams: {
            da: 0.5,
            dl: 0.8,
            ar: 0.6,
            baseLength: 100,
            maxDepthRange: [4, 9],
            strokeWidthFactor: 1.0,
            color: '#5a5a5a'
          },
          secondParams: {
            da: 0.55,
            dl: 0.82,
            ar: 0.7,
            baseLength: 125,
            maxDepthRange: [5, 11],
            strokeWidthFactor: 0.8,
            color: '#7a7a7a'
          }
        }
      },

      monochrome: {
        name: 'Monochrome',
        description: 'Pure black and white with stark contrast',
        config: {
          global: {
            width: 800,
            height: 800,
            backgroundColor: '#ffffff',
            enableGlow: false,
            enableBlur: false,
            enableShadow: false
          },
          hourParams: {
            da: 0.4,
            dl: 0.75,
            ar: 0.6,
            baseLength: 80,
            maxDepthRange: [2, 6],
            strokeWidthFactor: 1.8,
            color: '#000000'
          },
          minuteParams: {
            da: 0.5,
            dl: 0.8,
            ar: 0.7,
            baseLength: 110,
            maxDepthRange: [3, 8],
            strokeWidthFactor: 1.2,
            color: '#404040'
          },
          secondParams: {
            da: 0.6,
            dl: 0.82,
            ar: 0.8,
            baseLength: 140,
            maxDepthRange: [4, 10],
            strokeWidthFactor: 0.8,
            color: '#808080'
          }
        }
      },

      softGlow: {
        name: 'Soft Glow',
        description: 'Gentle glow effect for a dreamy aesthetic',
        config: {
          global: {
            width: 800,
            height: 800,
            backgroundColor: '#f8f8f8',
            enableGlow: true,
            enableBlur: false,
            enableShadow: false
          },
          hourParams: {
            da: 0.42,
            dl: 0.77,
            ar: 0.65,
            baseLength: 75,
            maxDepthRange: [2, 6],
            strokeWidthFactor: 1.4,
            color: '#2a2a2a'
          },
          minuteParams: {
            da: 0.48,
            dl: 0.79,
            ar: 0.7,
            baseLength: 105,
            maxDepthRange: [3, 8],
            strokeWidthFactor: 1.1,
            color: '#4a4a4a'
          },
          secondParams: {
            da: 0.55,
            dl: 0.81,
            ar: 0.75,
            baseLength: 135,
            maxDepthRange: [4, 10],
            strokeWidthFactor: 0.85,
            color: '#6a6a6a'
          }
        }
      }
    };

    return presets[name] || presets.classic;
  }

  /**
   * Get preset names
   * @returns {Array} Array of preset names
   */
  static getPresetNames() {
    return [
      'classic',
      'minimal',
      'dense',
      'asymmetric',
      'fastPulse',
      'gentleBreathing',
      'monochrome',
      'softGlow'
    ];
  }
}
