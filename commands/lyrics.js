// =============================================================================
// /lyrics — Fetch lyrics for a song
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { lyricsEmbed, errorEmbed } from '../utils/embeds.js';

export default {
  data: new SlashCommandBuilder()
    .setName('lyrics')
    .setDescription('Fetch lyrics for a song')
    .addStringOption(o => o.setName('title').setDescription('Song title').setRequired(true))
    .addStringOption(o => o.setName('artist').setDescription('Artist name').setRequired(false)),

  async execute(interaction, distube, config) {
    const title = interaction.options.getString('title');
    const artist = interaction.options.getString('artist') || '';
    const query = artist ? `${title} ${artist}` : title;

    if (!process.env.GENIUS_ACCESS_TOKEN) {
      return interaction.reply({ embeds: [errorEmbed('Not Configured', 'Genius API token not set. Add `GENIUS_ACCESS_TOKEN` to your `.env` file.')], ephemeral: true });
    }

    await interaction.deferReply();

    try {
      const { Client: GeniusClient } = await import('genius-lyrics');
      const genius = new GeniusClient(process.env.GENIUS_ACCESS_TOKEN);
      const songs = await genius.songs.search(query);
      if (!songs || songs.length === 0) {
        return interaction.followUp({ embeds: [errorEmbed('Not Found', `No lyrics found for **${query}**.`)] });
      }
      const song = await songs[0].fetch();
      let lyrics = song.lyrics || '';
      lyrics = lyrics.replace(/(\d+ Contributors?)$/gm, '').trim();
      if (!lyrics || lyrics.length < 10) {
        return interaction.followUp({ embeds: [errorEmbed('No Lyrics', 'Lyrics not available for this track.')], });
      }
      const embed = lyricsEmbed(song.title || title, song.artist?.name || artist, lyrics, song.image);
      await interaction.followUp({ embeds: [embed] });
    } catch (err) {
      await interaction.followUp({ embeds: [errorEmbed('Lyrics Error', `Failed to fetch lyrics: \`${err.message}\``)] });
    }
  },
};