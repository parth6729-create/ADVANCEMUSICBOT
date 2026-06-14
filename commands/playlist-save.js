// =============================================================================
// /playlist save — Save the current queue as a named playlist
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { successEmbed, errorEmbed } from '../utils/embeds.js';
import { savePlaylist } from '../utils/db.js';

export default {
  data: new SlashCommandBuilder()
    .setName('playlist-save')
    .setDescription('Save the current queue as a playlist')
    .addStringOption(o => o.setName('name').setDescription('Playlist name').setRequired(true).setMinLength(1).setMaxLength(50)),

  async execute(interaction, distube, config) {
    const queue = distube.getQueue(interaction.guildId);
    if (!queue || queue.songs.length === 0) {
      return interaction.reply({ embeds: [errorEmbed('Queue Empty', 'No songs to save. Add some songs first!')], ephemeral: true });
    }

    const name = interaction.options.getString('name');
    const tracks = queue.songs.map(s => ({
      name: s.name,
      url: s.url,
      duration: s.duration,
      uploader: s.uploader?.name || 'Unknown',
      thumbnail: s.thumbnail || null,
    }));

    savePlaylist(interaction.guildId, interaction.user.id, name, tracks);
    await interaction.reply({ embeds: [successEmbed('Playlist Saved', `Saved **${tracks.length}** tracks as **${name}** 💾`)] });
  },
};