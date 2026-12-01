// cr: Abdul MD
// store_autoorder/listproduk — satu file: metadata + kode feature (gabungan se engine7/plugins/store_autoorder/listproduk.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "autolistproduk",
  "command": [
    "autolistproduk",
    "autoproduk",
    "autostore"
  ],
  "category": "store",
  "desc": "🛍️ Menampilkan daftar produk autoorder",
  "usage": ".autolistproduk",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/store_autoorder").split('\\').join('/')
module.exports = __hm.plugin("store_autoorder/listproduk", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/listproduk.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  
  const pluginConfig = {
      name: "autolistproduk",
      alias: ["autoproduk", "autostore"],
      category: "store_autoorder",
      description: "🛍️ Menampilkan list produk autoorder",
      usage: ".autolistproduk",
      example: ".autolistproduk",
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true,
  };
  
  function formatPrice(n) {
      return "Rp " + n.toLocaleString("id-ID");
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase();
      
      const products = db.setting('storeAutoProducts') || [];
      if (products.length === 0) {
          return m.reply(`📭 *Abhi nahi maujood hai produk tersedia waqt ye.*`);
      }
  
      await m.react("🕕");
      
      let txt = `🛍️ *List PRODUK AUTOORDER*\n\n`;
      
      for (let i = 0; i < products.length; i++) {
          const p = products[i];
          const stockCount = p.stockItems?.length || 0;
          const status = stockCount > 0 ? `✅ Tersedia (${stockCount})` : `❌ Khatam`;
          
          txt += `*${i + 1}. ${p.name}*\n`;
          if (m.isOwner) txt += `> 🆔 ID: \`${p.id}\`\n`;
          txt += `> 💰 Qeemat: *${formatPrice(p.price)}*\n`;
          txt += `> 📦 Stok: *${status}*\n`;
          if (p.desc) txt += `> 📝 Detail: _${p.desc}_\n`;
          txt += `\n`;
      }
  
      txt += `🛒 *Cara Khareedein:*\n`;
      txt += `Ketik \`${m.prefix}autobeli <number/id>\`\n\n`;
      txt += `💰 *Balance Aap:*\n`;
      const user = db.getUser(m.sender);
      txt += `*${formatPrice(user?.saldo || 0)}* (Ketik \`${m.prefix}topupsaldo\` ke liye isi balance)`;
  
      await m.reply(txt);
      await m.react("✅");
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
