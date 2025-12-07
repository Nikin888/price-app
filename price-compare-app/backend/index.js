const express = require("express");
const axios = require("axios");
const cheerio = require("cheerio");
const cors = require("cors");

const app = express();
app.use(cors());


// ---------------------
// SCRAPE AMAZON
// ---------------------
async function scrapeAmazon(product) {
  try {
    const url = `https://www.amazon.in/s?k=${encodeURIComponent(product)}`;

    const { data } = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
      },
    });

    const $ = cheerio.load(data);

    const price = $("span.a-price-whole").first().text().trim();
    const title = $("span.a-size-medium.a-color-base.a-text-normal")
      .first()
      .text()
      .trim();
    const link =
      "https://www.amazon.in" +
      $("a.a-link-normal.s-no-outline").first().attr("href");

    return {
      website: "Amazon",
      title: title || "Not Found",
      price: price ? "₹" + price : "Not Found",
      link: link || "Not Found",
    };
  } catch (error) {
    return { website: "Amazon", error: "Failed to fetch" };
  }
}


// ---------------------
// SCRAPE FLIPKART
// ---------------------
async function scrapeFlipkart(product) {
  try {
    const url = `https://www.flipkart.com/search?q=${encodeURIComponent(product)}`;

    const { data } = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
      },
    });

    const $ = cheerio.load(data);

    const title = $("div._4rR01T").first().text().trim();
    const price = $("div._30jeq3._1_WHN1").first().text().trim();
    const link =
      "https://www.flipkart.com" + $("a._1fQZEK").first().attr("href");

    return {
      website: "Flipkart",
      title: title || "Not Found",
      price: price || "Not Found",
      link: link || "Not Found",
    };
  } catch (error) {
    return { website: "Flipkart", error: "Failed to fetch" };
  }
}



// ---------------------
// MAIN API — compare prices
// ---------------------
app.get("/compare", async (req, res) => {
  const product = req.query.q;

  if (!product) return res.json({ error: "Product name required" });

  const amazon = await scrapeAmazon(product);
  const flipkart = await scrapeFlipkart(product);

  res.json([amazon, flipkart]);
});

app.listen(5000, () => console.log("Backend running on port 5000"));
