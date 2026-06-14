// =============================================================================
// /skip — Skip the current track
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { successEmbed, errorEmbed } from '../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('skip')
    .setDescription('Skip the current track'),

  async execute(interaction, distube, config) {
    const queue = distube.getQueue(interaction.guildId);
    if (!queue) {
      return interaction.reply({ embeds: [errorEmbed('Nothing Playing', 'No music is currently playing.')], ephemeral: true });
    }
    const songName = queue.songs[0]?.name || 'Unknown';
    if (queue.songs.length <= 1 && !queue.repeatMode) {
      await distube.stop(interaction.guildId);
      return interaction.reply({ embeds: [successEmbed('Skipped & Stopped', `Skipped **${songName}** — queue is now empty.`)] });
    }
    await distube.skip(interaction.guildId);
    await interaction.reply({ embeds: [successEmbed('Skipped', `Skipped **${songName}** ⏭`)] });
  },
};