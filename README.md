# Tree Clock - Artistic Time Visualization

An artistic clock where time is represented by three animated fractal trees. Each tree (hour, minute, and second hand) grows and shrinks in complexity every 30 seconds, creating a mesmerizing breathing effect.

## Features

- **Three Animated Tree Hands**: Hour, minute, and second represented as procedurally-generated fractal trees
- **Growth/Shrink Animation**: Trees evolve every second, growing for 30 seconds and shrinking for the next 30
- **Fully Configurable**: Real-time parameter adjustment through an interactive configuration builder
- **Grayscale Aesthetic**: Minimal, elegant design with optional visual effects (glow, blur, shadows)
- **8 Presets**: Pre-defined configurations from minimal to dense forest styles
- **Responsive Design**: Scales beautifully on any screen size
- **No Build Step**: Pure ES6 modules, runs directly in modern browsers

## Quick Start

1. **Clone or download** this repository
2. **Serve the files** using any HTTP server (required for ES6 modules):

   ```bash
   # Python 3
   python3 -m http.server 8000

   # Node.js
   npx http-server

   # PHP
   php -S localhost:8000
   ```

3. **Open in browser**: Navigate to [http://localhost:8000/index.html](http://localhost:8000/index.html) or [http://localhost:8000/config.html](http://localhost:8000/config.html)

## Usage

### Main Clock View

Open [index.html](index.html) to see the tree clock in action. The clock automatically starts and shows the current time with animated trees.

### Configuration Builder

Open [config.html](config.html) to access the configuration interface where you can:

- **Choose Presets**: Select from 8 pre-defined styles
- **Adjust Tree Parameters**: Control branch angles, length decay, randomness, and complexity
- **Toggle Visual Effects**: Enable glow, blur, or shadow effects
- **Export/Import**: Save and share configurations as JSON
- **Live Preview**: See changes in real-time

## Configuration Parameters

### Global Settings

- **Width/Height**: Canvas dimensions (400-2000px)
- **Background Color**: Any grayscale color
- **Effects**: Enable glow, blur, or shadow

### Per-Hand Parameters

Each clock hand (hour/minute/second) can be independently configured:

| Parameter               | Description                   | Range       |
| ----------------------- | ----------------------------- | ----------- |
| **Angle Delta (da)**    | Branch spread angle           | 0.1 - 1.0   |
| **Length Decay (dl)**   | How quickly branches shrink   | 0.5 - 0.95  |
| **Randomness (ar)**     | Organic variation in angles   | 0.0 - 1.0   |
| **Base Length**         | Starting branch length        | 50 - 250 px |
| **Complexity Range**    | Min/max tree depth [min, max] | 1 - 12      |
| **Stroke Width Factor** | Line thickness multiplier     | 0.3 - 2.0   |
| **Color**               | Grayscale color               | #000 - #FFF |

## Design

The tree clock is built with a modular object-oriented design:

### Core Components

**TreeHand** - Encapsulates a single tree (hour/minute/second):

- Generates fractal tree using recursive binary tree algorithm
- Renders using D3.js with smooth transitions
- Updates depth every second for growth/shrink animation
- Independently configurable parameters

**TreeClock** - Orchestrates three TreeHand instances:

- Manages SVG canvas and filters
- Calculates clock hand rotations based on current time
- Coordinates animation updates every second
- Applies visual effects (glow, blur, shadow)

**ConfigurationManager** - Centralized state management:

- Stores all configuration parameters
- Implements observer pattern for reactive updates
- Handles export/import and localStorage persistence
- Validates configuration values

**UIBuilder** - Generates configuration interface:

- Creates interactive controls (sliders, checkboxes, etc.)
- Implements debouncing for smooth performance
- Syncs UI with configuration state
- Handles preset loading

### Algorithm

The tree generation uses a recursive binary tree algorithm adapted from the original D3-Tree.js:

1. Start with a seed branch at the center
2. For each branch:
   - Calculate endpoint using trigonometry
   - Create two child branches (left and right)
   - Apply angle delta with randomness
   - Scale length by decay factor
   - Recurse until max depth reached

Growth/shrink animation maps seconds (0-59) to tree depth:

- Seconds 0-29: Growing (depth increases from min to max)
- Seconds 30-59: Shrinking (depth decreases from max to min)

## Browser Compatibility

Requires a modern browser with:

- ES6 module support
- SVG 2.0
- D3.js v7 compatibility

Tested on:

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Customization Tips

### Create Your Own Preset

1. Open [config.html](config.html)
2. Adjust parameters to your liking
3. Click "Export JSON"
4. Add the configuration to [js/ui/PresetLibrary.js](js/ui/PresetLibrary.js)

### Modify Animation Timing

The growth/shrink cycle is currently 60 seconds (30 growing, 30 shrinking). To change this, modify the `updateDepth()` method in [TreeHand.js:130-140](js/core/TreeHand.js#L130-L140).

### Add New Visual Effects

Create new SVG filter definitions in [SVGFilters.js](js/effects/SVGFilters.js) and apply them in [TreeClock.js](js/core/TreeClock.js).

## Performance

The clock is optimized for smooth 60 FPS animation:

- Efficient D3 data joins with keyed updates
- Debounced configuration changes
- Hardware-accelerated SVG transforms
- Optimized for up to depth 12 (several thousand branches)

Performance tips:

- Lower max depth for older devices
- Disable visual effects if needed
- Use the FPS counter in config.html to monitor performance

## Credits

- Original D3-Tree.js by Peter Cook (@prcweb) - Licensed MIT
- Built with D3.js v7
- Refactored and extended for tree clock application

## License

MIT License - see original D3-Tree.js header

## Future Enhancements

Potential features for future development:

- Color modes (remove grayscale constraint)
- Additional tree algorithms (L-systems, fractal variations)
- Sound-reactive parameters
- Export as animated GIF or video
- Seasonal themes (leaves, snow, blossoms)
- Interactive pause/resume controls
