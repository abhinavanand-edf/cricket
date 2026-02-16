const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'cricket-help',
  description: 'Show help information',

  async execute(message, args, client) {
    const embed = new EmbedBuilder()
      .setColor(0x0099ff)
      .setTitle('🏏 Cricket Scorecard Bot - Help')
      .setDescription('Live cricket match updates for Discord')
      .addFields(
        {
          name: '📋 Commands',
          value: '`!cricket-start` - Start live scorecard\n`!cricket-stop` - Stop the scorecard\n`!cricket-stats` - Show bot statistics\n`!cricket-help` - Show this message',
          inline: false,
        },
        {
          name: '✨ Features',
          value: '• Real-time match status updates\n• Live batting & bowling statistics\n• Win probability display\n• Latest commentary\n• Zero message spam (same message editing)',
          inline: false,
        },
        {
          name: '🔧 Permissions Required',
          value: '• ManageMessages - To start/stop updates\n• SendMessages - To post messages\n• EmbedLinks - To display formatted data',
          inline: false,
        }
      )
      .setFooter({ text: 'Made with ❤️ for cricket fans' });

    await message.reply({ embeds: [embed] });
  },
};