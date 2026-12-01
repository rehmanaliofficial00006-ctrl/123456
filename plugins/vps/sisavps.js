// cr: Abdul MD
// vps/sisavps — satu file: metadata + kode feature (gabungan se engine8/plugins/vps/sisavps.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "sisavps",
  "command": [
    "sisavps",
    "sisadroplet",
    "vpsquota"
  ],
  "category": "vps",
  "desc": "Cek sisa kuota VPS",
  "usage": ".sisavps",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/vps").split('\\').join('/')
module.exports = __hm.plugin("vps/sisavps", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sisavps.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e8.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  const pluginConfig = {
      name: ['sisavps', 'sisadroplet', 'vpsquota'],
      alias: [],
      category: 'vps',
      description: 'Check karein sisa kuota VPS',
      usage: '.sisavps',
      example: '.sisavps',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  function hasAccess(sender, isOwner) {
      if (isOwner) return true
      const cleanSender = sender?.split('@')[0]
      if (!cleanSender) return false
      const doConfig = config.digitalocean || {}
      return (doConfig.sellers || []).includes(cleanSender) || 
             (doConfig.ownerPanels || []).includes(cleanSender)
  }
  
  async function handler(m, { sock }) {
      const token = config.digitalocean?.token
      
      if (!token) {
          return m.reply(`⚠️ *ᴅɪɢɪᴛᴀʟᴏᴄᴇᴀɴ ʙᴇʟᴜᴍ ᴅɪsᴇᴛᴜᴘ*`)
      }
      
      if (!hasAccess(m.sender, m.isOwner)) {
          return m.reply(`❌ *ᴀᴋsᴇs ᴅɪᴛᴏʟᴀᴋ*`)
      }
      
      try {
          const [accountRes, dropletsRes] = await Promise.all([
              axios.get('https://api.digitalocean.com/v2/account', {
                  headers: { 'Authorization': `Bearer ${token}` }
              }),
              axios.get('https://api.digitalocean.com/v2/droplets', {
                  headers: { 'Authorization': `Bearer ${token}` }
              })
          ])
          
          const account = accountRes.data.account
          const droplets = dropletsRes.data.droplets || []
          const dropletLimit = account.droplet_limit
          const dropletsUsed = droplets.length
          const dropletsRemaining = dropletLimit - dropletsUsed
          
          let txt = `📊 *ᴋᴜᴏᴛᴀ ᴅɪɢɪᴛᴀʟᴏᴄᴇᴀɴ*\n\n`
          txt += `╭─────────────\n`
          txt += `┃ 📦 Limit: *${dropletLimit}* droplet\n`
          txt += `┃ ✅ Terpakai: *${dropletsUsed}* droplet\n`
          txt += `┃ 📋 Sisa: *${dropletsRemaining}* droplet\n`
          txt += `╰─────────────\n\n`
          txt += `> 👤 Email: ${account.email}\n`
          txt += `> ✅ Status: ${account.status}`
          
          await m.reply(txt)
          
      } catch (err) {
          return m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
