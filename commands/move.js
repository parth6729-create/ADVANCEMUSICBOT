// =============================================================================
// /move — Move a track to a new position in the queue
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { successEmbed, errorEmbed } from '../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('move')
    .setDescription('Move a track to a different position in the queue')
    .addIntegerOption(o => o.setName('from').setDescription('Current position (1-based)').setMinValue(1).setRequired(true))
    .addIntegerOption(o => o.setName('to').setDescription('New position (1-based)').setMinValue(1).setRequired(true)),

  async execute(interaction, distube, config) {
    const queue = distube.getQueue(interaction.guildId);
    if (!queue || queue.songs.length <= 1) {
      return interaction.reply({ embeds: [errorEmbed('Queue Empty', 'Not enough tracks to move.')], ephemeral: true });
    }
    const from = interaction.options.getInteger('from');
    const to = interaction.options.getInteger('to');
    if (from >= queue.songs.length || to >= queue.songs.length) {
      return interaction.reply({ embeds: [errorEmbed('Invalid Position', `Queue only has ${queue.songs.length - 1} tracks.`)], ephemeral: true });
    }
    if (from === to) {
      return interaction.reply({ embeds: [errorEmbed('Same Position', '`from` and `to` positions are the same.')], ephemeral: true });
    }

    const [track] = queue.songs.splice(from, 1);
    queue.songs.splice(to, 0, track);
    await interaction.reply({ embeds: [successEmbed('Moved', `Moved **[${track.name}](${track.url})** from #${from} → #${to}`)] });
  },
};