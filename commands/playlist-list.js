// =============================================================================
// /playlist list — List your saved playlists
// =============================================================================
import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { infoEmbed, errorEmbed } from '../utils/embeds.js';
import { listPlaylists } from '../utils/db.js';

export default {
  data: new SlashCommandBuilder()
    .setName('playlist-list')
    .setDescription('List your saved playlists'),

  async execute(interaction, distube, config) {
    const playlists = listPlaylists(interaction.guildId, interaction.user.id);
    const entries = Object.entries(playlists);

    if (entries.length === 0) {
      return interaction.reply({ embeds: [errorEmbed('No Playlists', 'You have no saved playlists. Use `/playlist-save` to create one.')], ephemeral: true });
    }

    const list = entries.map(([name, count]) => `📁 **${name}** — ${count} track(s)`).join('\n');
    await interaction.reply({ embeds: [infoEmbed('Your Playlists', list, config)] });
  },
};