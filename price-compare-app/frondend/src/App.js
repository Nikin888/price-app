import React, { useState } from "react";
import { fetchPrices } from "./api/priceApis";

function App() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [bestDeal, setBestDeal] = useState(null);

  const handleSearch = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setResults([]);
    setBestDeal(null);

    try {
      const data = await fetchPrices(query);

      setResults(data);

      // Extract numeric value from price like "₹52,490"
      const cleanedData = data
        .map((item) => ({
          ...item,
          numericPrice: Number(item.price.replace(/[^\d]/g, "")) || Infinity,
        }))
        .filter((item) => item.numericPrice !== Infinity);

      if (cleanedData.length > 0) {
        const best = cleanedData.reduce((a, b) =>
          a.numericPrice < b.numericPrice ? a : b
        );
        setBestDeal(best);
      }
    } catch (error) {
      console.error("Error:", error);
    }

    setLoading(false);
  };

  return (
    <div style={{ width: "600px", margin: "20px auto", fontFamily: "Arial" }}>
      <h2>Price Comparison App</h2>

      <div style={{ display: "flex", gap: "10px" }}>
        <input
          type="text"
          placeholder="Search product…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ flex: 1, padding: "10px" }}
        />
        <button
          onClick={handleSearch}
          style={{ padding: "10px 20px", cursor: "pointer" }}
        >
          Search
        </button>
      </div>

      {loading && <p>Searching… Please wait</p>}

      {bestDeal && (
        <p style={{ fontWeight: "bold", marginTop: "10px" }}>
          Best price today is {bestDeal.price} on {bestDeal.website}.
        </p>
      )}

      {/* RESULTS DISPLAY */}
      {results.map((item, idx) => (
        <div key={idx} style={{ marginTop: "20px" }}>
          <h3>{item.website}</h3>

          {item.image && (
            <img
              src={item.image}
              alt="product"
              style={{ width: "120px", borderRadius: "5px" }}
            />
          )}

          <p style={{ fontWeight: "bold" }}>{item.title}</p>
          <p style={{ fontSize: "18px" }}>{item.price}</p>

          <a href={item.link} target="_blank" rel="noopener noreferrer">
            View on {item.website}
          </a>

          <hr />
        </div>
      ))}
    </div>
  );
}

export default App;
