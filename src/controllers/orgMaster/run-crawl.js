require("dotenv").config();
const puppeteer = require("puppeteer");
const { sequelize } = require("../../config/database");
const { DataTypes, Op } = require("sequelize");

// ✅ 1️⃣ Define model to store scraped data
const PageContent = sequelize.define("PageContent", {
    url: { type: DataTypes.STRING(2048), allowNull: false, unique: true },
    title: { type: DataTypes.STRING },
    content: { type: DataTypes.TEXT("long") },
});

// ✅ 2️⃣ Crawl function using Puppeteer
async function crawlWebsite(baseUrl, depth = 2, visited = new Set(), browser = null) {
    if (depth <= 0 || visited.has(baseUrl)) return;
    visited.add(baseUrl);

    console.log(`🌐 Crawling (${depth}): ${baseUrl}`);

    const page = await browser.newPage();

    try {
        await page.goto(baseUrl, { waitUntil: "domcontentloaded", timeout: 20000 });
        const title = await page.title();
        const bodyText = await page.evaluate(() => document.body.innerText.trim());

        // ✅ Save or update the page content in DB
        await PageContent.upsert({ url: baseUrl, title, content: bodyText });
        console.log(`✅ Saved: ${title || baseUrl}`);

        // 🕸️ Extract internal links
        const links = await page.evaluate(() => {
            const anchors = Array.from(document.querySelectorAll("a[href]"));
            return anchors
                .map(a => a.href)
                .filter(href => href.startsWith("http"));
        });

        const baseDomain = new URL(baseUrl).hostname;
        const filteredLinks = [...new Set(
            links.filter(href => new URL(href).hostname === baseDomain)
        )];

        // 🔁 Crawl child links sequentially
        for (const link of filteredLinks) {
            try {
                await crawlWebsite(link, depth - 1, visited, browser);
            } catch (err) {
                console.warn(`⚠️ Error crawling ${link}: ${err.message}`);
            }
        }

    } catch (err) {
        console.warn(`⚠️ Failed to load ${baseUrl}: ${err.message}`);
    } finally {
        await page.close();
    }
}

// ✅ 3️⃣ Entry point
(async () => {
    await sequelize.sync();
    console.log("✅ Database connected and synced");

    const startUrl = process.argv[2] || "https://www.thechennaimobiles.com";
    const depth = parseInt(process.argv[3]) || 2;

    const browser = await puppeteer.launch({ headless: true });
    await crawlWebsite(startUrl, depth, new Set(), browser);
    await browser.close();

    console.log("🎯 Crawl completed successfully!");
    process.exit(0);
})();
