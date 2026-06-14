// =============================================================================
// /play — Play a song from YouTube, Spotify, SoundCloud, or a direct URL
// =============================================================================
import { SlashCommandBuilder, ChannelType } from 'discord.js';
import { addedToQueueEmbed, errorEmbed, successEmbed, formatTime } from '../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('Play a song or add it to the queue')
    .addStringOption(o => o.setName('query').setDescription('Song name, YouTube/Spotify/SoundCloud URL').setRequired(true)),

  async execute(interaction, distube, config) {
    const query = interaction.options.getString('query');
    const member = interaction.member;
    const voiceChannel = member.voice?.channel;

    if (!voiceChannel) {
      return interaction.reply({ embeds: [errorEmbed('Not in Voice', 'You must be in a voice channel to play music.')], ephemeral: true });
    }

    if (!voiceChannel.joinable) {
      return interaction.reply({ embeds: [errorEmbed('Cannot Join', 'I do not have permission to join that voice channel.')], ephemeral: true });
    }

    if (!voiceChannel.speakable) {
      return interaction.reply({ embeds: [errorEmbed('Cannot Speak', 'I do not have permission to speak in that voice channel.')], ephemeral: true });
    }

    const queue = distube.getQueue(interaction.guildId);
    if (queue && queue.voice.channelId !== voiceChannel.id) {
      return interaction.reply({ embeds: [errorEmbed('Wrong Channel', `I'm already playing in **${queue.voice.channel.name}**. Join that channel first.`)], ephemeral: true });
    }

    if (queue && queue.songs.length >= config.maxQueueSize) {
      return interaction.reply({ embeds: [errorEmbed('Queue Full', `Queue is at the maximum of **${config.maxQueueSize}** tracks.`)], ephemeral: true });
    }

    await interaction.deferReply();

    try {
      const voice = interaction.member.voice.channel;
      await distube.play(voice, query, {
        textChannel: interaction.channel,
        member: interaction.member,
      });
    } catch (err) {
      return interaction.followUp({ embeds: [errorEmbed('Play Error', `Could not play that: \`${err.message}\``)] });
    }

    // DisTube events (addSong / playSong) handle the embed replies.
    // We edit the deferred reply to confirm.
    const q = distube.getQueue(interaction.guildId);
    if (q && q.songs.length > 1) {
      // Song was added to queue (playSong will handle first play)
      const song = q.songs[q.songs.length - 1];
      const embed = addedToQueueEmbed(song, q.songs.length - 1, q, member, config);
      await interaction.editReply({ embeds: [embed] });
    } else {
      await interaction.deleteReply().catch(() => {});
    }
  },
};