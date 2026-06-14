// =============================================================================
// /join — Join your voice channel
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { successEmbed, errorEmbed, warningEmbed } from '../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('join')
    .setDescription('Make the bot join your voice channel'),

  async execute(interaction, distube, config) {
    const voiceChannel = interaction.member.voice?.channel;
    if (!voiceChannel) {
      return interaction.reply({ embeds: [errorEmbed('Not in Voice', 'You must be in a voice channel.')], ephemeral: true });
    }

    const queue = distube.getQueue(interaction.guildId);
    if (queue) {
      return interaction.reply({ embeds: [warningEmbed('Already Connected', `I'm already in **${queue.voice.channel.name}**.`)], ephemeral: true });
    }

    try {
      await distube.voices.join(voiceChannel);
      await interaction.reply({ embeds: [successEmbed('Joined', `Joined **${voiceChannel.name}** ✅`)] });
    } catch (err) {
      await interaction.reply({ embeds: [errorEmbed('Join Error', `Could not join: \`${err.message}\``)], ephemeral: true });
    }
  },
};