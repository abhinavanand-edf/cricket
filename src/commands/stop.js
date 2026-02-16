const { EmbedBuilder } = require('discord.js');
const store = require('../utils/store');

module.exports = {
  name: 'cricket-stop',
  description: 'Stop live cricket match updates',

  async execute(message, args, client) {
    // Permission check
    if (!message.member.permissions.has('ManageMessages')) {
      return await message.reply('❌ You need `ManageMessages` permission to use this command.');
    }

    store.reset();

    const embed = new EmbedBuilder()
      .setColor(0xff0000)
      .setTitle('🛑 Cricket Scorecard Stopped')
      .setDescription('Live match updates have been disabled in this channel.');

    await message.reply({ embeds: [embed] });
  },
};