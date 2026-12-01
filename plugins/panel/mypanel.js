// cr: Abdul MD
// panel/mypanel — satu file: metadata + kode feature (gabungan se engine8/plugins/panel/mypanel.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "mypanel",
  "command": [
    "mypanel",
    "panelku"
  ],
  "category": "panel",
  "desc": "Lihat panel pterodactyl milik kamu",
  "usage": ".mypanel",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/panel").split('\\').join('/')
module.exports = __hm.plugin("panel/mypanel", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mypanel.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { cleanNumber, getAllRolesForUser } = require("../../lib/ext/src/lib/haimiya-roles-cpanel.e8.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  
  const pluginConfig = {
      name: 'mypanel',
      alias: ['panelku'],
      category: 'panel',
      description: 'Dekhein panel pterodactyl milik aap',
      usage: '.mypanel',
      example: '.mypanel',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  const DB_PATH = path.join(process.cwd(), 'database', 'cpanel', 'panels.json')
  
  const ROLE_EMOJI = {
      owner: '👑',
      ceo: '💼',
      reseller: '🏪'
  }
  
  const ROLE_LABEL = {
      owner: 'Owner',
      ceo: 'CEO',
      reseller: 'Reseller'
  }
  
  function loadDB() {
      if (!fs.existsSync(DB_PATH)) {
          fs.mkdirSync(path.dirname(DB_PATH), { recursive: true })
          fs.writeFileSync(DB_PATH, '{}', 'utf8')
          return {}
      }
      try {
          return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'))
      } catch {
          return {}
      }
  }
  
  function getUserPanels(number) {
      const db = loadDB()
      return db[number] || []
  }
  
  async function handler(m, { sock }) {
      try {
          const number = cleanNumber(m.sender)
          const name = m.pushName
              || sock.contacts?.[m.sender]?.name
              || sock.contacts?.[m.sender]?.notify
              || number
  
          const panels = getUserPanels(number)
          const roles = getAllRolesForUser(m.sender)
  
          let txt = `🖥️ *MY PANEL*\n\n`
          txt += `◈ 👤 *Naam* : ${name}\n`
          txt += `◈ 📱 *Number* : \`${number}\`\n\n`
          txt += `▸ *ROLE*\n`
  
          if (roles.length > 0) {
              for (const r of roles) {
                  const emoji = ROLE_EMOJI[r.role] || '❓'
                  const label = ROLE_LABEL[r.role] || r.role
                  txt += `  ▹ ${emoji} ${r.server.toUpperCase()} ➜ *${label}*\n`
              }
          } else {
              txt += `  ▹ ➖ Nahi maujood hai role\n`
          }
  
          txt += `\n▸ *PANEL*\n`
  
          if (panels.length === 0) {
              txt += `  ▹ 📭 Abhi nahi maujood hai panel\n\n`
              txt += `> Aap abhi nahi memiliki panel pterodactyl apapun waqt ye.`
          } else {
              for (let i = 0; i < panels.length; i++) {
                  const p = panels[i]
                  txt += `  ▹ *${i + 1}.* ${p.name}\n`
                  txt += `       📅 ${p.createdAt || '-'}\n`
              }
          }
  
          return m.reply(txt)
  
      } catch (err) {
          console.error('[mypanel error]', err?.message || err)
          return m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
