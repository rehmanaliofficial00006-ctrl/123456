// cr: Abdul MD
// store/productinfo — satu file: metadata + kode feature (gabungan se engine7/plugins/store/productinfo.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "productinfo",
  "command": [
    "productinfo",
    "infoproduk",
    "detailproduk"
  ],
  "category": "store",
  "desc": "Lihat detail produk",
  "usage": ".productinfo <nomor>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/store").split('\\').join('/')
module.exports = __hm.plugin("store/productinfo", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/productinfo.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const pluginConfig = {
      name: 'productinfo',
      alias: ['infoproduk', 'detailproduk'],
      category: 'store',
      description: 'Dekhein detail produk',
      usage: '.productinfo <number>',
      example: '.productinfo 1',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const groupData = db.getGroup(m.chat) || {}
      
      if (groupData.botMode !== 'store') {
          return m.reply(`❌ Feature ye sirf tersedia di mode *STORE*!`)
      }
      
      const products = groupData.storeConfig?.products || []
      
      if (products.length === 0) {
          return m.reply(`❌ Abhi nahi maujood hai produk!`)
      }
      
      const idx = parseInt(m.text?.trim()) - 1
      
      if (isNaN(idx) || idx < 0 || idx >= products.length) {
          return m.reply(`❌ Number produk ghalat hai!\n\n> Dekhein: \`${m.prefix}products\``)
      }
      
      const p = products[idx]
      const stock = p.stock === -1 ? '∞' : p.stock
      
      let txt = `📦 *ᴅᴇᴛᴀɪʟ ᴘʀᴏᴅᴜᴋ*\n\n`
      txt += `> *Naam:* ${p.name}\n`
      txt += `> *Qeemat:* Rp ${p.price.toLocaleString('id-ID')}\n`
      txt += `> *Stok:* ${stock}\n`
      if (p.description) txt += `\n📝 *Tafseel:*\n${p.description}\n`
      txt += `\n━━━━━━━━━━━━━━━\n`
      txt += `> \`${m.prefix}order ${idx + 1}\` ke liye paigham`
      
      if (p.image) {
          await sock.sendMessage(m.chat, {
              image: { url: p.image },
              caption: txt
          }, { quoted: m })
      } else if (p.video) {
          await sock.sendMessage(m.chat, {
              video: { url: p.video },
              caption: txt
          }, { quoted: m })
      } else {
          await m.reply(txt)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
