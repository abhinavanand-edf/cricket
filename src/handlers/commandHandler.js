const startCommand = require('../commands/start');
const stopCommand = require('../commands/stop');
const helpCommand = require('../commands/help');
const statsCommand = require('../commands/stats');
const debugCommand = require('../commands/debug');

const commands = {
  'cricket-start': startCommand,
  'cricket-stop': stopCommand,
  'cricket-help': helpCommand,
  'cricket-stats': statsCommand,
  'cricket-debug': debugCommand,
};

async function commandHandler(message, client) {
  const args = message.content.slice(1).split(/ +/);
  const command = args[0].toLowerCase();

  if (commands[command]) {
    try {
      await commands[command].execute(message, args, client);
    } catch (error) {
      console.error(`Error executing command ${command}:`, error);
      await message.reply(`❌ Error executing command: ${error.message}`).catch(console.error);
    }
  }
}

module.exports = commandHandler;