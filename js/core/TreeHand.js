/**
 * TreeHand - Represents a single clock hand as an animated tree
 * Refactored from D3-Tree.js to support multiple independent tree instances
 */
export class TreeHand {
  constructor(config) {
    this.id = config.id;
    this.svgGroup = config.svgGroup;
    this.branches = [];

    // Store relative baseLength
    this.params = {
      da: config.da || 0.5,
      dl: config.dl || 0.8,
      ar: config.ar || 0.7,
      baseLength: config.baseLength || 0.13, // Now relative to viewBox!
      maxDepthRange: config.maxDepthRange || [1, 10],
      strokeWidthFactor: config.strokeWidthFactor || 1.0,
      color: config.color || '#777777'
    };

    // Fixed viewBox size
    this.VIEWBOX_SIZE = 1000;
    this.currentDepth = this.params.maxDepthRange[0];
    this.rotation = 0;
    this.centerX = config.centerX || this.VIEWBOX_SIZE / 2;
    this.centerY = config.centerY || this.VIEWBOX_SIZE / 2;
  }

  /**
   * Calculate absolute baseLength from relative value
   * @returns {number} Absolute baseLength in viewBox coordinates
   */
  getAbsoluteBaseLength() {
    // Convert relative (0-1) to absolute based on viewBox size
    return this.params.baseLength * this.VIEWBOX_SIZE;
  }

  createSeed() {
    return {
      i: 0,
      x: this.centerX,
      y: this.centerY,
      a: 0,
      l: this.getAbsoluteBaseLength(), // Use calculated absolute value
      d: 0
    };
  }

  endPt(b) {
    const x = b.x + b.l * Math.sin(b.a);
    const y = b.y - b.l * Math.cos(b.a);
    return { x, y };
  }

  generateBranches(b, maxDepth) {
    const end = this.endPt(b);
    this.branches.push(b);

    if (b.d === maxDepth) return;

    const daR1 = this.params.ar * Math.random() - this.params.ar * 0.5;
    const newBLeft = {
      i: this.branches.length,
      x: end.x,
      y: end.y,
      a: b.a - this.params.da + daR1,
      l: b.l * this.params.dl,
      d: b.d + 1,
      parent: b.i
    };
    this.generateBranches(newBLeft, maxDepth);

    const daR2 = this.params.ar * Math.random() - this.params.ar * 0.5;
    const newBRight = {
      i: this.branches.length,
      x: end.x,
      y: end.y,
      a: b.a + this.params.da + daR2,
      l: b.l * this.params.dl,
      d: b.d + 1,
      parent: b.i
    };
    this.generateBranches(newBRight, maxDepth);
  }

  updateDepth(secondValue) {
    const [minDepth, maxDepth] = this.params.maxDepthRange;
    const halfCycle = 30;
    const phase = secondValue % 60;

    if (phase < halfCycle) {
      const progress = phase / halfCycle;
      this.currentDepth = Math.round(minDepth + (maxDepth - minDepth) * progress);
    } else {
      const progress = (phase - halfCycle) / halfCycle;
      this.currentDepth = Math.round(maxDepth - (maxDepth - minDepth) * progress);
    }

    this.branches = [];
    this.generateBranches(this.createSeed(), this.currentDepth);
  }

  setRotation(degrees) {
    this.rotation = degrees;
    this.svgGroup.attr('transform', `rotate(${degrees}, ${this.centerX}, ${this.centerY})`);
  }

  render(isInitial) {
    const that = this;
    const x1 = d => d.x;
    const y1 = d => d.y;
    const x2 = d => that.endPt(d).x;
    const y2 = d => that.endPt(d).y;

    if (isInitial) {
      this.svgGroup
        .selectAll('line')
        .data(this.branches, d => d.i)
        .enter()
        .append('line')
        .attr('x1', x1)
        .attr('y1', y1)
        .attr('x2', x2)
        .attr('y2', y2)
        .style('stroke', this.params.color)
        .style('stroke-width', d => {
          const width = (this.currentDepth + 1 - d.d) * this.params.strokeWidthFactor;
          return Math.max(1, width) + 'px';
        })
        .attr('id', d => `${this.id}-branch-${d.i}`);
    } else {
      this.svgGroup
        .selectAll('line')
        .data(this.branches, d => d.i)
        .join(
          enter => enter.append('line')
            .attr('x1', x1)
            .attr('y1', y1)
            .attr('x2', x1)
            .attr('y2', y1)
            .style('stroke', this.params.color)
            .style('stroke-width', d => {
              const width = (this.currentDepth + 1 - d.d) * this.params.strokeWidthFactor;
              return Math.max(1, width) + 'px';
            })
            .attr('id', d => `${this.id}-branch-${d.i}`)
            .call(enter => enter.transition()
              .duration(800)
              .attr('x2', x2)
              .attr('y2', y2)),
          update => update
            .call(update => update.transition()
              .duration(500)
              .attr('x1', x1)
              .attr('y1', y1)
              .attr('x2', x2)
              .attr('y2', y2)
              .style('stroke-width', d => {
                const width = (this.currentDepth + 1 - d.d) * this.params.strokeWidthFactor;
                return Math.max(1, width) + 'px';
              })),
          exit => exit
            .call(exit => exit.transition()
              .duration(300)
              .attr('x2', x1)
              .attr('y2', y1)
              .remove())
        );
    }
  }

  updateConfig(newParams) {
    if (newParams) {
      this.params = { ...this.params, ...newParams };
    }
    this.branches = [];
    this.generateBranches(this.createSeed(), this.currentDepth);
    this.render(false);
  }
}
