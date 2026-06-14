// =============================================================================
// /remove — Remove a track from the queue by position
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { successEmbed, errorEmbed, formatTime } from '../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('remove')
    .setDescription('Remove a track from the queue')
    .addIntegerOption(o => o.setName('position').setDescription('Track position in queue (1-based)').setMinValue(1).setRequired(true)),

  async execute(interaction, distube, config) {
    const queue = distube.getQueue(interaction.guildId);
    if (!queue || queue.songs.length <= 1) {
      return interaction.reply({ embeds: [errorEmbed('Queue Empty', 'Nothing to remove.')], ephemeral: true });
    }
    const pos = interaction.options.getInteger('position');
    if (pos >= queue.songs.length) {
      return interaction.reply({ embeds: [errorEmbed('Invalid Position', `Only ${queue.songs.length - 1} tracks in queue.`)], ephemeral: true });
    }
    const removed = queue.songs.splice(pos, 1)[0];
    await interaction.reply({ embeds: [successEmbed('Removed', `Removed **#${pos}** — [${removed.name}](${removed.url})`)] });
  },
};