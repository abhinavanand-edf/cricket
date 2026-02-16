const apiHandler = require('./apiHandler');
const embedHandler = require('./embedHandler');
const store = require('../utils/store');

let updateInterval = null;
let isRunning = false;

const matchUpdater = {
  /**
   * Start polling for match updates
   */
  start(client) {
    if (isRunning) {
      console.log('⚠️  Match updater already running');
      return;
    }

    isRunning = true;
    const interval = parseInt(process.env.UPDATE_INTERVAL) || 5000;

    console.log(`🔄 Starting match updates every ${interval}ms`);

    updateInterval = setInterval(async () => {
      try {
        await this.updateMatch(client);
      } catch (error) {
        console.error('Error in match update interval:', error.message);
      }
    }, interval);
  },

  /**
   * Stop polling for match updates
   */
  stop() {
    if (updateInterval) {
      clearInterval(updateInterval);
      updateInterval = null;
      isRunning = false;
      console.log('🛑 Match updater stopped');
    }
  },

  /**
   * Update match in Discord
   */
  async updateMatch(client) {
    const channelId = store.getChannelId();
    if (!channelId) return;

    const channel = client.channels.cache.get(channelId);
    if (!channel) {
      console.error('❌ Channel not found');
      store.setChannelId(null);
      return;
    }

    try {
      // Fetch match data
      const matchData = await apiHandler.fetchMatchData();
      if (!matchData) {
        console.error('❌ Failed to fetch match data');
        return;
      }

      // Get new commentaries
      const newCommentaries = apiHandler.getNewCommentaries(matchData);
      if (newCommentaries.length > 0) {
        store.addCommentaries(newCommentaries);
        console.log(`📝 New events: ${newCommentaries.length}`);
      }

      // Update main scorecard
      const scoreboardEmbed = embedHandler.createScoreboardEmbed(matchData);
      if (scoreboardEmbed) {
        await this.updateMessage(
          channel,
          store.getMainMessageId(),
          scoreboardEmbed,
          (id) => store.setMainMessageId(id)
        );
      }

      // Update commentary
      const commentaryEmbed = embedHandler.createCommentaryEmbed(store.getAllCommentaries());
      if (commentaryEmbed) {
        await this.updateMessage(
          channel,
          store.getCommentaryMessageId(),
          commentaryEmbed,
          (id) => store.setCommentaryMessageId(id)
        );
      }
    } catch (error) {
      console.error('❌ Error updating match:', error.message);
    }
  },

  /**
   * Update or create message
   */
  async updateMessage(channel, messageId, embed, setIdCallback) {
    try {
      if (messageId) {
        try {
          const message = await channel.messages.fetch(messageId);
          await message.edit({ embeds: [embed] });
        } catch (error) {
          if (error.code === 10008) {
            // Message not found, create new one
            const newMessage = await channel.send({ embeds: [embed] });
            setIdCallback(newMessage.id);
          } else {
            throw error;
          }
        }
      } else {
        const newMessage = await channel.send({ embeds: [embed] });
        setIdCallback(newMessage.id);
      }
    } catch (error) {
      console.error('❌ Error updating message:', error.message);
      setIdCallback(null);
    }
  },
};

module.exports = matchUpdater;