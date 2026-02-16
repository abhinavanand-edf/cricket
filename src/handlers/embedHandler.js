const { EmbedBuilder } = require('discord.js');
const utils = require('../utils/utils');

const embedHandler = {
  /**
   * Extract win probability from various possible locations
   */
  extractWinProbability(matchData, miniscore) {
    let winProb = miniscore.winProbability;

    // Try alternative paths
    if (!winProb || Object.keys(winProb || {}).length === 0) {
      winProb = matchData.winProbability;
    }

    if (!winProb || Object.keys(winProb || {}).length === 0) {
      winProb = matchData.matchUdrs;
    }

    return winProb || {};
  },

  /**
   * Create main scorecard embed
   */
  createScoreboardEmbed(matchData) {
    try {
      if (!matchData) return null;

      const miniscore = matchData.miniscore || {};
      const matchHeader = matchData.matchHeader || {};
      
      // Use new extraction method
      const winProb = this.extractWinProbability(matchData, miniscore);

      const battingTeam = miniscore.batTeam?.teamName || 'BATTING';
      const battingScore = miniscore.batTeam?.teamScore || 0;
      const battingWkts = miniscore.batTeam?.teamWkts || 0;
      const overs = miniscore.overs || 0;
      const target = miniscore.target || 0;

      const team1Name = matchHeader.team1?.name || 'Team 1';
      const team2Name = matchHeader.team2?.name || 'Team 2';
      const team1Id = matchHeader.team1?.id;
      const team2Id = matchHeader.team2?.id;

      // Extract win probability with fallback
      let team1WinPercent = 0;
      let team2WinPercent = 0;

      if (winProb && typeof winProb === 'object') {
        if (winProb.team1 && typeof winProb.team1 === 'object') {
          team1WinPercent = winProb.team1.percent || 0;
        }
        if (winProb.team2 && typeof winProb.team2 === 'object') {
          team2WinPercent = winProb.team2.percent || 0;
        }
      }

      console.log(`🎯 [${new Date().toLocaleTimeString()}] Win Probability - ${team1Name}: ${team1WinPercent}% | ${team2Name}: ${team2WinPercent}%`);

      const runsNeeded = Math.max(0, target - battingScore);
      const ballsFaced = (miniscore.overs || 0) * 6;
      const ballsRemaining = 120 - ballsFaced;
      const requiredRunRate = ballsRemaining > 0 ? (runsNeeded / (ballsRemaining / 6)).toFixed(2) : '0.00';

      const embed = new EmbedBuilder()
        .setColor(0x1a1a1a)
        .setTitle(`🏏 ${team1Name} vs ${team2Name}`)
        .setDescription(`${matchHeader.matchDescription || ''}\n${matchHeader.seriesName || ''}`)
        .setThumbnail('https://www.cricbuzz.com/favicon.ico');

      // Main score
      embed.addFields({
        name: '📊 SCORE',
        value: `${battingTeam} **${battingScore}/${battingWkts}** (${overs} ov)\nTarget: **${target}**`,
        inline: false,
      });

      // Status
      embed.addFields({
        name: '📍 STATUS',
        value: `Need: **${runsNeeded}** runs in **${ballsRemaining}** balls\nCRR: **${utils.formatValue(miniscore.currentRunRate)}** | RRR: **${requiredRunRate}**`,
        inline: false,
      });

      // Batting
      embed.addFields({
        name: '🏏 BATTING',
        value: this.formatBattingTable(miniscore),
        inline: false,
      });

      // Partnership
      if (miniscore.partnerShip) {
        embed.addFields({
          name: '🤝 PARTNERSHIP',
          value: `${miniscore.partnerShip.runs} runs in ${miniscore.partnerShip.balls} balls`,
          inline: false,
        });
      }

      // Last wicket
      if (miniscore.lastWicket) {
        embed.addFields({
          name: '⚰️ LAST WICKET',
          value: miniscore.lastWicket,
          inline: false,
        });
      }

      // Bowling
      embed.addFields({
        name: '🎳 BOWLING',
        value: this.formatBowlingTable(miniscore),
        inline: false,
      });

      // Win probability - with better fallback
      if (team1WinPercent > 0 && team2WinPercent > 0) {
        const winProbBar = utils.createWinProbabilityBar(team1WinPercent, team2WinPercent);
        embed.addFields({
          name: `🎯 WIN PROBABILITY`,
          value: `**${team1Name}** ${team1WinPercent}%\n${winProbBar}\n**${team2Name}** ${team2WinPercent}%`,
          inline: false,
        });
      } else if (team1WinPercent > 0 || team2WinPercent > 0) {
        // At least one team has data
        const winProbBar = utils.createWinProbabilityBar(
          team1WinPercent || 50,
          team2WinPercent || 50
        );
        embed.addFields({
          name: `🎯 WIN PROBABILITY`,
          value: `**${team1Name}** ${team1WinPercent || '?'}%\n${winProbBar}\n**${team2Name}** ${team2WinPercent || '?'}%`,
          inline: false,
        });
      } else {
        // No data available
        embed.addFields({
          name: `🎯 WIN PROBABILITY`,
          value: `📊 Calculating...\n${'█'.repeat(10)}░░░░░░░░░░\n(Data not yet available from API)`,
          inline: false,
        });
      }

      // Recent overs
      if (miniscore.recentOvsStats) {
        embed.addFields({
          name: '📈 RECENT OVERS',
          value: miniscore.recentOvsStats,
          inline: false,
        });
      }

      embed.setFooter({
        text: `Last updated: ${new Date().toLocaleTimeString()} IST`,
        iconURL: 'https://www.cricbuzz.com/favicon.ico',
      });

      return embed;
    } catch (error) {
      console.error('❌ Error creating scorecard embed:', error);
      return null;
    }
  },

  /**
   * Format batting table
   */
  formatBattingTable(miniscore) {
    try {
      let table = '```\nBatter              R   B  4s 6s  SR\n';
      table += '─'.repeat(45) + '\n';

      if (miniscore.batsmanStriker) {
        const striker = miniscore.batsmanStriker;
        const name = utils.truncate((striker.name || 'N/A') + ' *', 17);
        const r = utils.padStart(String(striker.runs || 0), 3);
        const b = utils.padStart(String(striker.balls || 0), 3);
        const fours = utils.padStart(String(striker.fours || 0), 2);
        const sixes = utils.padStart(String(striker.sixes || 0), 2);
        const sr = utils.padStart(String(striker.strikeRate || '0.00'), 5);

        table += `${name}${r}${b}${fours}${sixes}${sr}\n`;
      }

      if (miniscore.batsmanNonStriker) {
        const nonStriker = miniscore.batsmanNonStriker;
        const name = utils.truncate(nonStriker.name || 'N/A', 17);
        const r = utils.padStart(String(nonStriker.runs || 0), 3);
        const b = utils.padStart(String(nonStriker.balls || 0), 3);
        const fours = utils.padStart(String(nonStriker.fours || 0), 2);
        const sixes = utils.padStart(String(nonStriker.sixes || 0), 2);
        const sr = utils.padStart(String(nonStriker.strikeRate || '0.00'), 5);

        table += `${name}${r}${b}${fours}${sixes}${sr}\n`;
      }

      table += '```';
      return table;
    } catch (error) {
      console.error('❌ Error formatting batting table:', error);
      return '```\nUnable to display batting stats\n```';
    }
  },

  /**
   * Format bowling table
   */
  formatBowlingTable(miniscore) {
    try {
      let table = '```\nBowler              O   M  R  W  Econ\n';
      table += '─'.repeat(45) + '\n';

      if (miniscore.bowlerStriker) {
        const bowler = miniscore.bowlerStriker;
        const name = utils.truncate((bowler.name || 'N/A') + ' *', 17);
        const o = utils.padStart(String(bowler.overs || 0), 3);
        const m = utils.padStart(String(bowler.maidens || 0), 3);
        const r = utils.padStart(String(bowler.runs || 0), 2);
        const w = utils.padStart(String(bowler.wickets || 0), 2);
        const econ = utils.padStart(String(bowler.economy || '0.00'), 5);

        table += `${name}${o}${m}${r}${w}${econ}\n`;
      }

      if (miniscore.bowlerNonStriker) {
        const bowler = miniscore.bowlerNonStriker;
        const name = utils.truncate(bowler.name || 'N/A', 17);
        const o = utils.padStart(String(bowler.overs || 0), 3);
        const m = utils.padStart(String(bowler.maidens || 0), 3);
        const r = utils.padStart(String(bowler.runs || 0), 2);
        const w = utils.padStart(String(bowler.wickets || 0), 2);
        const econ = utils.padStart(String(bowler.economy || '0.00'), 5);

        table += `${name}${o}${m}${r}${w}${econ}\n`;
      }

      table += '```';
      return table;
    } catch (error) {
      console.error('❌ Error formatting bowling table:', error);
      return '```\nUnable to display bowling stats\n```';
    }
  },

  /**
   * Create commentary embed
   */
  createCommentaryEmbed(commentaries) {
    try {
      if (!commentaries || commentaries.length === 0) return null;

      let description = '';
      const recent = commentaries.slice(-5);

      for (let i = recent.length - 1; i >= 0; i--) {
        const comm = recent[i];
        const ballMetric = comm.ballMetric || '';
        const text = comm.commText || '';
        const cleanText = text.replace(/<[^>]*>/g, '').substring(0, 120);

        description += `**${ballMetric}** - ${cleanText}...\n\n`;
      }

      const embed = new EmbedBuilder()
        .setColor(0x2c2c2c)
        .setTitle('💬 COMMENTARY')
        .setDescription(description || 'No commentary available')
        .setFooter({
          text: `Total events: ${commentaries.length}`,
        });

      return embed;
    } catch (error) {
      console.error('❌ Error creating commentary embed:', error);
      return null;
    }
  },
};

module.exports = embedHandler;