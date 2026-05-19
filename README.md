# 🔒 dotguard

> Scan your project for hardcoded secrets before they leak.

[![npm](https://img.shields.io/npm/v/@wuchunjie/dotguard)](https://www.npmjs.com/package/@wuchunjie/dotguard)
[![npm downloads](https://img.shields.io/npm/dm/@wuchunjie/dotguard)](https://www.npmjs.com/package/@wuchunjie/dotguard)
[![license](https://img.shields.io/npm/l/@wuchunjie/dotguard)](https://github.com/wuchunjie00/dotguard/blob/main/LICENSE)

## Quick Start

```bash
npm i -g @wuchunjie/dotguard
dotguard
```

## Features

- 🔍 Scans for hardcoded API keys, tokens, and passwords
- 📁 Checks `.env` files, config files, and source code
- 📊 Generates JSON reports for CI integration
- ⚡ Fast — scans 1000+ files in seconds

## Usage

```bash
# Scan current directory
dotguard

# Scan specific path
dotguard --path ./src

# Generate JSON report
dotguard --report json > security-report.json

# Recursive scan
dotguard --recursive ~/projects/
```

## GitHub Actions Integration

```yaml
- name: Secret Scan
  run: npx @wuchunjie/dotguard
```

## Why dotguard?

I built this after finding 3 leaked secrets in my own public repos — including a production database password that had been exposed for 8 months. Don't let that happen to you.

---

## 🛠️ More Free CLI Tools

| Tool | Description | Install |
|------|-------------|---------|
| [scaffoldx](https://github.com/wuchunjie00/scaffoldx) | Project scaffolding — 12 templates | `npm i -g scaffoldx-cli` |
| [dotguard](https://github.com/wuchunjie00/dotguard) | Secret detection & scanning | `npm i -g @wuchunjie/dotguard` |
| [gitpulse](https://github.com/wuchunjie00/gitpulse) | Git analytics & hotspots | `npm i -g @wuchunjie/gitpulse` |
| [snippetx](https://github.com/wuchunjie00/snippetx) | CLI snippet manager | `npm i -g @wuchunjie/snippetx` |

**One-liner:** `npm i -g scaffoldx-cli @wuchunjie/dotguard @wuchunjie/gitpulse @wuchunjie/snippetx`

☕ [Ko-fi](https://ko-fi.com/wuchunjie) | 📝 [Dev.to](https://dev.to/ke_jia_24bb2f9f84f14f728a) | 💬 [Discussions](https://github.com/wuchunjie00/scaffoldx/discussions)
