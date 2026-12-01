// cr: Abdul MD
// panel/gcseller — satu file: metadata + kode feature (gabungan se engine8/plugins/panel/gcseller.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "addgcsellerv1",
  "command": [
    "addgcsellerv1",
    "addgcsellerv2",
    "addgcsellerv3",
    "addgcsellerv4",
    "addgcsellerv5",
    "resetgcsellerv1",
    "resetgcsellerv2",
    "resetgcsellerv3",
    "resetgcsellerv4",
    "resetgcsellerv5"
  ],
  "category": "panel",
  "desc": "Daftarkan grup sebagai GC Seller panel (akses command create server)",
  "usage": ".addgcsellerv1 (di dalam grup)",
  "owner": true,
  "group": true,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/panel").split('\\').join('/')
module.exports = __hm.plugin("panel/gcseller", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gcseller.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const config = __hmDef(require("../../lib/ext/config.e8.js"));
  const { isLid, lidToJid } = require("../../lib/ext/src/lib/haimiya-lid.e8.js");
  const CPANEL_DIR = path.join(process.cwd(), 'database', 'cpanel')
  const VALID_SERVERS = ['v1', 'v2', 'v3', 'v4', 'v5']
  
  function ensureDir() {
      if (!fs.existsSync(CPANEL_DIR)) {
          fs.mkdirSync(CPANEL_DIR, { recursive: true })
      }
  }
  
  function getFilePath(version) {
      return path.join(CPANEL_DIR, `gcseller_${version}.json`)
  }
  
  function loadGcSeller(version) {
      ensureDir()
      const filePath = getFilePath(version)
      if (!fs.existsSync(filePath)) return null
      try {
          return JSON.parse(fs.readFileSync(filePath, 'utf8'))
      } catch {
          return null
      }
  }
  
  function saveGcSeller(version, groupJid) {
      ensureDir()
      fs.writeFileSync(getFilePath(version), JSON.stringify(groupJid), 'utf8')
  }
  
  function isGcSeller(chatJid, version) {
      if (!chatJid?.endsWith('@g.us')) return false
      return loadGcSeller(version) === chatJid
  }
  
  function getGcSellerVersion(chatJid) {
      if (!chatJid?.endsWith('@g.us')) return null
      for (const ver of VALID_SERVERS) {
          if (loadGcSeller(ver) === chatJid) return ver
      }
      return null
  }
  
  const allCommands = []
  VALID_SERVERS.forEach(ver => {
      allCommands.push(`addgcseller${ver}`, `resetgcseller${ver}`)
  })
  
  const pluginConfig = {
      name: allCommands,
      alias: [],
      category: 'panel',
      description: 'Daftarkan group sebagai GC Seller panel (akses command create server)',
      usage: '.addgcsellerv1 (di mein group)',
      example: '.addgcsellerv1',
      isOwner: true,
      isGroup: true,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  function hasAccess(senderJid, isOwner) {
      if (isOwner) return true
      let jid = senderJid
      if (isLid(jid)) jid = lidToJid(jid)
      const number = jid?.replace(/@.*$/, '')
      const ownerPanels = config.pterodactyl?.ownerPanels || []
      return ownerPanels.includes(number)
  }
  
  function parseCommand(cmd) {
      const match = cmd.match(/^(addgcseller|resetgcseller)(v[1-5])$/i)
      if (!match) return null
      return {
          action: match[1].toLowerCase().startsWith('add') ? 'add' : 'reset',
          version: match[2].toLowerCase()
      }
  }
  
  function handler(m) {
      const parsed = parseCommand(m.command)
      if (!parsed) return m.reply('❌ Command ghalat hai.')
  
      if (!hasAccess(m.sender, m.isOwner)) {
          return m.reply('❌ *ᴀᴋsᴇs ᴅɪᴛᴏʟᴀᴋ*\n\n> Fitur ini hanya untuk Owner atau Owner Panel.')
      }
  
      const { action, version } = parsed
      const serverLabel = version.toUpperCase()
  
      if (action === 'add') {
          const current = loadGcSeller(version)
          if (current === m.chat) {
              return m.reply(`❌ Group ye ho chuka terdaftar sebagai GC Seller *${serverLabel}*.`)
          }
  
          saveGcSeller(version, m.chat)
          m.react('✅')
  
          let txt = `✅ *ɢᴄ sᴇʟʟᴇʀ ${serverLabel} ᴅɪᴛᴀᴍʙᴀʜᴋᴀɴ*\n\n`
          txt += `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n`
          txt += `┃ 🖥️ sᴇʀᴠᴇʀ: \`${serverLabel}\`\n`
          txt += `┃ 👥 ɢʀᴜᴘ: \`${m.groupName || m.chat}\`\n`
          txt += `┃ 🔓 ᴀᴋsᴇs: \`1gb${version}\` - \`10gb${version}\`, \`unli${version}\`\n`
          if (current) {
              txt += `┃ ⚠️ ᴘʀᴇᴠ: \`${current}\` (diganti)\n`
          }
          txt += `╰┈┈⬡\n\n`
          txt += `> Sab member group ye abhi sakta hai create server ${serverLabel}.`
          return m.reply(txt)
      }
  
      if (action === 'reset') {
          const current = loadGcSeller(version)
          if (!current) {
              return m.reply(`❌ Abhi nahi maujood hai GC Seller terdaftar ke liye *${serverLabel}*.`)
          }
  
          saveGcSeller(version, null)
          m.react('✅')
          return m.reply(
              `✅ *ɢᴄ sᴇʟʟᴇʀ ${serverLabel} ᴅɪʀᴇsᴇᴛ*\n\n` +
              `> Group: \`${current}\`\n` +
              `> Server *${serverLabel}* nahi dobara terhubung ke group manapun.`
          )
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "loadGcSeller", { enumerable: true, get: () => loadGcSeller });
  Object.defineProperty(__hmExports, "saveGcSeller", { enumerable: true, get: () => saveGcSeller });
  Object.defineProperty(__hmExports, "isGcSeller", { enumerable: true, get: () => isGcSeller });
  Object.defineProperty(__hmExports, "getGcSellerVersion", { enumerable: true, get: () => getGcSellerVersion });
  Object.defineProperty(__hmExports, "VALID_SERVERS", { enumerable: true, get: () => VALID_SERVERS });
  return __hmExports
})
