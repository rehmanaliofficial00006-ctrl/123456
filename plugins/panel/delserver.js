// cr: Abdul MD
// panel/delserver — satu file: metadata + kode feature (gabungan se engine8/plugins/panel/delserver.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "delserverv1",
  "command": [
    "delserverv1",
    "delserverv2",
    "delserverv3",
    "delserverv4",
    "delserverv5",
    "hapusserverv1",
    "hapusserverv2",
    "hapusserverv3",
    "hapusserverv4",
    "hapusserverv5"
  ],
  "category": "panel",
  "desc": "Hapus server dari panel (v1-v5)",
  "usage": ".delserverv1 serverid",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/panel").split('\\').join('/')
module.exports = __hm.plugin("panel/delserver", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/delserver.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e8.js"));
  const { hasFullAccess, getUserRole, VALID_SERVERS } = require("../../lib/ext/src/lib/haimiya-roles-cpanel.e8.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  const allCommands = VALID_SERVERS.map(v => `delserver${v}`)
  const allAliases = VALID_SERVERS.map(v => `hapusserver${v}`)
  
  const pluginConfig = {
      name: allCommands,
      alias: allAliases,
      category: 'panel',
      description: 'Delete karein server se panel (v1-v5)',
      usage: '.delserverv1 serverid',
      example: '.delserverv2 5',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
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
  
  function validateConfig(serverConfig) {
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
      
      const serverId = m.text?.trim()
      
      const serverConfig = getServerConfig(pteroConfig, serverKey)
      const missingConfig = validateConfig(serverConfig)
      
      if (missingConfig.length > 0) {
          const available = getAvailableServers(pteroConfig)
          let txt = `⚠️ *sᴇʀᴠᴇʀ ${serverLabel} ʙᴇʟᴜᴍ ᴋᴏɴꜰɪɢ*\n\n`
          if (available.length > 0) {
              txt += `> Server tersedia: *${available.join(', ')}*\n`
              txt += `> Misaal: \`${m.prefix}delserver${available[0]} serverid\``
          } else {
              txt += `> Isi config pterodactyl di \`config.js\``
          }
          return m.reply(txt)
      }
      
      if (!serverId || isNaN(serverId)) {
          const available = getAvailableServers(pteroConfig)
          return m.reply(
              `⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n` +
              `> \`${m.prefix}${m.command} serverid\`\n\n` +
              `> Server tersedia: *${available.join(', ') || 'none'}*\n` +
              `> Dekhein ID ke sath \`${m.prefix}listserver${serverVersion}\``
          )
      }
      
      try {
          const serverRes = await axios.get(`${serverConfig.domain}/api/application/servers/${serverId}`, {
              headers: {
                  'Authorization': `Bearer ${serverConfig.apikey}`,
                  'Content-Type': 'application/json',
                  'Accept': 'Application/vnd.pterodactyl.v1+json'
              }
          })
          
          const server = serverRes.data.attributes
          
          await axios.delete(`${serverConfig.domain}/api/application/servers/${serverId}`, {
              headers: {
                  'Authorization': `Bearer ${serverConfig.apikey}`,
                  'Content-Type': 'application/json',
                  'Accept': 'Application/vnd.pterodactyl.v1+json'
              }
          })
          
          return m.reply(
              `✅ *sᴇʀᴠᴇʀ ᴅɪʜᴀᴘᴜs*\n\n` +
              `> Panel: *${serverLabel}*\n` +
              `> Server ID: \`${serverId}\`\n` +
              `> Naam: \`${server.name}\``
          )
          
      } catch (err) {
          return m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
