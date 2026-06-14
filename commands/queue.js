// =============================================================================
// /queue — View the music queue with pagination buttons
// =============================================================================
import { SlashCommandBuilder } from 'discord.js';
import { queueEmbed, queueNavButtons, errorEmbed } from '../utils/embeds.js';
import { setQueuePage } from '../utils/musicManager.js';

const PER_PAGE = 10;

export default {
  data: new SlashCommandBuilder()
    .setName('queue')
    .setDescription('View the music queue')
    .addIntegerOption(o => o.setName('page').setDescription('Page number').setMinValue(1).setRequired(false)),

  async execute(interaction, distube, config) {
    const queue = distube.getQueue(interaction.guildId);
    if (!queue || !queue.songs[0]) {
      return interaction.reply({ embeds: [errorEmbed('Queue Empty', 'No songs in the queue. Use `/play` to add some!')], ephemeral: true });
    }

    const totalPages = Math.max(1, Math.ceil((queue.songs.length - 1) / PER_PAGE));
    let page = interaction.options.getInteger('page') || 1;
    page = Math.min(page, totalPages);
    setQueuePage(interaction.guildId, page);

    const embed = queueEmbed(queue, page, totalPages, config);
    const components = [queueNavButtons(interaction.guildId, page, totalPages)];
    await interaction.reply({ embeds: [embed], components });
  },
};