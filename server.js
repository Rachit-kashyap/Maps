const express = require("express");
// const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

const app = express();
app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

// 🌍 Homepage
app.get("/", (req, res) => {
  res.render("index");
});

// 🧭 Search route
app.post("/search", async (req, res) => {
  try {
    let { lat, lon, radius, keyword } = req.body;
    radius = parseFloat(radius); // already in meters from client

    // Overpass API Query
    const query = `
      [out:json];
      node["amenity"="${keyword}"](around:${radius},${lat},${lon});
      out;
    `;

    const url = "https://overpass-api.de/api/interpreter";
    const response = await fetch(url, { method: "POST", body: query });
    const data = await response.json();

    const results = data.elements.map((r) => ({
      name: r.tags?.name || "Unknown",
      lat: r.lat,
      lon: r.lon,
      address: `${r.tags?.["addr:street"] || ""}, ${r.tags?.["addr:city"] || ""}`,
      cuisine: r.tags?.cuisine || "-",
      phone: r.tags?.phone || "-",
      website: r.tags?.website || "-",
    }));

    res.render("result", { results, keyword, radius });
  } catch (err) {
    res.status(500).send("Error fetching data: " + err.message);
  }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
