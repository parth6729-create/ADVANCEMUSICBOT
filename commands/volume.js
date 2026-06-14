// =============================================================================
// /volume — Set playback volume (0–150)
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { successEmbed, errorEmbed, warningEmbed } from '../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('volume')
    .setDescription('Set the playback volume')
    .addIntegerOption(o => o.setName('amount').setDescription('Volume level (0–150)').setMinValue(0).setMaxValue(150).setRequired(true)),

  async execute(interaction, distube, config) {
    const amount = interaction.options.getInteger('amount');
    const queue = distube.getQueue(interaction.guildId);
    if (!queue) {
      return interaction.reply({ embeds: [errorEmbed('Nothing Playing', 'No music is currently playing.')], ephemeral: true });
    }
    queue.setVolume(amount);
    const filled = Math.round(amount / 150 * 20);
    const bar = '█'.repeat(filled) + '░'.repeat(20 - filled);
    await interaction.reply({ embeds: [successEmbed('Volume', `Volume set to **${amount}%**\n\`${bar}\``)] });
  },
};