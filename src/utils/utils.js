const utils = {
  /**
   * Create win probability bar - FIXED
   */
  createWinProbabilityBar(team1Percent, team2Percent) {
    try {
      // Ensure valid numbers
      const t1 = Math.max(0, Math.min(100, Number(team1Percent) || 0));
      const t2 = Math.max(0, Math.min(100, Number(team2Percent) || 0));

      const barLength = 20;
      const team1Fill = Math.round((t1 / 100) * barLength);
      const team2Fill = barLength - team1Fill;

      const bar1 = '█'.repeat(team1Fill) + '░'.repeat(team2Fill);
      const bar2 = '█'.repeat(team2Fill) + '░'.repeat(team1Fill);

      return bar1;
    } catch (error) {
      console.error('❌ Error creating win probability bar:', error);
      return '█' + '░'.repeat(19);
    }
  },

  /**
   * Format value with defaults
   */
  formatValue(value) {
    if (value === null || value === undefined) return '0.00';
    return String(value);
  },

  /**
   * Pad start
   */
  padStart(str, length) {
    try {
      return String(str).padStart(length);
    } catch (error) {
      return '0'.padStart(length);
    }
  },

  /**
   * Truncate string
   */
  truncate(str, maxLength) {
    try {
      const s = String(str);
      return s.length > maxLength ? s.substring(0, maxLength) : s.padEnd(maxLength);
    } catch (error) {
      return ''.padEnd(maxLength);
    }
  },

  /**
   * Safe number conversion
   */
  safeNumber(value, defaultValue = 0) {
    try {
      const num = Number(value);
      return isNaN(num) ? defaultValue : num;
    } catch (error) {
      return defaultValue;
    }
  },
};

module.exports = utils;