/**
 * TimeUtils - Helper functions for clock angle calculations
 */
export class TimeUtils {
  /**
   * Calculate hour hand rotation angle
   * @param {number} hours - Hour value (0-23)
   * @param {number} minutes - Minute value (0-59)
   * @returns {number} Rotation angle in degrees
   */
  static getHourAngle(hours, minutes) {
    const hour12 = hours % 12; // Convert to 12-hour format
    return (hour12 * 30) + (minutes * 0.5); // 30° per hour + 0.5° per minute
  }

  /**
   * Calculate minute hand rotation angle
   * @param {number} minutes - Minute value (0-59)
   * @returns {number} Rotation angle in degrees
   */
  static getMinuteAngle(minutes) {
    return minutes * 6; // 6° per minute
  }

  /**
   * Calculate second hand rotation angle
   * @param {number} seconds - Second value (0-59)
   * @returns {number} Rotation angle in degrees
   */
  static getSecondAngle(seconds) {
    return seconds * 6; // 6° per second
  }

  /**
   * Get current time components
   * @returns {Object} {hours, minutes, seconds}
   */
  static getCurrentTime() {
    const now = new Date();
    return {
      hours: now.getHours(),
      minutes: now.getMinutes(),
      seconds: now.getSeconds()
    };
  }

  /**
   * Format time as HH:MM:SS
   * @param {number} hours - Hour value
   * @param {number} minutes - Minute value
   * @param {number} seconds - Second value
   * @returns {string} Formatted time string
   */
  static formatTime(hours, minutes, seconds) {
    const pad = (num) => String(num).padStart(2, '0');
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
}
