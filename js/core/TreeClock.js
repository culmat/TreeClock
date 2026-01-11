/**
 * TreeClock - Main orchestrator managing three TreeHand instances
 * Creates and animates the artistic tree clock
 */
import { TreeHand } from './TreeHand.js';
import { SVGFilters } from '../effects/SVGFilters.js';
import { TimeUtils } from '../utils/TimeUtils.js';

// Fixed viewBox size for consistent coordinate system
const VIEWBOX_SIZE = 1000;

export class TreeClock {
  /**
   * @param {string} containerId - ID of container element
   * @param {Object} config - Configuration object
   */
  constructor(containerId, config = {}) {
    this.containerId = containerId;
    this.container = null;
    this.svg = null;
    this.config = this.mergeWithDefaults(config);

    // Three tree hand instances
    this.hands = {
      hour: null,
      minute: null,
      second: null
    };

    // Fixed center point based on viewBox
    this.centerX = VIEWBOX_SIZE / 2;
    this.centerY = VIEWBOX_SIZE / 2;

    // Animation state
    this.updateInterval = null;
    this.isRunning = false;

    // Resize handling
    this.resizeHandler = null;
    this.resizeDebounceTimer = null;
  }

  /**
   * Merge user config with default configuration
   * @param {Object} userConfig - User-provided configuration
   * @returns {Object} Merged configuration
   */
  mergeWithDefaults(userConfig) {
    const defaultConfig = {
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

    return {
      global: { ...defaultConfig.global, ...userConfig.global },
      hourParams: { ...defaultConfig.hourParams, ...userConfig.hourParams },
      minuteParams: { ...defaultConfig.minuteParams, ...userConfig.minuteParams },
      secondParams: { ...defaultConfig.secondParams, ...userConfig.secondParams }
    };
  }

  /**
   * Initialize the clock - create SVG and start animation
   */
  initialize() {
    this.createSVG();
    this.createFilters();
    this.createHands();
    this.startClock();
    this.setupResizeListener();
  }

  /**
   * Create SVG container with responsive viewBox
   */
  createSVG() {
    this.container = d3.select(`#${this.containerId}`);

    this.svg = this.container
      .append('svg')
      .attr('viewBox', `0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`)
      .attr('width', '100%')
      .attr('height', '100%')
      .attr('preserveAspectRatio', 'xMidYMid meet')
      .style('background-color', this.config.global.backgroundColor);
  }

  /**
   * Create SVG filter definitions
   */
  createFilters() {
    SVGFilters.createFilters(this.svg);
  }

  /**
   * Create three TreeHand instances (hour, minute, second)
   */
  createHands() {
    // Create SVG groups for each hand (render in order: hour, minute, second)
    const hourGroup = this.svg.append('g').attr('id', 'hour-hand');
    const minuteGroup = this.svg.append('g').attr('id', 'minute-hand');
    const secondGroup = this.svg.append('g').attr('id', 'second-hand');

    // Instantiate TreeHand objects
    this.hands.hour = new TreeHand({
      id: 'hour',
      svgGroup: hourGroup,
      centerX: this.centerX,
      centerY: this.centerY,
      ...this.config.hourParams
    });

    this.hands.minute = new TreeHand({
      id: 'minute',
      svgGroup: minuteGroup,
      centerX: this.centerX,
      centerY: this.centerY,
      ...this.config.minuteParams
    });

    this.hands.second = new TreeHand({
      id: 'second',
      svgGroup: secondGroup,
      centerX: this.centerX,
      centerY: this.centerY,
      ...this.config.secondParams
    });

    // Generate initial trees
    const { hours, minutes, seconds } = TimeUtils.getCurrentTime();

    this.hands.hour.updateDepth(seconds);
    this.hands.minute.updateDepth(seconds);
    this.hands.second.updateDepth(seconds);

    this.hands.hour.setRotation(TimeUtils.getHourAngle(hours, minutes));
    this.hands.minute.setRotation(TimeUtils.getMinuteAngle(minutes));
    this.hands.second.setRotation(TimeUtils.getSecondAngle(seconds));

    // Initial render
    this.hands.hour.render(true);
    this.hands.minute.render(true);
    this.hands.second.render(true);

    // Apply visual effects if enabled
    this.applyEffects();
  }

  /**
   * Apply visual effects based on configuration
   */
  applyEffects() {
    if (this.config.global.enableGlow) {
      SVGFilters.applyFilter(this.svg.select('#hour-hand'), 'glow');
      SVGFilters.applyFilter(this.svg.select('#minute-hand'), 'glow');
      SVGFilters.applyFilter(this.svg.select('#second-hand'), 'glow');
    }

    if (this.config.global.enableBlur) {
      SVGFilters.applyFilter(this.svg.select('#second-hand'), 'blur');
    }

    if (this.config.global.enableShadow) {
      SVGFilters.applyFilter(this.svg.select('#hour-hand'), 'shadow');
      SVGFilters.applyFilter(this.svg.select('#minute-hand'), 'shadow');
      SVGFilters.applyFilter(this.svg.select('#second-hand'), 'shadow');
    }
  }

  /**
   * Start the clock update loop (ticks every second)
   */
  startClock() {
    if (this.isRunning) return;

    this.isRunning = true;
    this.tick(); // Initial tick

    this.updateInterval = setInterval(() => {
      this.tick();
    }, 1000);
  }

  /**
   * Stop the clock update loop
   */
  stopClock() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
      this.isRunning = false;
    }
  }

  /**
   * Update clock on each second
   */
  tick() {
    const { hours, minutes, seconds } = TimeUtils.getCurrentTime();
    this.updateTime(hours, minutes, seconds);
  }

  /**
   * Update clock to specific time (for manual control)
   * @param {number} hours - Hour value (0-23)
   * @param {number} minutes - Minute value (0-59)
   * @param {number} seconds - Second value (0-59)
   */
  updateTime(hours, minutes, seconds) {
    // Update rotations
    this.hands.hour.setRotation(TimeUtils.getHourAngle(hours, minutes));
    this.hands.minute.setRotation(TimeUtils.getMinuteAngle(minutes));
    this.hands.second.setRotation(TimeUtils.getSecondAngle(seconds));

    // Update depths (growth/shrink animation)
    this.hands.hour.updateDepth(seconds);
    this.hands.minute.updateDepth(seconds);
    this.hands.second.updateDepth(seconds);

    // Render updates with transitions
    this.hands.hour.render(false);
    this.hands.minute.render(false);
    this.hands.second.render(false);
  }

  /**
   * Update configuration dynamically
   * @param {Object} newConfig - New configuration object
   */
  updateConfiguration(newConfig) {
    this.config = this.mergeWithDefaults(newConfig);

    // Update SVG background
    if (this.svg) {
      this.svg.style('background-color', this.config.global.backgroundColor);
    }

    // Update hand parameters
    if (this.hands.hour) {
      this.hands.hour.updateConfig(this.config.hourParams);
    }
    if (this.hands.minute) {
      this.hands.minute.updateConfig(this.config.minuteParams);
    }
    if (this.hands.second) {
      this.hands.second.updateConfig(this.config.secondParams);
    }

    // Reapply effects
    this.removeEffects();
    this.applyEffects();
  }

  /**
   * Remove all visual effects
   */
  removeEffects() {
    SVGFilters.applyFilter(this.svg.select('#hour-hand'), null);
    SVGFilters.applyFilter(this.svg.select('#minute-hand'), null);
    SVGFilters.applyFilter(this.svg.select('#second-hand'), null);
  }

  /**
   * Setup window resize listener for responsive behavior
   */
  setupResizeListener() {
    this.resizeHandler = this.handleResize.bind(this);
    window.addEventListener('resize', this.resizeHandler);
    window.addEventListener('orientationchange', this.resizeHandler);
  }

  /**
   * Handle resize with debouncing
   */
  handleResize() {
    // Debounce resize events (300ms delay)
    if (this.resizeDebounceTimer) {
      clearTimeout(this.resizeDebounceTimer);
    }

    this.resizeDebounceTimer = setTimeout(() => {
      this.onResize();
    }, 300);
  }

  /**
   * Called after resize (debounced)
   * SVG scales automatically due to viewBox, so nothing to do
   */
  onResize() {
    // SVG automatically scales due to width="100%", height="100%", and preserveAspectRatio
    // No need to regenerate trees or recalculate anything
    console.log('Window resized - SVG auto-scaled');
  }

  /**
   * Destroy the clock and clean up
   */
  destroy() {
    this.stopClock();

    // Remove resize listeners
    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
      window.removeEventListener('orientationchange', this.resizeHandler);
    }

    // Clear any pending debounce timer
    if (this.resizeDebounceTimer) {
      clearTimeout(this.resizeDebounceTimer);
    }

    if (this.container) {
      this.container.selectAll('*').remove();
    }
  }
}
