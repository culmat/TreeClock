/**
 * UIBuilder - Generates configuration interface controls
 * Creates interactive UI for adjusting tree clock parameters
 */
import { ConfigurationManager } from '../core/ConfigurationManager.js';
import { PresetLibrary } from './PresetLibrary.js';

export class UIBuilder {
  constructor(containerId, configManager, treeClock) {
    this.container = document.getElementById(containerId);
    this.configManager = configManager;
    this.treeClock = treeClock;
    this.debounceTimers = {};
  }

  /**
   * Build the complete configuration UI
   */
  build() {
    this.container.innerHTML = '';

    // Create header
    this.createHeader();

    // Create preset selector
    this.createPresetSelector();

    // Create tabbed interface
    this.createTabs();

    // Create time control panel
    this.createTimeControlPanel();

    // Create global settings panel
    this.createGlobalPanel();

    // Create per-hand settings panels
    this.createHandPanel('hour', 'Hour Hand');
    this.createHandPanel('minute', 'Minute Hand');
    this.createHandPanel('second', 'Second Hand');

    // Create effects panel
    this.createEffectsPanel();

    // Create export/import panel
    this.createExportImportPanel();
  }

  /**
   * Create header section
   */
  createHeader() {
    const header = document.createElement('div');
    header.className = 'header';
    header.innerHTML = `
      <h1>Tree Clock Configuration</h1>
      <p>Adjust parameters to customize your artistic clock</p>
    `;
    this.container.appendChild(header);
  }

  /**
   * Create preset selector dropdown
   */
  createPresetSelector() {
    const presetDiv = document.createElement('div');
    presetDiv.className = 'control-group';
    presetDiv.innerHTML = `
      <label>Presets</label>
      <select id="preset-selector">
        <option value="">Choose a preset...</option>
      </select>
    `;

    const select = presetDiv.querySelector('select');
    const presets = PresetLibrary.getAllPresets();
    presets.forEach(preset => {
      const option = document.createElement('option');
      option.value = preset.name;
      option.textContent = `${preset.name} - ${preset.description}`;
      select.appendChild(option);
    });

    select.addEventListener('change', (e) => {
      if (e.target.value) {
        const presetName = e.target.value.toLowerCase().replace(/\s+/g, '');
        const preset = PresetLibrary.getPreset(presetName);
        this.configManager.replaceConfig(preset.config);
        this.treeClock.updateConfiguration(preset.config);
        this.refreshUIValues();
      }
    });

    this.container.appendChild(presetDiv);
  }

