const { Client, GatewayIntentBits } = require('discord.js');
const { config } = require('dotenv');
const commandHandler = require('./handlers/commandHandler');
const matchUpdater = require('./handlers/matchUpdater');

config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
  ],
});

/**
 * Bot Ready Event
 */
client.on('clientReady', () => {
  console.log(`\n${'='.repeat(50)}`);
  console.log(`✅ Bot logged in as: ${client.user.tag}`);
  console.log(`🆔 Bot ID: ${client.user.id}`);
  console.log(`🏏 Match ID: ${process.env.MATCH_ID || '139230'}`);
  console.log(`⏱️  Update Interval: ${process.env.UPDATE_INTERVAL || 5000}ms`);
  console.log(`${'='.repeat(50)}\n`);

  client.user.setActivity('🏏 Live Cricket | !cricket-help', { type: 'WATCHING' });
});

/**
 * Message Create Event
 */
client.on('messageCreate', async (message) => {
  try {
    if (message.author.bot) return;

    if (!message.content.startsWith('!')) return;

    await commandHandler(message, client);
  } catch (error) {
    console.error('Message event error:', error);
    if (!message.replied) {
      await message.reply('❌ An error occurred while processing your command.').catch(console.error);
    }
  }
});

/**
 * Error Handling
 */
client.on('error', (error) => {
  console.error('❌ Discord Client Error:', error);
});

process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled Rejection:', error);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

/**
 * Graceful Shutdown
 */
process.on('SIGINT', () => {
  console.log('\n👋 Bot shutting down gracefully...');
  matchUpdater.stop();
  client.destroy();
  process.exit(0);
});

/**
 * Start Bot
 */
async function startBot() {
  try {
    const token = process.env.DISCORD_TOKEN;
    if (!token) {
      throw new Error('DISCORD_TOKEN is not set in .env file');
    }

    await client.login(token);
    matchUpdater.start(client);
  } catch (error) {
    console.error('❌ Failed to start bot:', error.message);
    process.exit(1);
  }
}

startBot();

module.exports = client;