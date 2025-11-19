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
        
        const elements = await page.$$eval(
            "body > main > div > section > div",
            (divs, channelUrl) => divs.map((div) => {
                let text = "";
                const subDiv = div.querySelector("div.tgme_widget_message.text_not_supported_wrap.js-widget_message");
                if (subDiv && subDiv.getAttribute("data-post")) {
                    text = subDiv.innerText || "";
                }
                return {
                    text: text,
                    number: subDiv?.getAttribute("data-post") || "",
                    channel: channelUrl
                } as Post;
            }),
            channelUrl
        );
        await this.pupeteerBrowser.stop();

        return elements;
    }   
}

export { ScrapeTelegramChannels };
