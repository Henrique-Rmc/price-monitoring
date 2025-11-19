import { ScrapeTelegramChannels } from "./usecases/ScrapeTelegramChannels.js";
import { PupeteerBrowser } from "./infrastructure/PupeteerBrowser.js";
import { db } from "./infrastructure/sqlite.js";
import { PostsRepository } from "./repositories/posts.js";

console.log("Iniciando script de scraping de grupos do Telegram...");

const pupeteerBrowser = new PupeteerBrowser();
const scrapeTelegramChannels = new ScrapeTelegramChannels(pupeteerBrowser);

const channelUrl = process.env.GROUPS!;

const groups = channelUrl.split(",");

const postsRepository = new PostsRepository(db);

for (const group of groups) {
    const content = await scrapeTelegramChannels.scrape(group);
    for (const post of content) {
        await postsRepository.insertPost(post);
    }
}



