import { TextModel } from "../types/textModel";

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