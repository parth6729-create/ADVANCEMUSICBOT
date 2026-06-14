// =============================================================================
// /djrole — Set or remove the DJ role for this server
// =============================================================================
import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { successEmbed, errorEmbed, warningEmbed } from '../utils/embeds.js';
import { setDJRole, getDJRole } from '../utils/musicManager.js';

export default {
  data: new SlashCommandBuilder()
    .setName('djrole')
    .setDescription('Set or remove the DJ role (requires Manage Server permission)')
    .addRoleOption(o => o.setName('role').setDescription('DJ role (omit to remove current)').setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction, distube, config) {
    const role = interaction.options.getRole('role');
    if (role) {
      setDJRole(interaction.guildId, role.id);
      await interaction.reply({ embeds: [successEmbed('DJ Role Set', `DJ role set to **${role.name}**. Only members with this role can use admin commands.`)] });
    } else {
      const current = getDJRole(interaction.guildId);
      if (!current) {
        return interaction.reply({ embeds: [warningEmbed('No DJ Role', 'No DJ role is currently set.')], ephemeral: true });
      }
      setDJRole(interaction.guildId, null);
      await interaction.reply({ embeds: [successEmbed('DJ Role Removed', 'DJ role has been removed. Everyone can use all commands.')] });
    }
  },
};