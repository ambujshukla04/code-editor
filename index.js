const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const { Script, createContext } = require("vm");
const axios = require("axios");

const app = express();
app.use(cors()); // ✅ Allow frontend to connect
app.use(bodyParser.json());

// Python run function
async function runPythonCode(code) {
  try {
    const response = await axios.post(
      "https://9kl9qj1fxi.execute-api.ap-south-1.amazonaws.com/production/python-code",
      { code }
    );
    return response.data;
  } catch (error) {
    return error.message;
  }
}

// JavaScript run function
async function runJavaScriptCode(code) {
  try {
    const logs = [];
    const sandbox = {
      console: {
        log: (...args) => logs.push(args.join(" ")),
      },
    };
    const context = createContext(sandbox);
    const script = new Script(code);
    script.runInNewContext(context);
    return logs.join("\n");
  } catch (err) {
    return err.message;
  }
}

// API Route
app.post("/run-code", async (req, res) => {
  const { language, code } = req.body;
  let result;

  if (language === "python") {
    result = await runPythonCode(code);
  } else if (language === "javascript") {
    result = await runJavaScriptCode(code);
  } else {
    return res.status(400).json({ error: "Unsupported language" });
  }

  res.json({ output: result });
});

// Server start
app.listen(5000, () => {
  console.log("🚀 Server running at http://localhost:5000");
});
