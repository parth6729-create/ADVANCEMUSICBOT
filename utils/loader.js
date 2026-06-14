// =============================================================================
// Command Loader — Loads all slash command files from /commands
// =============================================================================
import { readdir } from 'node:fs/promises';
import { REST, Routes, ApplicationCommandOptionType } from 'discord.js';

/**
 * Load every .js file in the commands/ directory into client.commands.
 */
export async function loadCommands(client) {
  const files = await readdir('./commands');
  for (const file of files) {
    if (!file.endsWith('.js')) continue;
    const { default: command } = await import(`./commands/${file}`);
    if (!command?.data?.name) {
      console.warn(`⚠ Skipping ${file} — missing data.name`);
      continue;
    }
    client.commands.set(command.data.name, command);
    console.log(`✔ Loaded command: /${command.data.name}`);
  }
}

/**
 * Register (sync) slash commands with Discord.
 * Call this once after the bot is ready, or on guild-join.
 */
export async function registerCommands(client, guildId = null) {
  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
  const commands = client.commands.map(c => c.data.toJSON());

  try {
    if (guildId) {
      await rest.put(Routes.applicationGuildCommands(client.user.id, guildId), { body: commands });
      console.log(`✔ Registered ${commands.length} commands for guild ${guildId}`);
    } else {
      await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
      console.log(`✔ Registered ${commands.length} global commands.`);
    }
  } catch (err) {
    console.error('✘ Failed to register commands:', err.message);
  }
}