import { PupeteerBrowser } from "../infrastructure/PupeteerBrowser.js";
import { ScrapeTelegramChannels } from "./ScrapeTelegramChannels.js";
import { PostsRepository } from "../repositories/pgposts.js";

    
export async function FetchPosts() {
    const pupeteerBrowser = new PupeteerBrowser();
    const scrapeTelegramChannels = new ScrapeTelegramChannels(pupeteerBrowser);
    const postsRepository = new PostsRepository();
    const channelUrl = process.env.GROUPS;
    const groups = channelUrl.split(",");

    for (const group of groups) {
        const content = await scrapeTelegramChannels.scrape(group);
        for (const post of content) {
            console.log(post)
            await postsRepository.insertPost(post)
        }
    }

}