import { PupeteerBrowser } from "../infrastructure/PupeteerBrowser";
import { Post } from "../types/post";
import { parseTelegramText } from "../util/parseTelegramText.js";

class ScrapeTelegramChannels {
    private pupeteerBrowser: PupeteerBrowser;

    constructor(pupeteerBrowser: PupeteerBrowser) {
        this.pupeteerBrowser = pupeteerBrowser;
    }

    async scrape(channelUrl: string): Promise<Post[]> {
    const baseUrl = "https://t.me/s/";
    const browser = await this.pupeteerBrowser.start();
    const page = await browser.newPage();

    try {
      await page.goto(baseUrl + channelUrl, { waitUntil: "networkidle2", timeout: 30000 });
      await page.waitForSelector(".tgme_widget_message_wrap", { timeout: 15000 });

      // Extrai apenas o ID e o texto cru NO BROWSER (simples, sem funções externas)
      const rawItems: Array<{ num: number; raw: string }> = await page.$$eval(
        ".tgme_widget_message_wrap",
        (wrappers) =>
          wrappers.map((wrap) => {
            const postElement = wrap.querySelector("[data-post]");
            const dataPost = postElement?.getAttribute("data-post") ?? "";
            let extractedNumber = "";
                if (typeof dataPost === "string") {
                    const parts = dataPost.split("/");
                    if (parts.length === 2) {
                        extractedNumber = parts[1];
                    }
                }
                
            const num: number = +extractedNumber
            const bubble = wrap.querySelector(".tgme_widget_message_bubble");
            // preferimos textContent para performance; innerText pode forçar reflow
            const raw = (bubble?.textContent ?? "").trim();

            return { num, raw };
          })
      );

      const posts: Post[] = rawItems.map(({ num, raw }) => {
        const parsed = parseTelegramText(raw); 
        return { text: parsed, number: num,  channel: channelUrl };
      });

      return posts;
    } finally {
      // garante que o browser feche mesmo em erro
      await this.pupeteerBrowser.stop();
    }
  }
}

export { ScrapeTelegramChannels };
