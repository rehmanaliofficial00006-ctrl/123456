// cr: Abdul MD
// store_autoorder/hapusproduk — satu file: metadata + kode feature (gabungan se engine7/plugins/store_autoorder/hapusproduk.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "autohapusproduk",
  "command": [
    "autohapusproduk",
    "autodelproduk"
  ],
  "category": "store",
  "desc": "🛍️ Menghapus produk dari autoorder store",
  "usage": ".autohapusproduk <id_produk/nomor>",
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
module.exports = __hm.plugin("store_autoorder/hapusproduk", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/hapusproduk.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  
  const pluginConfig = {
      name: "autohapusproduk",
      alias: ["autodelproduk"],
      category: "store_autoorder",
      description: "🛍️ Delete kar raha produk se autoorder store",
      usage: ".autohapusproduk <id_produk/number>",
      example: ".autohapusproduk 1",
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 0,
      energi: 0,
      isEnabled: true,
  };
  
  async function handler(m, { sock }) {
      const db = getDatabase();
      const target = m.text?.trim();
      
      if (!target) {
          return m.reply(
              `⚠️ *Format Ghalat*\n\n` +
              `Ketik: \`${m.prefix}autohapusproduk <ID Produk ya Number>\`\n\n` +
              `*Penjelasan:*\n` +
              `Command ye akan delete kar raha sebuah produk berserta tamam sisa stok di dalamnya secara PERMANEN se list Store Autoorder.\n\n` +
              `*Contoh Penggunaan:*\n` +
              `> \`${m.prefix}autohapusproduk 1\` (Delete kar raha produk urutan ke-1)\n` +
              `> \`${m.prefix}autohapusproduk P-123456789\``
          );
      }
  
      await m.react("🕕");
      
      let products = db.setting('storeAutoProducts') || [];
      if (products.length === 0) {
          return m.reply(`📭 *Abhi nahi maujood hai produk ke liye delete kiya gaya.*`);
      }
  
      let index = -1;
      let deletedProduct = null;
  
      if (target.startsWith("P-")) {
          index = products.findIndex(p => p.id === target);
      } else {
          const num = parseInt(target);
          if (!isNaN(num) && num > 0 && num <= products.length) {
              index = num - 1;
          }
      }
  
      if (index === -1) {
          return m.reply(`❌ *Produk nahi mila.*\nPastikan number urut ya ID produk valid.`);
      }
  
      deletedProduct = products[index];
      products.splice(index, 1);
      db.setting('storeAutoProducts', products);
  
      await m.reply(
          `✅ *PRODUK Kamyab Delete kiya gaya*\n\n` +
          `📦 Naam: *${deletedProduct.name}*\n` +
          `🆔 ID: \`${deletedProduct.id}\`\n` +
          `🗑️ Sab sisa stok (${deletedProduct.stockItems?.length || 0}) bhi ikut terhapus.`
      );
      await m.react("✅");
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
