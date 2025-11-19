import puppeteer, { Browser } from "puppeteer";

class PupeteerBrowser {
    private browser: Browser | null = null;
    
    async start(): Promise<Browser> {
        if (this.browser) {
            return this.browser;
        }
        this.browser = await puppeteer.launch({ headless: false });
        return this.browser;
    }

    async stop(): Promise<void> {
        if (this.browser) {
            await this.browser.close();
            this.browser = null;
        }
    }

    getBrowser(): Browser | null {
        return this.browser;
    }
}

export { PupeteerBrowser };
