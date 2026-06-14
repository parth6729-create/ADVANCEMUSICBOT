// =============================================================================
// /repeat — Set repeat mode (off / track / queue)
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { successEmbed, errorEmbed, getRepeatMode, setRepeatMode, RepeatMode } from '../utils/musicManager.js';

export default {
  data: new SlashCommandBuilder()
    .setName('repeat')
    .setDescription('Set repeat mode')
    .addStringOption(o => o
      .setName('mode')
      .setDescription('Repeat mode')
      .setRequired(true)
      .addChoices(
        { name: 'Off', value: 'off' },
        { name: 'Repeat Track', value: 'track' },
        { name: 'Repeat Queue', value: 'queue' },
      )),

  async execute(interaction, distube, config) {
    const queue = distube.getQueue(interaction.guildId);
    if (!queue) {
      return interaction.reply({ embeds: [errorEmbed('Nothing Playing', 'No music is currently playing.')], ephemeral: true });
    }

    const modeMap = { off: RepeatMode.OFF, track: RepeatMode.SONG, queue: RepeatMode.QUEUE };
    const labelMap = { off: 'Off ➡', track: 'Repeat Track 🔂', queue: 'Repeat Queue 🔁' };
    const modeStr = interaction.options.getString('mode');
    const mode = modeMap[modeStr];

    setRepeatMode(interaction.guildId, mode);
    queue.setRepeatMode(mode);
    await interaction.reply({ embeds: [successEmbed('Repeat Mode', `Set to **${labelMap[modeStr]}**`)] });
  },
};