const fs = require("fs");
const path = require("path");

const elements = {};

// Create button
function createButton(id, text) {
  console.log(`[CREATE BUTTON] id=${id} text=${text}`);
  elements[id] = { type: "button", text };
}

// Alert action
function alertAction(msg) {
  console.log(`[ALERT] ${msg}`);
}

// Register click
function onClick(id, callback) {
  console.log(`[EVENT] onClick registered for ${id}`);
  // simulate click
  console.log(`[SIMULATE CLICK] ${id}`);
  callback();
}

// Parse BJVE
function runBJVE(code) {
  const lines = code.split("\n");

  let currentEvent = null;
  let eventCode = [];

  for (let line of lines) {
    line = line.trim();

    if (line.startsWith("createButton")) {
      const match = /id=(\w+) text="(.+)"/.exec(line);
      if (match) {
        createButton(match[1], match[2]);
      }
    }

    else if (line.startsWith("alert")) {
      const msg = line.replace("alert ", "").replace(/"/g, "");
      alertAction(msg);
    }

    else if (line.startsWith("onClick")) {
      const match = /onClick (\w+)/.exec(line);
      if (match) {
        currentEvent = match[1];
        eventCode = [];
      }
    }

    else if (line === "}") {
      if (currentEvent) {
        onClick(currentEvent, () => {
          eventCode.forEach(cmd => runBJVE(cmd));
        });
        currentEvent = null;
      }
    }

    else if (currentEvent) {
      eventCode.push(line);
    }
  }
}

// Scan files
function scanDir(dir) {
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const fullPath = path.join(dir, file);

    if (fs.statSync(fullPath).isDirectory()) {
      scanDir(fullPath);
    } else if (file.endsWith(".bjve")) {
      console.log(`\n=== Running ${file} ===`);
      const code = fs.readFileSync(fullPath, "utf-8");
      runBJVE(code);
    }
  }
}

scanDir(".");
