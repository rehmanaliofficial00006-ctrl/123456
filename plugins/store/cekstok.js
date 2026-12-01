// cr: Abdul MD
// store_autoorder/cekstok — satu file: metadata + kode feature (gabungan se engine7/plugins/store_autoorder/cekstok.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "autocekstok",
  "command": [
    "autocekstok",
    "autoliststok",
    "autostok"
  ],
  "category": "store",
  "desc": "📦 Melihat daftar stok digital suatu produk",
  "usage": ".autocekstok <id_produk/nomor>",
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
module.exports = __hm.plugin("store_autoorder/cekstok", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cekstok.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  
  const pluginConfig = {
      name: "autocekstok",
      alias: ["autoliststok", "autostok"],
      category: "store_autoorder",
      description: "📦 Melihat list stok digital suatu produk",
      usage: ".autocekstok <id_produk/number>",
      example: ".autocekstok 1",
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
              `Istemal karein: \`${m.prefix}autocekstok <ID Produk/Number>\`\n\n` +
              `*Penjelasan:*\n` +
              `Command ye istemal hota hai ke liye melihat tamam list stok jo tersisa/abhi nahi terjual par suatu produk tertentu.\n\n` +
              `*Contoh Penggunaan:*\n` +
              `> \`${m.prefix}autocekstok 1\` (Mengecek sisa stok di produk urutan 1)\n` +
              `> \`${m.prefix}autocekstok P-123456789\``
          );
      }
  
      await m.react("🕕");
      
      let products = db.setting('storeAutoProducts') || [];
      let index = -1;
  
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
  
      const product = products[index];
      const stok = product.stockItems || [];
  
      if (stok.length === 0) {
          return m.reply(`📭 Stok ke liye produk *${product.name}* waqt ye khali.`);
      }
  
      let txt = `📦 *List STOK: ${product.name}*\n\n`;
      for (let i = 0; i < stok.length; i++) {
          txt += `*${i + 1}.* \`${stok[i]}\`\n`;
      }
      
      txt += `\n📊 Total Stok: *${stok.length}*\n`;
      txt += `> Delete karein stok istemal karein \`${m.prefix}autohapusstok ${product.id} | <nomor_stok>\``;
  
      await m.reply(txt);
      await m.react("✅");
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
