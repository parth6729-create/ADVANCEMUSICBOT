// =============================================================================
// /nowplaying or /np — Show currently playing track
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { nowPlayingWithProgress, formatTime, errorEmbed } from '../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('nowplaying')
    .setDescription('Show the currently playing track')
    .addStringOption(o => o.setName('name').setDescription('Alias: /np').setRequired(false)),

  async execute(interaction, distube, config) {
    const queue = distube.getQueue(interaction.guildId);
    if (!queue || !queue.songs[0]) {
      return interaction.reply({ embeds: [errorEmbed('Nothing Playing', 'No music is currently playing.')], ephemeral: true });
    }

    const song = queue.songs[0];
    const elapsed = (queue.currentTime || 0) / 1000;
    const total = song.duration / 1000;
    const embed = nowPlayingWithProgress(song, queue, config);
    embed.addFields(
      { name: 'Volume', value: `\`${queue.volume}%\``, inline: true },
      { name: 'Repeat', value: `${queue.repeatMode === 1 ? '🔂 Track' : queue.repeatMode === 2 ? '🔁 Queue' : '➡ Off'}`, inline: true },
      { name: 'Filters', value: queue.filters.size > 0 ? [...queue.filters.keys()].join(', ') : 'None', inline: true },
    );
    embed.setFooter({ text: `Elapsed: ${formatTime(elapsed)} / ${formatTime(total)}` });
    await interaction.reply({ embeds: [embed] });
  },
};