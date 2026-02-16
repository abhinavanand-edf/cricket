const { EmbedBuilder } = require('discord.js');
const store = require('../utils/store');

module.exports = {
  name: 'cricket-stats',
  description: 'Show bot statistics',

  async execute(message, args, client) {
    const embed = new EmbedBuilder()
      .setColor(0xffd700)
      .setTitle('📊 Bot Statistics')
      .addFields(
        {
          name: '📝 Total Commentaries',
          value: `${store.getAllCommentaries().length}`,
          inline: true,
        },
        {
          name: '🔄 Active Channel',
          value: store.getChannelId() ? '✅ Yes' : '❌ No',
          inline: true,
        },
        {
          name: '💾 Messages Tracked',
          value: `Main: ${store.getMainMessageId() ? '✅' : '❌'}\nCommentary: ${store.getCommentaryMessageId() ? '✅' : '❌'}`,
          inline: true,
        },
        {
          name: '⏱️ Update Interval',
          value: `${process.env.UPDATE_INTERVAL || 5000}ms`,
          inline: true,
        }
      )
      .setFooter({ text: `Updated: ${new Date().toLocaleTimeString()} IST` });

    await message.reply({ embeds: [embed] });
  },
};