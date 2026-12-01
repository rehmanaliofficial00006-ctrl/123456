// cr: Abdul MD
// store/cancelproses — satu file: metadata + kode feature (gabungan se engine7/plugins/store/cancelproses.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "cancelproses",
  "command": [
    "cancelproses",
    "batalproses",
    "canceltrx"
  ],
  "category": "store",
  "desc": "Batalkan proses transaksi",
  "usage": ".cancelproses @buyer",
  "owner": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/store").split('\\').join('/')
module.exports = __hm.plugin("store/cancelproses", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cancelproses.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const pluginConfig = {
      name: 'cancelproses',
      alias: ['batalproses', 'canceltrx'],
      category: 'store',
      description: 'Batalkan proses transaksi',
      usage: '.cancelproses @buyer',
      example: '.cancelproses @628xxx',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m) {
      const db = getDatabase()
      let sessions = db.setting('transactionSessions') || {}
      
      const mentioned = m.mentionedJid?.[0]
      const quoted = m.quoted?.sender
      const target = mentioned || quoted
      
      if (!target) {
          if (Object.keys(sessions).length === 0) {
              return m.reply(`❌ Nahi maujood hai transaksi on`)
          }
          
          let list = `📋 *ᴛʀᴀɴsᴀᴋsɪ ᴀᴋᴛɪꜰ*\n\n`
          for (const [jid, session] of Object.entries(sessions)) {
              list += `> @${jid.split('@')[0]} - ${session.produk} (${session.nominal})\n`
          }
          list += `\n> Batalkan ke sath \`${m.prefix}cancelproses @buyer\``
          
          return m.reply(list, { mentions: Object.keys(sessions) })
      }
      
      if (!sessions[target]) {
          return m.reply(`❌ Nahi maujood hai transaksi on ke liye user ye`)
      }
      
      const session = sessions[target]
      delete sessions[target]
      db.setting('transactionSessions', sessions)
      await db.save()
      
      m.reply(
          `✅ *ᴛʀᴀɴsᴀᴋsɪ ᴅɪʙᴀᴛᴀʟᴋᴀɴ*\n\n` +
          `> Produk: ${session.produk}\n` +
          `> Buyer: @${target.split('@')[0]}`,
          { mentions: [target] }
      )
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
