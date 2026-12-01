// cr: Abdul MD
// store_autoorder/tambahproduk — satu file: metadata + kode feature (gabungan se engine7/plugins/store_autoorder/tambahproduk.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "autotambahproduk",
  "command": [
    "autotambahproduk",
    "autoaddproduk"
  ],
  "category": "store",
  "desc": "🛍️ Menambah produk ke autoorder store",
  "usage": ".autotambahproduk <nama> | <harga> | <deskripsi>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/store_autoorder").split('\\').join('/')
module.exports = __hm.plugin("store_autoorder/tambahproduk", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tambahproduk.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  
  const pluginConfig = {
      name: "autotambahproduk",
      alias: ["autoaddproduk"],
      category: "store_autoorder",
      description: "🛍️ Add kar raha produk ke autoorder store",
      usage: ".autotambahproduk <naam> | <qeemat> | <tafseel>",
      example: ".autotambahproduk Netflix 1 Bulan | 35000 | Akun sharing anti screen limit",
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 0,
      energi: 0,
      isEnabled: true,
  };
  
  function formatPrice(n) {
      return "Rp " + n.toLocaleString("id-ID");
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase();
      const args = m.text?.trim().split("|").map(s => s.trim());
      
      if (!args || args.length < 3) {
          return m.reply(
              `⚠️ *Format Ghalat*\n\n` +
              `Istemal karein format: \`${m.prefix}autotambahproduk <naam> | <qeemat> | <tafseel>\`\n\n` +
              `*Penjelasan:*\n` +
              `- *<naam>*: Naam produk jo chahte hain shamil kiya gaya\n` +
              `- *<qeemat>*: Qeemat produk mein bentuk number (baghair titik)\n` +
              `- *<tafseel>*: Keterangan singkat tentang produk\n\n` +
              `*Contoh Penggunaan:*\n` +
              `> \`${m.prefix}autotambahproduk Netflix 1 Mahina | 35000 | Akun sharing anti screen limit\``
          );
      }
  
      const name = args[0];
      const price = parseInt(args[1].replace(/[^0-9]/g, ''));
      const desc = args[2];
  
      if (isNaN(price) || price <= 0) {
          return m.reply(`❌ Qeemat ghalat hai! Zaroori hai berupa number zyada se 0.`);
      }
  
      await m.react("🕕");
      
      const products = db.setting('storeAutoProducts') || [];
      const productId = `P-${Date.now()}`;
      
      products.push({
          id: productId,
          name,
          price,
          desc,
          type: "digital",
          stockItems: []
      });
      
      db.setting('storeAutoProducts', products);
  
      await m.reply(
          `✅ *PRODUK Kamyab Shamil kiya gaya*\n\n` +
          `🆔 ID Produk: \`${productId}\`\n` +
          `📦 Naam: *${name}*\n` +
          `💰 Qeemat: *${formatPrice(price)}*\n` +
          `📝 Tafseel: _${desc}_\n\n` +
          `> Selanjutnya, istemal karein \`${m.prefix}autoaddstok ${productId} | <data_stok>\` ke liye mengisi stok produk ye.`
      );
      await m.react("✅");
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
