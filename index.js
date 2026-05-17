#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const readline = require("readline");

const DANGEROUS_PATTERNS = [
  { pattern: /(['"])\s*[\w-]{20,}\1/, name: "Long secret string" },
  { pattern: /pass(word)?\s*[:=]\s*.{1,}/i, name: "Hardcoded password" },
  { pattern: /BEGIN (RSA|DSA|EC|OPENSSH|PGP) PRIVATE KEY/, name: "Private key" },
  { pattern: /api[_-]?key\s*[:=]\s*.{8,}/i, name: "API key" },
  { pattern: /token\s*[:=]\s*.{8,}/i, name: "Access token" },
  { pattern: /secret\s*[:=]\s*.{8,}/i, name: "Secret value" },
  { pattern: /DATABASE_URL\s*=\s*mysql:|postgres:|mongodb:/i, name: "Database URL" },
];

const MISSING_RULES = [
  { key: "NODE_ENV", suggest: "production" },
  { key: "PORT", suggest: "3000" },
];

function scanFile(filePath) {
  const issues = [];
  try {
    const content = fs.readFileSync(filePath, "utf-8");
    const lines = content.split("\n");
    
    for (const rule of DANGEROUS_PATTERNS) {
      for (let i = 0; i < lines.length; i++) {
        if (rule.pattern.test(lines[i]) && !lines[i].trim().startsWith("#") && !lines[i].trim().startsWith("//")) {
          issues.push({
            type: "warning",
            rule: rule.name,
            file: filePath,
            line: i + 1,
            snippet: lines[i].trim().substring(0, 80),
          });
        }
      }
    }
  } catch (e) {
    issues.push({ type: "error", rule: "Read Error", file: filePath, line: 0, snippet: e.message });
  }
  return issues;
}

function findEnvFiles(dir) {
  const files = [];
  try {
    for (const entry of fs.readdirSync(dir)) {
      const full = path.join(dir, entry);
      if (entry.startsWith(".")) continue;
      try {
        const stat = fs.statSync(full);
        if (stat.isDirectory()) {
          files.push(...findEnvFiles(full));
        } else if (entry.endsWith(".env") || entry === ".env" || entry.startsWith("env.")) {
          files.push(full);
        }
      } catch (_) {}
    }
  } catch (_) {}
  return files;
}

function checkEnvFile(filePath) {
  const issues = [];
  try {
    const content = fs.readFileSync(filePath, "utf-8");
    const present = new Set();
    for (const line of content.split("\n")) {
      const m = line.match(/^([A-Z_][A-Z0-9_]*)\s*=/);
      if (m) present.add(m[1]);
    }
    for (const rule of MISSING_RULES) {
      if (!present.has(rule.key)) {
        issues.push({
          type: "info",
          rule: `Missing ${rule.key}`,
          file: filePath,
          line: 0,
          snippet: `Consider adding: ${rule.key}=${rule.suggest}`,
        });
      }
    }
  } catch (_) {}
  return issues;
}

function main() {
  const target = process.argv[2] || ".";
  const dir = path.resolve(target);
  
  if (!fs.existsSync(dir)) {
    console.log(`\n  ❌  Directory not found: ${dir}\n`);
    process.exit(1);
  }

  console.log(`\n  🔍  Scanning: ${dir}\n`);
  
  const envFiles = findEnvFiles(dir);
  if (envFiles.length === 0) {
    console.log("  ✅  No .env files found. Clean!\n");
    process.exit(0);
  }

  let totalIssues = 0;
  for (const file of envFiles) {
    const scanIssues = scanFile(file);
    const envIssues = checkEnvFile(file);
    const all = [...scanIssues, ...envIssues];
    
    if (all.length > 0) {
      const rel = path.relative(dir, file);
      console.log(`  📄  ${rel} (${all.length} issue${all.length > 1 ? "s" : ""})`);
      for (const issue of all) {
        const icon = issue.type === "warning" ? "⚠️ " : issue.type === "error" ? "❌" : "ℹ️ ";
        console.log(`    ${icon} L${String(issue.line).padStart(3)} | ${issue.rule}`);
        if (issue.snippet) console.log(`       ${issue.snippet}`);
      }
      console.log("");
      totalIssues += all.length;
    }
  }

  if (totalIssues === 0) {
    console.log("  ✅  No issues found!\n");
  } else {
    const warnings = envFiles.reduce((s, f) => s + scanFile(f).filter(i => i.type==="warning").length, 0);
    console.log(`  ─────────────────────────────`);
    console.log(`  ⚠️   ${warnings} potential secret${warnings !== 1 ? "s" : ""} exposed!`);
    console.log(`  💡  Add .env to .gitignore & use .env.example instead.\n`);
    process.exit(1);
  }
}

main();
