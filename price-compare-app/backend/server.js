import express from "express";
import axios from "axios";
import * as cheerio from "cheerio";
import cors from "cors";

const app = express();
app.use(cors());

// UTIL: Clean price text
const cleanPrice = (txt) => {
  if (!txt) return null;
  return txt.replace(/[,₹\s]/g, "");
};

// MAIN ROUTE: /api/search?q=iphone
app.get("/api/search", async (req, res) => {
  const query = req.query.q;
  if (!query) {
    return res.status(400).json({ error: "Missing ?q= query" });
  }

  const amazonURL = `https://www.amazon.in/s?k=${encodeURIComponent(query)}`;
  const flipkartURL = `https://www.flipkart.com/search?q=${encodeURIComponent(query)}`;

  let amazon = {};
  let flipkart = {};

  // ⭐ SCRAPE AMAZON
  try {
    const { data } = await axios.get(amazonURL, {
      headers: { "User-Agent": "Mozilla/5.0" }
    });
    const $ = cheerio.load(data);

    amazon.title = $("span.a-size-medium.a-color-base.a-text-normal").first().text().trim();
    amazon.price = $("span.a-price-whole").first().text().trim();
    amazon.image = $("img.s-image").first().attr("src");
    amazon.link = amazonURL;

  } catch (err) {
    amazon = { error: "Amazon scrape failed" };
  }

  // ⭐ SCRAPE FLIPKART
  try {
    const { data } = await axios.get(flipkartURL, {
      headers: { "User-Agent": "Mozilla/5.0" }
    });
    const $ = cheerio.load(data);

    flipkart.title = $("div._4rR01T").first().text().trim();
    flipkart.price = $("div._30jeq3._1_WHN1").first().text().trim();
    flipkart.image = $("img._396cs4").first().attr("src");
    flipkart.link = flipkartURL;

  } catch (err) {
    flipkart = { error: "Flipkart scrape failed" };
  }

  return res.json({
    amazon,
    flipkart
  });
});

// START SERVER
app.listen(5000, () => {
  console.log("✅ Backend running on http://localhost:5000");
});
