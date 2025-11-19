import puppeteer from "puppeteer";

console.log("Abrindo navegador...");
const browser = await puppeteer.launch({ headless: false });
const page = await browser.newPage();
await page.goto("https://google.com");
