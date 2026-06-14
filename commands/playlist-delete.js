// =============================================================================
// /playlist delete — Delete a saved playlist
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { successEmbed, errorEmbed } from '../utils/embeds.js';
import { deletePlaylist } from '../utils/db.js';

export default {
  data: new SlashCommandBuilder()
    .setName('playlist-delete')
    .setDescription('Delete a saved playlist')
    .addStringOption(o => o.setName('name').setDescription('Playlist name').setRequired(true)),

  async execute(interaction, distube, config) {
    const name = interaction.options.getString('name');
    const deleted = deletePlaylist(interaction.guildId, interaction.user.id, name);
    if (!deleted) {
      return interaction.reply({ embeds: [errorEmbed('Not Found', `Playlist **${name}** not found.`)], ephemeral: true });
    }
    await interaction.reply({ embeds: [successEmbed('Playlist Deleted', `Deleted **${name}** 🗑`)] });
  },
};