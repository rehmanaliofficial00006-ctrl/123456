// cr: Abdul MD
// store_autoorder/addstok — satu file: metadata + kode feature (gabungan se engine7/plugins/store_autoorder/addstok.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "autoaddstok",
  "command": [
    "autoaddstok",
    "autotambahstok"
  ],
  "category": "store",
  "desc": "📦 Menambah stok digital ke produk",
  "usage": ".autoaddstok <id_produk/nomor> | <data_stok>",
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
module.exports = __hm.plugin("store_autoorder/addstok", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/addstok.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  
  const pluginConfig = {
      name: "autoaddstok",
      alias: ["autotambahstok"],
      category: "store_autoorder",
      description: "📦 Add kar raha stok digital ke produk",
      usage: ".autoaddstok <id_produk/number> | <data_stok>",
      example: ".autoaddstok 1 | email:pass:profile",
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
      let target = '';
      let stokRaw = '';
  
      const isTxtDoc = m.quoted?.mtype === 'documentMessage' && (m.quoted.mimetype === 'text/plain' || m.quoted.fileName?.endsWith('.txt'));
  
      if (isTxtDoc) {
          const parts = m.text?.trim().split('|').map(s => s.trim()) || [];
          target = parts[0] || '';
          if (target) {
              try {
                  const buffer = await m.quoted.download();
                  stokRaw = buffer.toString('utf-8');
              } catch (e) {
                  return m.reply("❌ Nakaam download kar raha file .txt stok.");
              }
          }
      } else {
          const parts = m.text?.split('|') || [];
          if (parts.length >= 2) {
              target = parts[0].trim();
              stokRaw = parts.slice(1).join('|').trim();
          }
      }
  
      if (!target || !stokRaw) {
          return m.reply(
              `⚠️ *Format Ghalat*\n\n` +
              `Maujood hai 2 cara menambahkan stok autoorder:\n\n` +
              `1️⃣ *Lewat Text Paigham (Sakta hai banyak baris)*\n` +
              `Istemal karein: \`${m.prefix}autoaddstok <ID/Number> | <Data Stok>\`\n` +
              `_Tiap baris naya (Enter) akan dihitung sebagai 1 stok jo terpisah_\n\n` +
              `Contoh:\n` +
              `> \`${m.prefix}autoaddstok 1 | email1;;pass1\nemail2;;pass2\`\n\n` +
              `2️⃣ *Lewat Reply File .txt*\n` +
              `Bhejein file \`.txt\` berisi stok (1 baris = 1 stok), lalu reply file tersebut ke sath paigham:\n` +
              `> \`${m.prefix}autoaddstok <ID/Number>\``
          );
      }
  
      const stokArray = stokRaw.split(/\r?\n/).map(s => s.trim().replace(/;;/g, '\n')).filter(s => s !== '');
      
      if (stokArray.length === 0) {
          return m.reply(`❌ Koi data nahi mila stok jo mila (text khali).`);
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
      if (!product.stockItems) product.stockItems = [];
      
      product.stockItems.push(...stokArray);
      db.setting('storeAutoProducts', products);
  
      let ditambahkanTxt = stokArray.slice(0, 3).map((s, i) => `*Stok ${i+1}:*\n${s}`).join('\n\n');
      if (stokArray.length > 3) ditambahkanTxt += `\n... aur ${stokArray.length - 3} lainnya`;
  
      await m.reply(
          `✅ *STOK Kamyab Shamil kiya gaya*\n\n` +
          `📦 Produk: *${product.name}*\n` +
          `➕ Add kar raha: *${stokArray.length}* stok\n\n` +
          `📝 Data jo dakhil hon:\n${ditambahkanTxt}\n\n` +
          `📊 Total Stok Abhi: *${product.stockItems.length}*`
      );
      await m.react("✅");
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
