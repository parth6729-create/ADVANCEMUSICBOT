// =============================================================================
// /seek — Seek to a position in the current track
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { successEmbed, errorEmbed, formatTime } from '../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('seek')
    .setDescription('Seek to a specific time in the current track')
    .addStringOption(o => o.setName('time').setDescription('Time in seconds (120) or MM:SS (2:00) or HH:MM:SS (1:02:30)').setRequired(true)),

  async execute(interaction, distube, config) {
    const raw = interaction.options.getString('time');
    const queue = distube.getQueue(interaction.guildId);
    if (!queue || !queue.songs[0]) {
      return interaction.reply({ embeds: [errorEmbed('Nothing Playing', 'No music is currently playing.')], ephemeral: true });
    }

    // Parse time
    let seconds;
    try {
      if (raw.includes(':')) {
        const parts = raw.split(':').map(Number);
        if (parts.length === 2) seconds = parts[0] * 60 + parts[1];
        else if (parts.length === 3) seconds = parts[0] * 3600 + parts[1] * 60 + parts[2];
        else throw new Error();
      } else {
        seconds = parseInt(raw);
      }
      if (isNaN(seconds) || seconds < 0) throw new Error();
    } catch {
      return interaction.reply({ embeds: [errorEmbed('Invalid Time', 'Use seconds (120) or MM:SS (2:00) format.')], ephemeral: true });
    }

    const trackDuration = queue.songs[0].duration / 1000;
    if (seconds >= trackDuration) {
      return interaction.reply({ embeds: [errorEmbed('Too Far', `Track is only ${formatTime(trackDuration)} long.`)], ephemeral: true });
    }

    await queue.seek(seconds);
    await interaction.reply({ embeds: [successEmbed('Seeked', `Seeked to **${formatTime(seconds)}** ⏩`)] });
  },
};