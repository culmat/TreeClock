/**
 * SVGFilters - Defines artistic SVG filter effects (grayscale aesthetic)
 * Creates reusable filter definitions for glow, blur, and shadow effects
 */
export class SVGFilters {
  /**
   * Create all filter definitions and append to SVG defs
   * @param {Object} svg - D3 selection of SVG element
   */
  static createFilters(svg) {
    const defs = svg.append('defs');

    this.createGlowFilter(defs);
    this.createBlurFilter(defs);
    this.createShadowFilter(defs);
  }

  /**
   * Create grayscale glow filter using Gaussian blur
   * @param {Object} defs - D3 selection of <defs> element
   */
  static createGlowFilter(defs) {
    const filter = defs.append('filter')
      .attr('id', 'glow')
      .attr('x', '-50%')
      .attr('y', '-50%')
      .attr('width', '200%')
      .attr('height', '200%');

    // Gaussian blur for glow effect
    filter.append('feGaussianBlur')
      .attr('stdDeviation', '3')
      .attr('result', 'blur');

    // Ensure grayscale (optional - already grayscale input)
    filter.append('feColorMatrix')
      .attr('type', 'matrix')
      .attr('values', `
        0.33 0.33 0.33 0 0
        0.33 0.33 0.33 0 0
        0.33 0.33 0.33 0 0
        0    0    0    1 0
      `)
      .attr('result', 'grayscale');

    // Merge blur with original
    const merge = filter.append('feMerge');
    merge.append('feMergeNode').attr('in', 'blur');
    merge.append('feMergeNode').attr('in', 'SourceGraphic');
  }

  /**
   * Create simple blur filter
   * @param {Object} defs - D3 selection of <defs> element
   */
  static createBlurFilter(defs) {
    const filter = defs.append('filter')
      .attr('id', 'blur');

    filter.append('feGaussianBlur')
      .attr('stdDeviation', '1.5');
  }

  /**
   * Create drop shadow filter
   * @param {Object} defs - D3 selection of <defs> element
   */
  static createShadowFilter(defs) {
    const filter = defs.append('filter')
      .attr('id', 'shadow')
      .attr('x', '-50%')
      .attr('y', '-50%')
      .attr('width', '200%')
      .attr('height', '200%');

    // Drop shadow effect
    filter.append('feDropShadow')
      .attr('dx', '2')
      .attr('dy', '2')
      .attr('stdDeviation', '2')
      .attr('flood-opacity', '0.3')
      .attr('flood-color', '#000000');
  }

  /**
   * Apply filter to element
   * @param {Object} element - D3 selection
   * @param {string} filterName - Filter ID ('glow', 'blur', 'shadow', or null to remove)
   */
  static applyFilter(element, filterName) {
    if (filterName) {
      element.style('filter', `url(#${filterName})`);
    } else {
      element.style('filter', null);
    }
  }

  /**
   * Create custom glow filter with configurable intensity
   * @param {Object} defs - D3 selection of <defs> element
   * @param {string} id - Filter ID
   * @param {number} intensity - Blur intensity (stdDeviation)
   */
  static createCustomGlowFilter(defs, id, intensity) {
    const filter = defs.append('filter')
      .attr('id', id)
      .attr('x', '-50%')
      .attr('y', '-50%')
      .attr('width', '200%')
      .attr('height', '200%');

    filter.append('feGaussianBlur')
      .attr('stdDeviation', intensity)
      .attr('result', 'blur');

    const merge = filter.append('feMerge');
    merge.append('feMergeNode').attr('in', 'blur');
    merge.append('feMergeNode').attr('in', 'SourceGraphic');
  }

  /**
   * Create custom shadow filter with configurable parameters
   * @param {Object} defs - D3 selection of <defs> element
   * @param {string} id - Filter ID
   * @param {number} dx - Horizontal offset
   * @param {number} dy - Vertical offset
   * @param {number} blur - Blur amount
   * @param {number} opacity - Shadow opacity (0-1)
   */
  static createCustomShadowFilter(defs, id, dx, dy, blur, opacity) {
    const filter = defs.append('filter')
      .attr('id', id)
      .attr('x', '-50%')
      .attr('y', '-50%')
      .attr('width', '200%')
      .attr('height', '200%');

    filter.append('feDropShadow')
      .attr('dx', dx)
      .attr('dy', dy)
      .attr('stdDeviation', blur)
      .attr('flood-opacity', opacity)
      .attr('flood-color', '#000000');
  }
}
