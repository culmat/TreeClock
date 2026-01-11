/**
 * main.js - Application entry point
 * Initializes and bootstraps the TreeClock
 */
import { TreeClock } from './core/TreeClock.js';

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', () => {
  // Create and initialize the tree clock
  const clock = new TreeClock('container', {
    // Optional: override default configuration here
    // global: {
    //   width: 1000,
    //   height: 1000,
    //   enableGlow: true
    // }
  });

  clock.initialize();

  // Make clock globally accessible for debugging
  window.treeClock = clock;

  console.log('Tree Clock initialized');
});
