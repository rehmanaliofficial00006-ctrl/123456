// cr: Abdul MD
// panel/listuser — satu file: metadata + kode feature (gabungan se engine8/plugins/panel/listuser.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "listuserv1",
  "command": [
    "listuserv1",
    "listuserv2",
    "listuserv3",
    "listuserv4",
    "listuserv5",
    "usersv1",
    "usersv2",
    "usersv3",
    "usersv4",
    "usersv5",
    "listpanelv1",
    "listpanelv2",
    "listpanelv3",
    "listpanelv4",
    "listpanelv5"
  ],
  "category": "panel",
  "desc": "List semua user di panel (v1-v5)",
  "usage": ".listuserv1 atau .listuserv2",
  "owner": false,
  "group": false,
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
module.exports = __hm.plugin("panel/listuser", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/listuser.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e8.js"));
  const { hasFullAccess, getUserRole, VALID_SERVERS } = require("../../lib/ext/src/lib/haimiya-roles-cpanel.e8.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  const allCommands = VALID_SERVERS.map(v => `listuser${v}`)
  const allAliases = [
      ...VALID_SERVERS.map(v => `users${v}`),
      ...VALID_SERVERS.map(v => `listpanel${v}`)
  ]
  
  const pluginConfig = {
      name: allCommands,
      alias: allAliases,
      category: 'panel',
      description: 'List sab user di panel (v1-v5)',
      usage: '.listuserv1 ya .listuserv2',
      example: '.listuserv1',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  function parseServerVersion(cmd) {
      const match = cmd.match(/v([1-5])$/i)
      if (!match) return { server: 'v1', serverKey: 's1' }
      return { server: 'v' + match[1], serverKey: 's' + match[1] }
  }
  
  function getServerConfig(pteroConfig, serverKey) {
      const serverConfigs = {
          's1': pteroConfig.server1,
          's2': pteroConfig.server2,
          's3': pteroConfig.server3,
          's4': pteroConfig.server4,
          's5': pteroConfig.server5
      }
      return serverConfigs[serverKey] || null
  }
  
  function validateServerConfig(serverConfig) {
      const missing = []
      if (!serverConfig?.domain) missing.push('domain')
      if (!serverConfig?.apikey) missing.push('apikey (PTLA)')
      return missing
  }
  
  function getAvailableServers(pteroConfig) {
      const available = []
      for (let i = 1; i <= 5; i++) {
          const cfg = pteroConfig[`server${i}`]
          if (cfg?.domain && cfg?.apikey) available.push(`v${i}`)
      }
      return available
  }
  
  async function handler(m, { sock }) {
      const pteroConfig = config.pterodactyl
      
      const { server: serverVersion, serverKey } = parseServerVersion(m.command)
      const serverLabel = serverVersion.toUpperCase()
      
      if (!hasFullAccess(m.sender, serverVersion, m.isOwner)) {
          const userRole = getUserRole(m.sender, serverVersion)
          return m.reply(
              `❌ *ᴀᴋsᴇs ᴅɪᴛᴏʟᴀᴋ*\n\n` +
              `> Aap nahi punya akses ke *${serverLabel}*\n` +
              `> Role aap: *${userRole || 'Tidak ada'}*`
          )
      }
      
      const serverConfig = getServerConfig(pteroConfig, serverKey)
      const missingConfig = validateServerConfig(serverConfig)
      
      if (missingConfig.length > 0) {
          const available = getAvailableServers(pteroConfig)
          let txt = `⚠️ *sᴇʀᴠᴇʀ ${serverLabel} ʙᴇʟᴜᴍ ᴋᴏɴꜰɪɢ*\n\n`
          if (available.length > 0) {
              txt += `> Server tersedia: *${available.join(', ')}*\n`
              txt += `> Misaal: \`${m.prefix}listuser${available[0]}\``
          } else {
              txt += `> Isi config pterodactyl di \`config.js\``
          }
          return m.reply(txt)
      }
      
      try {
          const res = await axios.get(`${serverConfig.domain}/api/application/users?per_page=100`, {
              headers: {
                  'Authorization': `Bearer ${serverConfig.apikey}`,
                  'Content-Type': 'application/json',
                  'Accept': 'Application/vnd.pterodactyl.v1+json'
              }
          })
          
          const users = res.data.data || []
          
          if (users.length === 0) {
              return m.reply(`📋 *ᴅᴀꜰᴛᴀʀ ᴜsᴇʀ [${serverLabel}]*\n\n> Nahi maujood hai user terdaftar.`)
          }
          
          let txt = `📋 *ᴅᴀꜰᴛᴀʀ ᴜsᴇʀ [${serverLabel}]*\n\n`
          txt += `> Total: *${users.length}* user\n\n`
          
          users.slice(0, 20).forEach((u, i) => {
              const attr = u.attributes
              const isAdmin = attr.root_admin ? ' 👑' : ''
              txt += `${i + 1}. *${attr.username}*${isAdmin}\n`
              txt += `   ├ ID: \`${attr.id}\`\n`
              txt += `   └ Email: \`${attr.email}\`\n`
          })
          
          if (users.length > 20) {
              txt += `\n> ... aur ${users.length - 20} user lainnya`
          }
          
          const available = getAvailableServers(pteroConfig)
          if (available.length > 1) {
              txt += `\n\n> Server lain: *${available.filter(s => s !== serverVersion).join(', ')}*`
          }
          
          return m.reply(txt)
          
      } catch (err) {
          return m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
