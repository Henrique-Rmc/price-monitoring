import { PupeteerBrowser } from "../infrastructure/PupeteerBrowser";
import { Post } from "../types/post";
import { TextModel } from "../types/textModel";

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

export function parseTelegramText(text: string): TextModel {
  // 1) captura o link que começa com http(s) e vai até o primeiro ? ou espaço
  const linkRegex = /(https?:\/\/[^\s\?]+)/i;
  const linkMatch = text.match(linkRegex);
  const link = linkMatch ? linkMatch[1].trim() : "";

  let productName = "";
  if (link) {
    try {
      const u = new URL(link);
      const segs = u.pathname.split("/").filter(Boolean); // remove entradas vazias
      // procura o segmento "produto" e pega o que vem 2 posições depois (produto / id / slug)
      const prodIndex = segs.findIndex(s => s.toLowerCase() === "produto");
      if (prodIndex >= 0 && segs.length > prodIndex + 2) {
        const slug = segs[prodIndex + 2];
        // decode e formata
        productName = decodeURIComponent(slug).replace(/-/g, " ").trim();
      } else {
        // fallback: pega último segmento com hífen (possível slug)
        const candidate = segs.slice().reverse().find(s => s.includes("-"));
        if (candidate) productName = decodeURIComponent(candidate).replace(/-/g, " ").trim();
      }
    } catch {
      productName = "";
    }
  }

  // 3) fallback por texto (maior linha sem preço e sem link)
  if (!productName) {
    const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
    productName = lines
      .filter(l => !/R\$|https?:\/\//i.test(l))
      .sort((a, b) => b.length - a.length)[0] || "";
  }

  // 4) captura preço (R$ 1.234,56 ou R$1234,56 etc.)
  const priceRegex = /R\$\s*([\d\.,]+)/i;
  const priceMatch = text.match(priceRegex);
  const value = priceMatch
    ? (() => {
        // remove pontos de milhar e troca vírgula por ponto
        const raw = priceMatch[1].replace(/\./g, "").replace(",", ".");
        const n = Number(raw);
        return Number.isFinite(n) ? n : null;
      })()
    : null;

  return {
    name: productName,
    value,
    link
  };
}