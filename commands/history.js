// =============================================================================
// /history — Show recently played tracks
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { infoEmbed, errorEmbed, formatTime } from '../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('history')
    .setDescription('Show recently played tracks'),

  async execute(interaction, distube, config) {
    const queue = distube.getQueue(interaction.guildId);
    const previous = queue?.previousSongs || [];
    if (previous.length === 0) {
      return interaction.reply({ embeds: [errorEmbed('No History', 'No tracks have been played yet.')], ephemeral: true });
    }
    const lines = previous.slice(-20).reverse().map((s, i) => {
      const dur = formatTime(s.duration / 1000);
      const title = s.name?.length > 50 ? s.name.slice(0, 47) + '...' : (s.name || 'Unknown');
      return `\`${String(i + 1).padStart(2)}.\` [${title}](${s.url || '#'}) \`${dur}\``;
    }).join('\n');
    await interaction.reply({ embeds: [infoEmbed('Track History', lines, config)] });
  },
};