const apiHandler = require('../handlers/apiHandler');
const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'cricket-debug',
  description: 'Debug command to check API data',

  async execute(message, args, client) {
    // Owner/Admin only
    if (!message.member.permissions.has('Administrator')) {
      return await message.reply('❌ Only administrators can use this command.');
    }

    await message.reply('🔍 Fetching debug data...');

    try {
      const matchData = await apiHandler.fetchMatchData();

      if (!matchData) {
        return await message.channel.send('❌ Failed to fetch match data');
      }

      const miniscore = matchData.miniscore || {};
      
      // DEBUG: Log entire miniscore to see structure
      console.log('📋 Full miniscore object:', JSON.stringify(miniscore, null, 2));

      // Try different paths for win probability
      let winProb = miniscore.winProbability;
      let winProbPath = 'miniscore.winProbability';

      if (!winProb || Object.keys(winProb).length === 0) {
        // Try alternative path
        winProb = matchData.winProbability;
        winProbPath = 'matchData.winProbability';
      }

      if (!winProb || Object.keys(winProb).length === 0) {
        // Try matchUdrs
        winProb = matchData.matchUdrs;
        winProbPath = 'matchData.matchUdrs';
      }

      console.log('🎯 Win Probability Path:', winProbPath);
      console.log('🎯 Win Probability Value:', JSON.stringify(winProb, null, 2));

      const debugInfo = {
        'Match ID': process.env.MATCH_ID || '139216',
        'Batting Team': miniscore.batTeam?.teamName || 'N/A',
        'Score': `${miniscore.batTeam?.teamScore}/${miniscore.batTeam?.teamWkts}`,
        'Target': miniscore.target || 'N/A',
        'Current Batsman': miniscore.batsmanStriker?.name || 'N/A',
        'Current Bowler': miniscore.bowlerStriker?.name || 'N/A',
        'Win Prob Path Found': winProbPath,
        'Win Prob T1 %': winProb?.team1?.percent || 'NOT FOUND',
        'Win Prob T2 %': winProb?.team2?.percent || 'NOT FOUND',
      };

      const embed = new EmbedBuilder()
        .setColor(0xffff00)
        .setTitle('🐛 Debug Information')
        .setDescription('```json\n' + JSON.stringify(debugInfo, null, 2) + '\n```');

      await message.channel.send({ embeds: [embed] });

      // Show miniscore keys
      const miniscoreKeys = Object.keys(miniscore);
      const keysEmbed = new EmbedBuilder()
        .setColor(0x00ff00)
        .setTitle('📋 Miniscore Available Keys')
        .setDescription('```\n' + miniscoreKeys.join('\n') + '\n```');

      await message.channel.send({ embeds: [keysEmbed] });

      // Full win probability data
      const rawEmbed = new EmbedBuilder()
        .setColor(0xff9900)
        .setTitle('📊 Win Probability Data (Detailed)')
        .setDescription('```json\n' + JSON.stringify(winProb, null, 2) + '\n```');

      await message.channel.send({ embeds: [rawEmbed] });

    } catch (error) {
      console.error('Debug error:', error);
      await message.channel.send(`❌ Error: ${error.message}`);
    }
  },
};