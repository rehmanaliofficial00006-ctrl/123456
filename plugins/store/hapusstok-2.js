// cr: Abdul MD
// store_autoorder/hapusstok — satu file: metadata + kode feature (gabungan se engine7/plugins/store_autoorder/hapusstok.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "autohapusstok",
  "command": [
    "autohapusstok",
    "autodelstok"
  ],
  "category": "store",
  "desc": "📦 Menghapus stok digital tertentu dari produk",
  "usage": ".autohapusstok <id_produk/nomor> | <nomor_stok>",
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
module.exports = __hm.plugin("store_autoorder/hapusstok", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/hapusstok.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  
  const pluginConfig = {
      name: "autohapusstok",
      alias: ["autodelstok"],
      category: "store_autoorder",
      description: "📦 Delete kar raha stok digital tertentu se produk",
      usage: ".autohapusstok <id_produk/number> | <nomor_stok>",
      example: ".autohapusstok 1 | 1",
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
      const args = m.text?.trim().split("|").map(s => s.trim());
      
      if (!args || args.length < 2) {
          return m.reply(
              `⚠️ *Format Ghalat*\n\n` +
              `Istemal karein: \`${m.prefix}autohapusstok <ID Produk/Number> | <Number Stok>\`\n\n` +
              `*Penjelasan:*\n` +
              `Command ye istemal hota hai ke liye delete kar raha stok tertentu secara manual (misalnya agar stok ghalat/hangus).\n` +
              `- Istemal karein \`${m.prefix}autocekstok\` terlebih dahulu ke liye mengetahui Number/Urutan stok.\n\n` +
              `*Contoh Penggunaan:*\n` +
              `> \`${m.prefix}autohapusstok 1 | 2\` (Delete kar raha stok urutan ke-2 par produk number 1)`
          );
      }
  
      const target = args[0];
      const targetStok = parseInt(args[1]);
  
      if (isNaN(targetStok) || targetStok <= 0) {
          return m.reply(`❌ *Number stok ghalat hai!*`);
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
  
      if (targetStok > stok.length) {
          return m.reply(`❌ *Stok number ${targetStok} nahi mila.*\nTotal stok waqt ye sirf ${stok.length}.`);
      }
  
      const stokIndex = targetStok - 1;
      const deletedStok = stok[stokIndex];
      
      stok.splice(stokIndex, 1);
      product.stockItems = stok;
      db.setting('storeAutoProducts', products);
  
      await m.reply(
          `✅ *STOK Kamyab Delete kiya gaya*\n\n` +
          `📦 Produk: *${product.name}*\n` +
          `➖ Data Delete kiya gaya: \n\`${deletedStok}\`\n\n` +
          `📊 Sisa Stok Abhi: *${stok.length}*`
      );
      await m.react("✅");
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
