import express from "express";
import fs from "fs";
import path from "path";
import cors from "cors";

const app = express();
app.use(cors());

const __dirname = path.resolve();
const dataFile = path.join(__dirname, "visits.json");

// Safe JSON load
let visits = {};
try {
  if (fs.existsSync(dataFile)) {
    const raw = fs.readFileSync(dataFile, "utf-8").trim();
    visits = raw ? JSON.parse(raw) : {};
  }
} catch (err) {
  console.error("⚠️ Error reading visits.json, resetting...", err);
  visits = {};
  fs.writeFileSync(dataFile, JSON.stringify(visits, null, 2));
}

// your IP to exclude (replace with your IP)
const MY_IP = "103.199.180.222";

// endpoint for badge (Shields.io)
app.get("/ghcounter", (req, res) => {
  const username = req.query.username || "unknown";

  // extract client IP safely
  let visitorIP = req.headers["x-forwarded-for"] || req.socket.remoteAddress;
  if (visitorIP.includes(",")) {
    visitorIP = visitorIP.split(",")[0].trim();
  }

  if (username) {
    // only count if NOT your IP
    if (visitorIP !== MY_IP) {
      visits[username] = (visits[username] || 0) + 1;
      fs.writeFileSync(dataFile, JSON.stringify(visits, null, 2));
    }

    const count = visits[username] || 0;

    // ✅ Shields.io JSON response format
    res.json({
      schemaVersion: 1,
      label: "Profile Views",
      message: count.toString(),
      color: "blue"
    });
  } else {
    res.status(400).json({ error: "Missing username" });
  }
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`✅ Server running on port ${port}`));
