// cr: Abdul MD
// store/editstok — satu file: metadata + kode feature (gabungan se engine7/plugins/store/editstok.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "editstok",
  "command": [
    "editstok",
    "editstock"
  ],
  "category": "store",
  "desc": "✏️ Edit stok item produk (hanya di private chat)",
  "usage": ".editstok <nomor_produk> <nomor_item>|<detail_baru>",
  "owner": true,
  "group": false,
  "private": true,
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
module.exports = __hm.plugin("store/editstok", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/editstok.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  
  const pluginConfig = {
      name: 'editstok',
      alias: ['editstock'],
      category: 'store',
      description: '✏️ Edit stok item produk (sirf di private chat)',
      usage: '.editstok <nomor_produk> <nomor_item>|<detail_baru>',
      example: '.editstok 1 3|Email: baru@mail.com;;Password: newpass',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: true,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      if (m.isGroup) {
          return m.reply(
              `🚫 *Akses Ditolak*\n\n` +
              `Ke liye menjaga privasi 🛡️, pengeditan stok sirf sakta hai dilakukan di *private chat*.\n\n` +
              `Meherbani kar ke chat bot secara langsung 📱`
          )
      }
  
      const db = getDatabase()
      const products = db.setting('storeProducts') || []
  
      if (products.length === 0) {
          return m.reply(`📭 *Abhi nahi maujood hai produk.*\n\nTambahkan produk terlebih dahulu: \`${m.prefix}addproduk\` ➕`)
      }
  
      const text = m.text?.trim() || ''
      const firstPipe = text.indexOf('|')
  
      if (firstPipe === -1) {
          return m.reply(
              `✏️ *EDIT STOK*\n\n` +
              `📋 Format: \`${m.prefix}editstok <nomor_produk> <nomor_item>|<detail_baru>\`\n\n` +
              `📝 *Misaal:*\n` +
              `\`${m.prefix}editstok 1 3|Email: naya@mail.com;;Password: newpass\`\n\n` +
              `• Istemal karein \`;;\` ke liye baris naya mein detail 🔑\n` +
              `📋 Dekhein number item: \`${m.prefix}liststok <nomor_produk>\`\n\n` +
              `⚠️ _Stok jo ho chuka terkirim ke pembeli nahi akan berubah_ 🔒`
          )
      }
  
      const before = text.substring(0, firstPipe).trim()
      const newDetail = text.substring(firstPipe + 1).trim().replace(/;;/g, '\n')
  
      const parts = before.split(/\s+/)
      const productNo = parseInt(parts[0]) - 1
      const itemNo = parseInt(parts[1]) - 1
  
      if (isNaN(productNo) || productNo < 0 || productNo >= products.length) {
          return m.reply(`❌ *Number produk ghalat hai.*\n\nRentang: 1-${products.length} 📋`)
      }
  
      const product = products[productNo]
  
      if (product.type === 'fisik') {
          return m.reply(
              `📦 *Produk Fisik*\n\n` +
              `Produk fisik nahi memiliki data per-item 🔑\n` +
              `Ke liye mengubah stok, istemal karein:\n` +
              `\`${m.prefix}editproduk ${productNo + 1} stok <jumlah>\``
          )
      }
  
      const stockItems = product.stockItems || []
  
      if (isNaN(itemNo) || itemNo < 0 || itemNo >= stockItems.length) {
          return m.reply(`❌ *Number item ghalat hai.*\n\nRentang: 1-${stockItems.length}\n\n📋 Dekhein list: \`${m.prefix}liststok ${productNo + 1}\``)
      }
  
      if (!newDetail || newDetail.length < 3) {
          return m.reply(`❌ *Detail terlalu pendek.*\n\nMinimal 3 karakter diperlukan 🔑`)
      }
  
      const oldDetail = stockItems[itemNo].detail
      stockItems[itemNo].detail = newDetail
      stockItems[itemNo].updatedAt = new Date().toISOString()
  
      db.setting('storeProducts', products)
      await m.react('✅')
  
      return m.reply(
          `✅ *STOK DIPERBARUI*\n\n` +
          `🏷️ Produk: *${product.name}*\n` +
          `🔑 Item #${itemNo + 1}\n\n` +
          `❌ Pehle:\n\`${oldDetail.replace(/\n/g, ' ').substring(0, 50)}\`\n\n` +
          `✅ Sesudah:\n\`${newDetail.replace(/\n/g, ' ').substring(0, 50)}\`\n\n` +
          `⚠️ _Perubahan sirf berlaku ke liye item jo abhi nahi bheja gaya ke pembeli_ 🔒`
      )
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
