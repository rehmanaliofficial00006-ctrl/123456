// cr: Abdul MD
// store/hapusstok — satu file: metadata + kode feature (gabungan se engine7/plugins/store/hapusstok.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "hapusstok",
  "command": [
    "hapusstok",
    "delstok",
    "delstock",
    "deletestok"
  ],
  "category": "store",
  "desc": "🗑️ Hapus stok item dari produk",
  "usage": ".hapusstok <nomor_produk> <nomor_item>",
  "owner": true,
  "group": false,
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
module.exports = __hm.plugin("store/hapusstok", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/hapusstok.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  
  const pluginConfig = {
      name: 'hapusstok',
      alias: ['delstok', 'delstock', 'deletestok'],
      category: 'store',
      description: '🗑️ Delete karein stok item se produk',
      usage: '.hapusstok <nomor_produk> <nomor_item>',
      example: '.hapusstok 1 3',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const products = db.setting('storeProducts') || []
  
      if (products.length === 0) {
          return m.reply(`📭 *Abhi nahi maujood hai produk.*\n\nTambahkan produk terlebih dahulu: \`${m.prefix}addproduk\` ➕`)
      }
  
      const args = m.text?.trim().split(/\s+/) || []
      const productNo = parseInt(args[0]) - 1
      const itemNo = parseInt(args[1]) - 1
  
      if (args.length < 2 || isNaN(productNo) || isNaN(itemNo)) {
          return m.reply(
              `🗑️ *Delete karein STOK*\n\n` +
              `Format: \`${m.prefix}hapusstok <nomor_produk> <nomor_item>\`\n\n` +
              `📝 *Misaal:*\n` +
              `\`${m.prefix}hapusstok 1 3\` — Delete karein item ke-3 se produk ke-1\n\n` +
              `📋 Dekhein number item: \`${m.prefix}liststok <nomor_produk>\``
          )
      }
  
      if (productNo < 0 || productNo >= products.length) {
          return m.reply(`❌ *Number produk ghalat hai.*\n\nRentang: 1-${products.length} 📋`)
      }
  
      const product = products[productNo]
  
      if (product.type === 'fisik') {
          const reduceCount = parseInt(args[1])
          if (isNaN(reduceCount) || reduceCount <= 0) {
              return m.reply(
                  `📦 *Produk Fisik*\n\n` +
                  `Ke liye mengurangi stok fisik, istemal karein:\n` +
                  `\`${m.prefix}editproduk ${productNo + 1} stok <jumlah_baru>\`\n\n` +
                  `Stok waqt ye: *${product.stock === -1 ? '♾️ Unlimited' : product.stock + ' pcs'}*`
              )
          }
          if (product.stock !== -1) {
              product.stock = Math.max(0, product.stock - reduceCount)
              db.setting('storeProducts', products)
              await m.react('✅')
              return m.reply(
                  `📦 *STOK FISIK DIKURANGI*\n\n` +
                  `🏷️ Produk: *${product.name}*\n` +
                  `➖ Dikurangi: *${reduceCount} pcs*\n` +
                  `📊 Sisa stok: *${product.stock} pcs*`
              )
          }
          return m.reply(`♾️ *Stok unlimited nahi sakta hai dikurangi.*\n\nUbah tipe stok terlebih dahulu: \`${m.prefix}editproduk ${productNo + 1} stok <jumlah>\``)
      }
  
      const stockItems = product.stockItems || []
  
      if (itemNo < 0 || itemNo >= stockItems.length) {
          return m.reply(`❌ *Number item ghalat hai.*\n\nRentang: 1-${stockItems.length}\n\n📋 Dekhein list: \`${m.prefix}liststok ${productNo + 1}\``)
      }
  
      const deleted = stockItems.splice(itemNo, 1)[0]
      product.stock = stockItems.length
      db.setting('storeProducts', products)
  
      await m.react('✅')
      return m.reply(
          `🗑️ *STOK Delete kiya gaya*\n\n` +
          `🏷️ Produk: *${product.name}*\n` +
          `🔑 Item: \`${deleted.detail.replace(/\n/g, ' ').substring(0, 50)}\`\n` +
          `📊 Sisa stok: *${stockItems.length}* akun`
      )
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
