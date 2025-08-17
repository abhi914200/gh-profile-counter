import express from "express";
import fs from "fs";
import path from "path";
import cors from "cors";

const app = express();
app.use(cors());

const __dirname = path.resolve();
const dataFile = path.join(__dirname, "visits.json");

// load or init visits data
let visits = {};
if (fs.existsSync(dataFile)) {
  visits = JSON.parse(fs.readFileSync(dataFile, "utf-8"));
} else {
  visits = { abhi914200: 0 };
}

// your IP to exclude (replace with your IP)
const MY_IP = "123.45.67.89"; 

// endpoint for badge (Shields.io)
app.get("/ghcounter", (req, res) => {
  const username = req.query.username || "unknown";
  const visitorIP = req.headers["x-forwarded-for"] || req.socket.remoteAddress;

  if (username) {
    // only count if NOT your IP
    if (visitorIP !== MY_IP) {
      visits[username] = (visits[username] || 0) + 1;
      fs.writeFileSync(dataFile, JSON.stringify(visits, null, 2));
    }

    res.json({
      schemaVersion: 1,
      label: "Profile Views",
      message: `${visits[username]}`,
      color: "blue"
    });
  } else {
    res.status(400).json({ error: "Missing username" });
  }
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`✅ Server running on port ${port}`));