  /**
   * Create tabbed interface
   */
  createTabs() {
    const tabsContainer = document.createElement('div');
    tabsContainer.className = 'tabs';
    tabsContainer.innerHTML = `
      <button class="tab active" data-tab="time">Time</button>
      <button class="tab" data-tab="global">Global</button>
      <button class="tab" data-tab="hour">Hour</button>
      <button class="tab" data-tab="minute">Minute</button>
      <button class="tab" data-tab="second">Second</button>
      <button class="tab" data-tab="effects">Effects</button>
      <button class="tab" data-tab="export">Export/Import</button>
    `;

    const tabs = tabsContainer.querySelectorAll('.tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        // Remove active class from all tabs
        tabs.forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

        // Add active class to clicked tab
        tab.classList.add('active');
        const tabName = tab.dataset.tab;
        document.getElementById(`${tabName}-panel`).classList.add('active');
      });
    });

    this.container.appendChild(tabsContainer);
  }

  /**
   * Create time control panel
   */
  createTimeControlPanel() {
    const panel = this.createPanel('time', 'Time Control');
    panel.className = 'tab-content active'; // Make time panel active by default

    const now = new Date();
    const currentHours = now.getHours();
    const currentMinutes = now.getMinutes();
    const currentSeconds = now.getSeconds();

    const controlsDiv = document.createElement('div');
    controlsDiv.innerHTML = `
      <div class="control-group">
        <label style="margin-bottom: 15px; display: block;">
          <input type="checkbox" id="use-wall-clock" checked>
          Use wall clock time (uncheck for manual control)
        </label>
      </div>

      <div id="manual-time-controls" style="opacity: 0.3; pointer-events: none;">
        <div class="control-group">
          <label>Hours (0-23) <span class="value-display" id="hours-display">${currentHours}</span></label>
          <input type="range" id="hours-slider" min="0" max="23" step="1" value="${currentHours}">
        </div>

        <div class="control-group">
          <label>Minutes (0-59) <span class="value-display" id="minutes-display">${currentMinutes}</span></label>
          <input type="range" id="minutes-slider" min="0" max="59" step="1" value="${currentMinutes}">
        </div>

        <div class="control-group">
          <label>Seconds (0-59) <span class="value-display" id="seconds-display">${currentSeconds}</span></label>
          <input type="range" id="seconds-slider" min="0" max="59" step="1" value="${currentSeconds}">
        </div>

        <div class="control-group">
          <label>Current Time: <span id="time-display" style="font-family: monospace; font-size: 18px; font-weight: bold;">${String(currentHours).padStart(2, '0')}:${String(currentMinutes).padStart(2, '0')}:${String(currentSeconds).padStart(2, '0')}</span></label>
        </div>
      </div>
    `;

    panel.appendChild(controlsDiv);

    // Event listeners
    const useWallClockCheckbox = controlsDiv.querySelector('#use-wall-clock');
    const manualControls = controlsDiv.querySelector('#manual-time-controls');
    const hoursSlider = controlsDiv.querySelector('#hours-slider');
    const minutesSlider = controlsDiv.querySelector('#minutes-slider');
    const secondsSlider = controlsDiv.querySelector('#seconds-slider');
    const hoursDisplay = controlsDiv.querySelector('#hours-display');
    const minutesDisplay = controlsDiv.querySelector('#minutes-display');
    const secondsDisplay = controlsDiv.querySelector('#seconds-display');
    const timeDisplay = controlsDiv.querySelector('#time-display');

    const updateTimeDisplay = () => {
      const h = parseInt(hoursSlider.value);
      const m = parseInt(minutesSlider.value);
      const s = parseInt(secondsSlider.value);

      hoursDisplay.textContent = h;
      minutesDisplay.textContent = m;
      secondsDisplay.textContent = s;
      timeDisplay.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

      this.treeClock.updateTime(h, m, s);
    };

    // Toggle between wall clock and manual control
    useWallClockCheckbox.addEventListener('change', (e) => {
      if (e.target.checked) {
        // Use wall clock
        manualControls.style.opacity = '0.3';
        manualControls.style.pointerEvents = 'none';
        this.treeClock.startClock();
      } else {
        // Use manual control
        manualControls.style.opacity = '1';
        manualControls.style.pointerEvents = 'auto';
        this.treeClock.stopClock();

        // Update to current slider values
        updateTimeDisplay();
      }
    });

    // Slider event listeners
    hoursSlider.addEventListener('input', updateTimeDisplay);
    minutesSlider.addEventListener('input', updateTimeDisplay);
    secondsSlider.addEventListener('input', updateTimeDisplay);

    this.container.appendChild(panel);
  }

  /**
   * Create global settings panel
   */
  createGlobalPanel() {
    const panel = this.createPanel('global', 'Global Settings');

    // Responsive sizing info message
    const infoDiv = document.createElement('div');
    infoDiv.className = 'info-message';
    infoDiv.innerHTML = `
      <p><strong>📐 Responsive Sizing</strong></p>
      <p>The clock automatically adapts to your container size.
      Width and height are no longer configurable.</p>
    `;
    panel.appendChild(infoDiv);

    // Background color (grayscale)
    this.addColorControl(panel, 'Background Color', 'global.backgroundColor');

    this.container.appendChild(panel);
  }

  /**
   * Create hand-specific settings panel
   */
  createHandPanel(hand, label) {
    const panel = this.createPanel(hand, label);

    // Tree parameters
    this.addSliderControl(panel, 'Angle Delta (da)', `${hand}Params.da`, 0.1, 1.0, 0.01);
    this.addSliderControl(panel, 'Length Decay (dl)', `${hand}Params.dl`, 0.5, 0.95, 0.01);
    this.addSliderControl(panel, 'Randomness (ar)', `${hand}Params.ar`, 0.0, 1.0, 0.01);
    this.addSliderControl(panel, 'Base Length (relative)', `${hand}Params.baseLength`, 0.05, 0.3, 0.01);
    this.addRangeControl(panel, 'Complexity Range', `${hand}Params.maxDepthRange`, 1, 12);
    this.addSliderControl(panel, 'Stroke Width Factor', `${hand}Params.strokeWidthFactor`, 0.3, 2.0, 0.1);
    this.addColorControl(panel, 'Color (Grayscale)', `${hand}Params.color`);

    this.container.appendChild(panel);
  }

  /**
   * Create effects panel
   */
  createEffectsPanel() {
    const panel = this.createPanel('effects', 'Visual Effects');

    this.addCheckboxControl(panel, 'Enable Glow', 'global.enableGlow');
    this.addCheckboxControl(panel, 'Enable Blur', 'global.enableBlur');
    this.addCheckboxControl(panel, 'Enable Shadow', 'global.enableShadow');

    this.container.appendChild(panel);
  }

  /**
   * Create export/import panel
   */
  createExportImportPanel() {
    const panel = this.createPanel('export', 'Export & Import');

    const buttonsDiv = document.createElement('div');
    buttonsDiv.innerHTML = `
      <button id="export-json-btn">Export JSON</button>
      <button id="copy-config-btn" class="secondary">Copy to Clipboard</button>
      <button id="save-local-btn" class="secondary">Save to Browser</button>
      <button id="load-local-btn" class="secondary">Load from Browser</button>
      <button id="reset-btn" class="secondary">Reset to Defaults</button>
      <br><br>
      <label>Import JSON Configuration:</label>
      <textarea id="import-textarea" rows="10" style="width: 100%; font-family: monospace; font-size: 12px;"></textarea>
      <br>
      <button id="import-json-btn">Import Configuration</button>
    `;

    panel.appendChild(buttonsDiv);

    // Export JSON
    buttonsDiv.querySelector('#export-json-btn').addEventListener('click', () => {
      const json = this.configManager.exportConfig();
      this.downloadJSON(json, 'tree-clock-config.json');
    });

    // Copy to clipboard
    buttonsDiv.querySelector('#copy-config-btn').addEventListener('click', () => {
      const json = this.configManager.exportConfig();
      navigator.clipboard.writeText(json).then(() => {
        alert('Configuration copied to clipboard!');
      });
    });

    // Save to localStorage
    buttonsDiv.querySelector('#save-local-btn').addEventListener('click', () => {
      if (this.configManager.saveToLocalStorage()) {
        alert('Configuration saved to browser storage!');
      } else {
        alert('Failed to save configuration.');
      }
    });

    // Load from localStorage
    buttonsDiv.querySelector('#load-local-btn').addEventListener('click', () => {
      if (this.configManager.loadFromLocalStorage()) {
        this.treeClock.updateConfiguration(this.configManager.getConfig());
        this.refreshUIValues();
        alert('Configuration loaded from browser storage!');
      } else {
        alert('No saved configuration found.');
      }
    });

    // Reset
    buttonsDiv.querySelector('#reset-btn').addEventListener('click', () => {
      if (confirm('Reset to default configuration?')) {
        this.configManager.reset();
        this.treeClock.updateConfiguration(this.configManager.getConfig());
        this.refreshUIValues();
      }
    });

    // Import JSON
    buttonsDiv.querySelector('#import-json-btn').addEventListener('click', () => {
      const textarea = buttonsDiv.querySelector('#import-textarea');
      if (this.configManager.importConfig(textarea.value)) {
        this.treeClock.updateConfiguration(this.configManager.getConfig());
        this.refreshUIValues();
        alert('Configuration imported successfully!');
      } else {
        alert('Failed to import configuration. Please check the JSON format.');
      }
    });

    this.container.appendChild(panel);
  }

  /**
   * Create a panel container
   */
  createPanel(id, title) {
    const panel = document.createElement('div');
    panel.id = `${id}-panel`;
    panel.className = 'tab-content'; // Don't set active here, it's done in createTimeControlPanel
    return panel;
  }

  /**
   * Add slider control
   */
  addSliderControl(panel, label, path, min, max, step) {
    const value = this.getConfigValue(path);
    const controlDiv = document.createElement('div');
    controlDiv.className = 'control-group';
    controlDiv.innerHTML = `
      <label>${label} <span class="value-display" data-path="${path}">${value}</span></label>
      <input type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-path="${path}">
    `;

    const input = controlDiv.querySelector('input');
    input.addEventListener('input', (e) => {
      const valueDisplay = controlDiv.querySelector('.value-display');
      valueDisplay.textContent = e.target.value;
      this.debounceUpdate(path, parseFloat(e.target.value));
    });

    panel.appendChild(controlDiv);
  }

  /**
   * Add number control
   */
  addNumberControl(panel, label, path, min, max, step) {
    const value = this.getConfigValue(path);
    const controlDiv = document.createElement('div');
    controlDiv.className = 'control-group';
    controlDiv.innerHTML = `
      <label>${label}</label>
      <input type="number" min="${min}" max="${max}" step="${step}" value="${value}" data-path="${path}">
    `;

    const input = controlDiv.querySelector('input');
    input.addEventListener('change', (e) => {
      this.configManager.updateConfig(path, parseInt(e.target.value));
      this.treeClock.updateConfiguration(this.configManager.getConfig());
    });

    panel.appendChild(controlDiv);
  }

  /**
   * Add checkbox control
   */
  addCheckboxControl(panel, label, path) {
    const value = this.getConfigValue(path);
    const controlDiv = document.createElement('div');
    controlDiv.className = 'control-group';
    controlDiv.innerHTML = `
      <label>
        <input type="checkbox" ${value ? 'checked' : ''} data-path="${path}">
        ${label}
      </label>
    `;

    const input = controlDiv.querySelector('input');
    input.addEventListener('change', (e) => {
      this.configManager.updateConfig(path, e.target.checked);
      this.treeClock.updateConfiguration(this.configManager.getConfig());
    });

    panel.appendChild(controlDiv);
  }

  /**
   * Add color control (grayscale only)
   */
  addColorControl(panel, label, path) {
    const value = this.getConfigValue(path);
    const controlDiv = document.createElement('div');
    controlDiv.className = 'control-group';
    controlDiv.innerHTML = `
      <label>${label}</label>
      <input type="color" value="${value}" data-path="${path}">
      <input type="text" value="${value}" data-path="${path}" placeholder="#000000">
    `;

    const colorInput = controlDiv.querySelector('input[type="color"]');
    const textInput = controlDiv.querySelector('input[type="text"]');

    colorInput.addEventListener('input', (e) => {
      textInput.value = e.target.value;
      this.configManager.updateConfig(path, e.target.value);
      this.treeClock.updateConfiguration(this.configManager.getConfig());
    });

    textInput.addEventListener('change', (e) => {
      if (/^#[0-9A-F]{6}$/i.test(e.target.value)) {
        colorInput.value = e.target.value;
        this.configManager.updateConfig(path, e.target.value);
        this.treeClock.updateConfiguration(this.configManager.getConfig());
      }
    });

    panel.appendChild(controlDiv);
  }

  /**
   * Add range control (for min/max pairs)
   */
  addRangeControl(panel, label, path) {
    const value = this.getConfigValue(path);
    const [min, max] = value;
    const controlDiv = document.createElement('div');
    controlDiv.className = 'control-group';
    controlDiv.innerHTML = `
      <label>${label} <span class="value-display">[${min}, ${max}]</span></label>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
        <div>
          <small>Min:</small>
          <input type="range" min="1" max="8" step="1" value="${min}" data-path="${path}" data-index="0">
        </div>
        <div>
          <small>Max:</small>
          <input type="range" min="3" max="12" step="1" value="${max}" data-path="${path}" data-index="1">
        </div>
      </div>
    `;

    const valueDisplay = controlDiv.querySelector('.value-display');
    const inputs = controlDiv.querySelectorAll('input');

    inputs.forEach(input => {
      input.addEventListener('input', () => {
        const minInput = inputs[0];
        const maxInput = inputs[1];
        const newMin = parseInt(minInput.value);
        const newMax = parseInt(maxInput.value);

        valueDisplay.textContent = `[${newMin}, ${newMax}]`;

        if (newMin < newMax) {
          this.debounceUpdate(path, [newMin, newMax]);
        }
      });
    });

    panel.appendChild(controlDiv);
  }

  /**
   * Debounce configuration updates
   */
  debounceUpdate(path, value) {
    if (this.debounceTimers[path]) {
      clearTimeout(this.debounceTimers[path]);
    }

    this.debounceTimers[path] = setTimeout(() => {
      this.configManager.updateConfig(path, value);
      this.treeClock.updateConfiguration(this.configManager.getConfig());
    }, 150);
  }

  /**
   * Get configuration value by path
   */
  getConfigValue(path) {
    const keys = path.split('.');
    let value = this.configManager.getConfig();
    for (const key of keys) {
      value = value[key];
    }
    return value;
  }

  /**
   * Refresh all UI values from current configuration
   */
  refreshUIValues() {
    const inputs = this.container.querySelectorAll('[data-path]');
    inputs.forEach(input => {
      const path = input.dataset.path;
      const value = this.getConfigValue(path);

      if (input.type === 'checkbox') {
        input.checked = value;
      } else if (input.type === 'range' || input.type === 'number' || input.type === 'text' || input.type === 'color') {
        if (input.dataset.index !== undefined) {
          input.value = value[parseInt(input.dataset.index)];
        } else {
          input.value = value;
        }
      }

      // Update value displays
      const valueDisplay = input.closest('.control-group')?.querySelector('.value-display');
      if (valueDisplay && !input.dataset.index) {
        valueDisplay.textContent = value;
      }
    });
  }

  /**
   * Download JSON file
   */
  downloadJSON(jsonString, filename) {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}
