// cr: Abdul MD
// store/liststok — satu file: metadata + kode feature (gabungan se engine7/plugins/store/liststok.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "liststok",
  "command": [
    "liststok",
    "liststock",
    "stok",
    "stock"
  ],
  "category": "store",
  "desc": "📋 Lihat daftar stok item produk",
  "usage": ".liststok <nomor_produk>",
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
module.exports = __hm.plugin("store/liststok", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/liststok.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  
  const pluginConfig = {
      name: 'liststok',
      alias: ['liststock', 'stok', 'stock'],
      category: 'store',
      description: '📋 Dekhein list stok item produk',
      usage: '.liststok <nomor_produk>',
      example: '.liststok 1',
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
  
      const idx = parseInt(m.text?.trim()) - 1
  
      if (isNaN(idx) || idx < 0 || idx >= products.length) {
          let txt = `📋 *List STOK PRODUK*\n\nPilih produk ke liye melihat stok:\n\n`
          for (let i = 0; i < products.length; i++) {
              const p = products[i]
              const typeIcon = p.type === 'fisik' ? '📦' : '🔑'
              const stockDisplay = p.type === 'fisik'
                  ? (p.stock === -1 ? '♾️' : `${p.stock} pcs`)
                  : `${p.stockItems?.length || 0} akun`
              const icon = (p.type === 'fisik' ? (p.stock > 0 || p.stock === -1) : (p.stockItems?.length > 0 || p.stock === -1)) ? '✅' : '⚠️'
              txt += `${typeIcon} *${i + 1}.* ${p.name} — ${stockDisplay} ${icon}\n`
          }
          txt += `\nKetik \`${m.prefix}liststok <number>\` ke liye melihat detail stok 📊`
          return m.reply(txt)
      }
  
      const product = products[idx]
      const typeIcon = product.type === 'fisik' ? '📦' : '🔑'
  
      if (product.type === 'fisik') {
          return m.reply(
              `📦 *STOK: ${product.name}*\n\n` +
              `📊 Tipe: *Fisik*\n` +
              `📦 Total: *${product.stock === -1 ? '♾️ Unlimited' : product.stock + ' pcs'}*\n\n` +
              `*Kelola stok:*\n` +
              `• Add karein: \`${m.prefix}addstok ${idx + 1} <jumlah>\`\n` +
              `• Edit: \`${m.prefix}editproduk ${idx + 1} stok <jumlah>\`\n\n` +
              `_Stok fisik diatur berdasarkan jumlah, nahi hai per-item_ 📦`
          )
      }
  
      const stockItems = product.stockItems || []
  
      if (stockItems.length === 0) {
          return m.reply(
              `🔑 *Stok: ${product.name}*\n\n` +
              `📭 Abhi nahi maujood hai stok item jo shamil kiya gaya.\n\n` +
              `*Add karein stok:*\n` +
              `• Manual: \`${m.prefix}addstok ${idx + 1}|<detail>\`\n` +
              `• Import: \`${m.prefix}addstok ${idx + 1}\` (reply file .txt 📄)\n\n` +
              `_Stok item bersifat khufiya 🔒 aur sirf bheja gaya ke pembeli baad pembayaran dikonfirmasi_`
          )
      }
  
      let txt = `🔑 *STOK: ${product.name}*\n\n`
      txt += `📊 Total: *${stockItems.length}* akun\n\n`
  
      const showItems = stockItems.slice(0, 30)
      for (let i = 0; i < showItems.length; i++) {
          const preview = showItems[i].detail.replace(/\n/g, ' ').substring(0, 40)
          txt += `\`${i + 1}.\` ${preview}${showItems[i].detail.length > 40 ? '...' : ''}\n`
      }
  
      if (stockItems.length > 30) {
          txt += `\n_dan ${stockItems.length - 30} item lainnya..._ 📋`
      }
  
      txt += `\n\n🛠️ *Kelola stok:*\n`
      txt += `🗑️ Delete karein: \`${m.prefix}hapusstok ${idx + 1} <nomor_item>\`\n`
      txt += `✏️ Edit: \`${m.prefix}editstok ${idx + 1} <nomor_item>|<detail_baru>\`\n`
      txt += `➕ Add karein: \`${m.prefix}addstok ${idx + 1}|<detail>\``
  
      return m.reply(txt)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
