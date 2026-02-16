const { EmbedBuilder } = require('discord.js');
const store = require('../utils/store');
const apiHandler = require('../handlers/apiHandler');
const embedHandler = require('../handlers/embedHandler');

module.exports = {
  name: 'cricket-start',
  description: 'Start live cricket match updates',

  async execute(message, args, client) {
    // Permission check
    if (!message.member.permissions.has('ManageMessages')) {
      return await message.reply('❌ You need `ManageMessages` permission to use this command.');
    }

    // Set channel
    store.setChannelId(message.channelId);

    const embed = new EmbedBuilder()
      .setColor(0x00ff00)
      .setTitle('✅ Cricket Scorecard Started')
      .setDescription('Live match updates will appear below!\n\nMessages will update in real-time without creating new posts.')
      .addFields(
        { name: '🏏 Match ID', value: process.env.MATCH_ID || '139216', inline: true },
        { name: '⏱️ Update Interval', value: `${process.env.UPDATE_INTERVAL || 5000}ms`, inline: true }
      );

    await message.reply({ embeds: [embed] });

    // Fetch and display initial data
    try {
      const matchData = await apiHandler.fetchMatchData();
      if (matchData) {
        // Pre-populate existing commentaries
        for (const [key] of Object.entries(matchData.matchCommentary || {})) {
          store.trackCommentary(key);
        }

        // Send scorecard
        const scoreboardEmbed = embedHandler.createScoreboardEmbed(matchData);
        if (scoreboardEmbed) {
          const scoreMessage = await message.channel.send({ embeds: [scoreboardEmbed] });
          store.setMainMessageId(scoreMessage.id);
        }

        // Send commentary
        const commentaryEmbed = embedHandler.createCommentaryEmbed([]);
        if (commentaryEmbed) {
          const commentMessage = await message.channel.send({ embeds: [commentaryEmbed] });
          store.setCommentaryMessageId(commentMessage.id);
        }
      }
    } catch (error) {
      console.error('Error in start command:', error);
      await message.channel.send('❌ Failed to initialize match data.').catch(console.error);
    }
  },
};