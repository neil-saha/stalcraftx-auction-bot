import type { Message } from 'discord.js';
import { config } from '../config';
import { buildHelpEmbed } from '../utils/embeds';

export async function handleHelp(message: Message): Promise<void> {
  await message.reply({ embeds: [buildHelpEmbed(config.discord.prefix)] });
}
