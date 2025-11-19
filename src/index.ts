import { ScrapeTelegramChannels } from "./usecases/ScrapeTelegramChannels.js";
import { PupeteerBrowser } from "./infrastructure/PupeteerBrowser.js";

console.log("Iniciando script de scraping de grupos do Telegram...");

const pupeteerBrowser = new PupeteerBrowser();
const scrapeTelegramChannels = new ScrapeTelegramChannels(pupeteerBrowser);
const content = await scrapeTelegramChannels.scrape("terabyteshopoficial");
console.log(content);


