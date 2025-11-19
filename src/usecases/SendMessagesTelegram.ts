import { TelegramBot } from "../infrastructure/TelegramBot.js";

export const SendMessageGroupTelegram = async (
  telegramBot: TelegramBot,
  message: string,
  chatId: string
): Promise<void> => {
  try {
    await telegramBot.sendMessage(message, chatId);
  } catch (error) {
    console.error("Erro ao enviar mensagem para o grupo do Telegram:", error);
  }
};

