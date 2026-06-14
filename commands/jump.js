// =============================================================================
// /jump — Jump to a specific track in the queue (skip to it)
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { successEmbed, errorEmbed } from '../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('jump')
    .setDescription('Jump to a specific track in the queue')
    .addIntegerOption(o => o.setName('position').setDescription('Track position to jump to (1-based)').setMinValue(1).setRequired(true)),

  async execute(interaction, distube, config) {
    const queue = distube.getQueue(interaction.guildId);
    if (!queue || queue.songs.length <= 1) {
      return interaction.reply({ embeds: [errorEmbed('Queue Empty', 'Nothing to jump to.')], ephemeral: true });
    }
    const pos = interaction.options.getInteger('position');
    if (pos <= 0 || pos >= queue.songs.length) {
      return interaction.reply({ embeds: [errorEmbed('Invalid Position', `Choose a position between 1 and ${queue.songs.length - 1}.`)], ephemeral: true });
    }
    const song = queue.songs[pos];
    // Remove everything before the target and re-add
    queue.songs.splice(1, pos - 1);
    await distube.skip(interaction.guildId);
    await interaction.reply({ embeds: [successEmbed('Jumped', `Jumping to **#${pos}** — [${song.name}](${song.url}) ⏭`)] });
  },
};