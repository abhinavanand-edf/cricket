const axios = require('axios');
const store = require('../utils/store');

const CRICBUZZ_API = 'https://www.cricbuzz.com/api/mcenter/comm/';
const MATCH_ID = process.env.MATCH_ID || '139216';

const apiHandler = {
  /**
   * Fetch match data from Cricbuzz API
   */
  async fetchMatchData() {
    try {
      const response = await axios.get(`${CRICBUZZ_API}${MATCH_ID}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
        timeout: 10000,
      });

      // DEBUG: Log win probability data
      if (response.data?.miniscore?.winProbability) {
        const winProb = response.data.miniscore.winProbability;
        console.log('📊 Win Probability Data:', JSON.stringify(winProb, null, 2));
      }

      return response.data;
    } catch (error) {
      console.error('❌ API Error:', error.message);
      return null;
    }
  },

  /**
   * Get new commentaries since last update
   */
  getNewCommentaries(matchData) {
    const newCommentaries = [];

    if (!matchData?.matchCommentary) {
      return newCommentaries;
    }

    for (const [key, commentary] of Object.entries(matchData.matchCommentary)) {
      if (commentary.commType !== 'commentary') continue;

      if (!store.hasCommentary(key)) {
        store.trackCommentary(key);
        newCommentaries.push({
          id: key,
          timestamp: commentary.timestamp || 0,
          ...commentary,
        });
      }
    }

    return newCommentaries.sort((a, b) => a.timestamp - b.timestamp);
  },
};

module.exports = apiHandler;