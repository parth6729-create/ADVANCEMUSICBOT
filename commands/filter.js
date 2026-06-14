// =============================================================================
// /filter — Apply or remove an audio filter preset
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { successEmbed, errorEmbed, filtersEmbed } from '../utils/embeds.js';
import { FILTER_PRESETS, PRESET_NAMES } from '../utils/musicManager.js';

export default {
  data: new SlashCommandBuilder()
    .setName('filter')
    .setDescription('Apply or toggle an audio filter')
    .addStringOption(o => o
      .setName('preset')
      .setDescription('Filter preset name')
      .setRequired(false)
      .addChoices(...PRESET_NAMES.map(p => ({ name: FILTER_PRESETS[p].name, value: p })))),
  async execute(interaction, distube, config) {
    const queue = distube.getQueue(interaction.guildId);
    if (!queue) {
      return interaction.reply({ embeds: [errorEmbed('Nothing Playing', 'No music is currently playing.')], ephemeral: true });
    }

    const presetName = interaction.options.getString('preset');

    // If no preset given, show current filters
    if (!presetName) {
      const active = [...queue.filters.keys()];
      const embed = filtersEmbed(active, PRESET_NAMES, config);
      return interaction.reply({ embeds: [embed] });
    }

    const preset = FILTER_PRESETS[presetName];
    if (!preset) {
      return interaction.reply({ embeds: [errorEmbed('Unknown Filter', `Preset \`${presetName}\` not found.`)], ephemeral: true });
    }

    try {
      if (queue.filters.has(presetName)) {
        queue.filters.remove(presetName);
        await interaction.reply({ embeds: [successEmbed('Filter Removed', `**${preset.name}** disabled.`)] });
      } else {
        if (queue.filters.has(presetName)) queue.filters.remove(presetName);
        queue.filters.add(presetName, preset.ffmpeg);
        await interaction.reply({ embeds: [successEmbed('Filter Applied', `**${preset.name}** enabled ${preset.emojis.join('')}`)] });
      }
    } catch (err) {
      await interaction.reply({ embeds: [errorEmbed('Filter Error', `Could not apply filter: \`${err.message}\``)], ephemeral: true });
    }
  },
};