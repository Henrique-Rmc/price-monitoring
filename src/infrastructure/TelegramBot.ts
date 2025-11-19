import { Bot } from "grammy";

class TelegramBot {
  private readonly bot: Bot;

  constructor(token: string) {
    this.bot = new Bot(token);
  }

  async sendMessage(message: string, chatId: string): Promise<void> {
    try {
      await this.bot.api.sendMessage(chatId, message);
    } catch (error) {
      console.error("Erro ao enviar mensagem para o grupo do Telegram:", error);
    }
  }
}

export { TelegramBot };

