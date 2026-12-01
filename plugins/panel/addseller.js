// cr: Abdul MD
// panel/addseller — satu file: metadata + kode feature (gabungan se engine7/plugins/panel/addseller.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "addseller",
  "command": [
    "addseller",
    "addreseller",
    "delseller",
    "delreseller",
    "listseller",
    "listreseller"
  ],
  "category": "panel",
  "desc": "Kelola seller/reseller panel",
  "usage": ".addseller @user atau .delseller @user",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/panel").split('\\').join('/')
module.exports = __hm.plugin("panel/addseller", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/addseller.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { isLid, lidToJid } = require("../../lib/ext/src/lib/haimiya-lid.e4.js");
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const { cleanNumber } = require("../../lib/ext/src/lib/haimiya-roles-cpanel.js");
  const { getGroupMode } = require("../../lib/ext/plugins/e7/group/botmode.js");
  const pluginConfig = {
      name: 'addseller',
      alias: ['addreseller', 'delseller', 'delreseller', 'listseller', 'listreseller'],
      category: 'panel',
      description: 'Kelola seller/reseller panel',
      usage: '.addseller @user ya .delseller @user',
      example: '.addseller @user',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  function cleanJid(jid) {
      if (!jid) return null
      if (isLid(jid)) jid = lidToJid(jid)
      return jid.includes('@') ? jid : jid + '@s.whatsapp.net'
  }
  
  function getNumber(jid) {
      return cleanNumber(cleanJid(jid))
  }
  
  function getLegacyData() {
      const p = path.join(process.cwd(), 'database', 'cpanel', 'legacy_sellers.json')
      if (fs.existsSync(p)) {
          try { const data = JSON.parse(fs.readFileSync(p, 'utf8')); return { sellers: Array.isArray(data?.sellers) ? data.sellers.map(cleanNumber).filter(Boolean) : [], ownerPanels: Array.isArray(data?.ownerPanels) ? data.ownerPanels.map(cleanNumber).filter(Boolean) : [] } } catch { return { sellers: [], ownerPanels: [] } }
      }
      return { sellers: [], ownerPanels: [] }
  }
  
  function saveLegacyData(data) {
      try {
          const dir = path.join(process.cwd(), 'database', 'cpanel')
          if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
          const p = path.join(dir, 'legacy_sellers.json')
          fs.writeFileSync(p, JSON.stringify(data, null, 2), 'utf8')
          return true
      } catch (e) {
          console.error('[Panel] Nakaam to save legacy data:', e.message)
          return false
      }
  }
  
  function hasAccess(senderJid, isOwner, legacyData) {
      if (isOwner) return true
      const cleanSender = cleanJid(senderJid)?.split('@')[0]
      if (!cleanSender) return false
      const ownerPanels = (legacyData?.ownerPanels || []).map(cleanNumber).filter(Boolean)
      return ownerPanels.includes(cleanNumber(cleanSender))
  }
  
  function handler(m, { sock }) {
      const db = getDatabase()
      const cmd = m.command.toLowerCase()
      
      let legacyData = getLegacyData()
      if (config.pterodactyl) {
          config.pterodactyl.sellers = legacyData.sellers
          config.pterodactyl.ownerPanels = legacyData.ownerPanels
      }
      
      if (!hasAccess(m.sender, m.isOwner, legacyData)) {
          return m.reply(`❌ *ᴀᴋsᴇs ᴅɪᴛᴏʟᴀᴋ*\n\n> Feature ye sirf ke liye Owner ya Owner Panel.`)
      }
      
      if (!legacyData.sellers) {
          legacyData.sellers = []
      }
      
      const isAdd = ['addseller', 'addreseller'].includes(cmd)
      const isDel = ['delseller', 'delreseller'].includes(cmd)
      const isList = ['listseller', 'listreseller'].includes(cmd)
      
      if (isList) {
          if (legacyData.sellers.length === 0) {
              return m.reply(`📋 *ᴅᴀꜰᴛᴀʀ sᴇʟʟᴇʀ/ʀᴇsᴇʟʟᴇʀ*\n\n> Abhi nahi maujood hai seller terdaftar.`)
          }
          
          let txt = `📋 *ᴅᴀꜰᴛᴀʀ sᴇʟʟᴇʀ/ʀᴇsᴇʟʟᴇʀ*\n\n`
          txt += `> Total: *${legacyData.sellers.length}* seller\n\n`
          legacyData.sellers.forEach((s, i) => {
              txt += `${i + 1}. \`${s}\`\n`
          })
          txt += `\n> _Seller sakta hai create server (1gb-10gb v1/v2/v3)_`
          return m.reply(txt)
      }
      
      let targetUser = null
      if (m.quoted?.sender) {
          targetUser = getNumber(m.quoted.sender)
      } else if (m.mentionedJid?.length > 0) {
          targetUser = getNumber(m.mentionedJid[0])
      } else if (m.text?.trim()) {
          targetUser = cleanNumber(m.text.trim().replace(/[^0-9]/g, ''))
      } else {
          targetUser = getNumber(m.sender)
      }
      
      if (!targetUser) {
          return m.reply(
              `⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n` +
              `> \`${m.prefix}${cmd} @user\`\n` +
              `> \`${m.prefix}${cmd} 628xxx\`\n` +
              `> Paigham ko reply karein user`
          )
      }
      
      if (isAdd) {
          if (legacyData.sellers.includes(targetUser)) {
              return m.reply(`❌ \`${targetUser}\` ho chuka menjadi seller.`)
          }
          
          let roleChanged = ''
          const ownerIdx = (legacyData.ownerPanels || []).indexOf(targetUser)
          if (ownerIdx !== -1) {
              legacyData.ownerPanels.splice(ownerIdx, 1)
              roleChanged = `\n> ⚡ Auto-downgrade se Owner Panel ke Seller`
          }
          
          legacyData.sellers.push(targetUser)
          
          if (saveLegacyData(legacyData)) {
              m.react('✅')
              return m.reply(
                  `✅ *sᴇʟʟᴇʀ ᴅɪᴛᴀᴍʙᴀʜᴋᴀɴ*\n\n` +
                  `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
                  `┃ 📱 ɴᴏᴍᴏʀ: \`${targetUser}\`\n` +
                  `┃ 🏷️ sᴛᴀᴛᴜs: \`Seller/Reseller\`\n` +
                  `┃ 🔓 ᴀᴋsᴇs: \`Create Server (1gb-10gb v1-v3)\`\n` +
                  `┃ 📊 ᴛᴏᴛᴀʟ: \`${legacyData.sellers.length}\` seller\n` +
                  `╰┈┈⬡${roleChanged}`
              )
          } else {
              return m.reply(`❌ Nakaam menyimpan ke database`)
          }
      }
      
      if (isDel) {
          if (!legacyData.sellers.includes(targetUser)) {
              return m.reply(`❌ \`${targetUser}\` nahi hai seller.`)
          }
          
          legacyData.sellers = legacyData.sellers.filter(s => s !== targetUser)
          
          if (saveLegacyData(legacyData)) {
              m.react('✅')
              return m.reply(
                  `✅ *sᴇʟʟᴇʀ ᴅɪʜᴀᴘᴜs*\n\n` +
                  `> Number: \`${targetUser}\`\n` +
                  `> Total: *${legacyData.sellers.length}* seller`
              )
          } else {
              return m.reply(`❌ Nakaam menyimpan ke database`)
          }
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
