import { Page } from "puppeteer";
import { PupeteerBrowser } from "../infrastructure/PupeteerBrowser";

class ScrapeTelegramChannels {
    private pupeteerBrowser: PupeteerBrowser;

    constructor(pupeteerBrowser: PupeteerBrowser) {
        this.pupeteerBrowser = pupeteerBrowser;
    }

    async scrape(channelUrl: string): Promise<Post[]> {
        const baseUrl = "https://t.me/s/";
        const browser = await this.pupeteerBrowser.start();
        const page = await browser.newPage();
        await page.goto(baseUrl + channelUrl);
        await page.waitForSelector("body > main > div > section > div");

        await this.scrollToPosts(page, 60);
        
        const elements = await page.$$eval(
            "body > main > div > section > div",
            (divs, channelUrl) => divs.map((div) => {
                let text = "";
                const subDiv = div.querySelector("div.tgme_widget_message.text_not_supported_wrap.js-widget_message");
                if (subDiv && subDiv.getAttribute("data-post")) {
                    text = subDiv.innerText || "";
                }

                const dataPost = subDiv?.getAttribute("data-post") || "";
                let extractedNumber = "";
                if (typeof dataPost === "string") {
                    const parts = dataPost.split("/");
                    if (parts.length === 2) {
                        extractedNumber = parts[1];
                    }
                }
                
                return {
                    text: text,
                    number: parseInt(extractedNumber),
                    channel: channelUrl
                } as Post;
            }),
            channelUrl
        );
        await this.pupeteerBrowser.stop();

        return elements;
    }
    
    private async scrollToPosts(page: Page, totalPosts: number): Promise<void> {

        let lastCount = 0;
        let sameCountTries = 0;
        while (true) {
            const currentCount = await page.$$eval(
                "body > main > div > section > div",
                (divs) => divs.length
            );
            console.log(`currentCount: ${currentCount}, totalPosts: ${totalPosts}`);
            if (currentCount >= totalPosts) {
                break;
            }
            if (currentCount === lastCount) {
                sameCountTries++;
            } else {
                sameCountTries = 0;
            }
            if (sameCountTries > 10) {
                // Já tentamos várias vezes e não está aumentando, então vamos sair do loop
                break;
            }
            lastCount = currentCount;

            // Faz scroll para cima para carregar mais posts
            await page.evaluate(() => {
                // @ts-ignore
                window.scrollTo(0, 0);
            });
            await new Promise(resolve => setTimeout(resolve, 500));
        }
    }
}

export { ScrapeTelegramChannels };
