// =============================================================================
// /filters — List all available and active filters
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { filtersEmbed, errorEmbed } from '../utils/embeds.js';
import { FILTER_PRESETS, PRESET_NAMES } from '../utils/musicManager.js';

export default {
  data: new SlashCommandBuilder()
    .setName('filters')
    .setDescription('List all available audio filter presets'),

  async execute(interaction, distube, config) {
    const queue = distube.getQueue(interaction.guildId);
    const active = queue ? [...queue.filters.keys()] : [];
    const embed = new EmbedBuilder().setColor(config.colors.embed).setTitle('Audio Filter Presets').setTimestamp();
    let desc = '';
    for (const name of PRESET_NAMES) {
      const p = FILTER_PRESETS[name];
      const isActive = active.includes(name);
      desc += `${p.emojis[0] || '•'} **${p.name}** (\`${name}\`) — ${isActive ? '✅ Active' : '⬜ Off'}\n`;
    }
    embed.setDescription(desc);
    embed.setFooter({ text: 'Use /filter <preset> to toggle • Or use the buttons on the Now Playing message' });
    await interaction.reply({ embeds: [embed] });
  },
};