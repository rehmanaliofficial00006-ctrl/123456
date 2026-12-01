// cr: Abdul MD
// panel/jedacreate — satu file: metadata + kode feature (gabungan se engine7/plugins/panel/jedacreate.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "jedacreate",
  "command": [
    "jedacreate",
    "setjeda",
    "paneljeda",
    "jedapanel"
  ],
  "category": "panel",
  "desc": "Set jeda waktu untuk semua panel create command",
  "usage": ".jedacreate <waktu>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/panel").split('\\').join('/')
module.exports = __hm.plugin("panel/jedacreate", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/jedacreate.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const pluginConfig = {
      name: 'jedacreate',
      alias: ['setjeda', 'paneljeda', 'jedapanel'],
      category: 'panel',
      description: 'Set jeda waqt ke liye sab panel create command',
      usage: '.jedacreate <waqt>',
      example: '.jedacreate 5m',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 0,
      energi: 0,
      isEnabled: true
  }
  
  function parseTime(input) {
      if (!input || input === '0') return 0
      
      const match = input.match(/^(\d+)(s|m|h)?$/i)
      if (!match) return null
      
      const value = parseInt(match[1])
      const unit = (match[2] || 's').toLowerCase()
      
      switch (unit) {
          case 's': return value * 1000
          case 'm': return value * 60 * 1000
          case 'h': return value * 60 * 60 * 1000
          default: return value * 1000
      }
  }
  
  function formatTime(ms) {
      if (ms <= 0) return 'Tanpa jeda'
      
      const seconds = Math.floor(ms / 1000)
      const minutes = Math.floor(seconds / 60)
      const hours = Math.floor(minutes / 60)
      
      if (hours > 0) return `${hours} jam ${minutes % 60} menit`
      if (minutes > 0) return `${minutes} menit ${seconds % 60} detik`
      return `${seconds} detik`
  }
  
  function handler(m, { sock }) {
      const db = getDatabase()
      const input = m.text?.trim()
      
      const DEFAULT_JEDA = 5 * 60 * 1000
      
      if (!input) {
          const currentJeda = db.setting('panelCreateJeda') ?? DEFAULT_JEDA
          return m.reply(
              `⏱️ *ᴊᴇᴅᴀ ᴘᴀɴᴇʟ ᴄʀᴇᴀᴛᴇ*\n\n` +
              `╭┈┈⬡「 📋 *ɪɴꜰᴏ* 」\n` +
              `┃ ◦ Jeda waqt ye: *${formatTime(currentJeda)}*\n` +
              `┃ ◦ Default: *5 minute*\n` +
              `╰┈┈⬡\n\n` +
              `> Istemal karein: \`${m.prefix}jedacreate <waqt>\`\n` +
              `> Misaal: \`${m.prefix}jedacreate 5m\` (5 minute)\n` +
              `> Ke liye off karein: \`${m.prefix}jedacreate 0\`\n\n` +
              `*Format waqt:*\n` +
              `• \`30s\` = 30 second\n` +
              `• \`5m\` = 5 minute\n` +
              `• \`1h\` = 1 ghanta`
          )
      }
      
      const jedaMs = parseTime(input)
      
      if (jedaMs === null) {
          return m.reply(`❌ Format waqt ghalat hai!\n\n> Misaal: 30s, 5m, 1h`)
      }
      
      db.setting('panelCreateJeda', jedaMs)
      db.setting('panelCreateLastUsed', 0)
      
      m.react('✅')
      
      if (jedaMs === 0) {
          return m.reply(
              `✅ *ᴊᴇᴅᴀ ᴅɪɴᴏɴᴀᴋᴛɪꜰᴋᴀɴ*\n\n` +
              `> Panel create abhi baghair jeda`
          )
      }
      
      return m.reply(
          `✅ *ᴊᴇᴅᴀ ᴅɪsᴇᴛ*\n\n` +
          `╭┈┈⬡「 ⏱️ *ᴋᴏɴꜰɪɢ* 」\n` +
          `┃ ◦ Jeda: *${formatTime(jedaMs)}*\n` +
          `╰┈┈⬡\n\n` +
          `> Baad panel banaya gaya, Sab user zaroori hai menunggu ${formatTime(jedaMs)} pehle sakta hai create dobara.`
      )
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
