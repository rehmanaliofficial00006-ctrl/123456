// cr: Abdul MD
// store_autoorder/khareedein — satu file: metadata + kode feature (gabungan se engine7/plugins/store_autoorder/khareedein.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "autobeli",
  "command": [
    "autobeli",
    "autoorder",
    "autobuy"
  ],
  "category": "store",
  "desc": "🛒 Membeli produk autoorder secara otomatis pakai saldo",
  "usage": ".autobeli <nomor/id_produk>",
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
module.exports = __hm.plugin("store_autoorder/beli", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/beli.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  
  const pluginConfig = {
      name: "autobeli",
      alias: ["autoorder", "autobuy"],
      category: "store_autoorder",
      description: "🛒 Membeli produk autoorder secara automatic istemal karein balance",
      usage: ".autobeli <number/id_produk>",
      example: ".autobeli 1",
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
      
      if (m.isGroup && m.groupMetadata) {
          const groupData = db.getGroup(m.chat) || {};
          if (groupData.botMode !== "autoorder" || !groupData.storeConfig?.autoorder) {
              return m.reply(`❌ *Autoorder Nahi On*\n\nFitur pembelian automatic sirf tersedia di group ke sath mode autoorder on.`);
          }
      }
      
      const target = m.text?.trim();
      if (!target) {
          return m.reply(
              `🛒 *Chunein Produk*\n\n` +
              `Ketik \`${m.prefix}autobeli <nomor_produk>\` ke liye memesan.\n\n` +
              `*Penjelasan:*\n` +
              `Command ye istemal hota hai ke liye membeli produk autoorder khud-ba-khud menggunakan Balance.\n` +
              `Balance aap akan terpotong, aur bot akan langsung mengirimkan produk pesanan (beserta data stoknya) melalui *Paigham Pribadi (PM)* agar aman.\n\n` +
              `*Langkah Pembelian:*\n` +
              `1. Ketik \`${m.prefix}autolistproduk\` ke liye melihat list produk jo tersedia.\n` +
              `2. Agar balance kurang, meherbani kar ke \`${m.prefix}topupsaldo\`.\n` +
              `3. Khareedein ke sath format \`${m.prefix}autobeli <number>\`. Misaal: \`${m.prefix}autobeli 1\``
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
          return m.reply(`❌ *Produk nahi mila.*\nPastikan number urut valid (Check karein \`${m.prefix}autolistproduk\`).`);
      }
  
      const product = products[index];
      const stok = product.stockItems || [];
  
      if (stok.length === 0) {
          return m.reply(`❌ *Stok Khatam*\n\nMohon maaf, stok ke liye produk *${product.name}* waqt ye khali.`);
      }
  
      const user = db.getUser(m.sender) || db.setUser(m.sender);
      const saldo = user.saldo || 0;
  
      if (saldo < product.price) {
          return m.reply(
              `💸 *Balance Nahi Cukup*\n\n` +
              `Qeemat: *${formatPrice(product.price)}*\n` +
              `Balance Aap: *${formatPrice(saldo)}*\n` +
              `Kurang: *${formatPrice(product.price - saldo)}*\n\n` +
              `> Ketik \`${m.prefix}topupsaldo\` ke liye isi balance.`
          );
      }
      const newSaldo = db.updateSaldo(m.sender, -product.price);
      const itemToGive = stok.shift();
      const itemFormatted = itemToGive.replace(/;;/g, '\n');
      product.stockItems = stok;
      db.setting('storeAutoProducts', products);
      try {
          let msgToUser = `🎉 *PEMBELIAN Kamyab*\n\n`;
          msgToUser += `📦 Produk: *${product.name}*\n`;
          msgToUser += `💰 Qeemat: *${formatPrice(product.price)}*\n`;
          msgToUser += `📄 Tafseel: _${product.desc}_\n\n`;
          msgToUser += `⬇️ *Neeche diye gaye Hai PESANAN Aap* ⬇️\n\n`;
          msgToUser += `\`\`\`${itemFormatted}\`\`\`\n\n`;
          msgToUser += `_Shukriya telah berbelanja!_ 💖\n`;
          msgToUser += `Sisa balance Aap: *${formatPrice(newSaldo)}*`;
  
          await sock.sendMessage(m.sender, { text: msgToUser });
          if (m.isGroup) {
              await m.reply(`✅ *Pembelian Kamyab!*\n\nDetail pesanan aur data akun telah dikirimkan melalui *Chat Pribadi* (Japri) ya kak! 💌\nCek PM bot abhi.`);
          } else {
              await m.react("✅");
          }
          
      } catch (e) {
          await m.reply(`⚠️ *PENGIRIMAN Nakaam*\n\nPembayaran kamyab tetapi bot nakaam mengirimkan paigham ke number Aap.\nSilakan chat bot terlebih dahulu (bhejein paigham 'P' ke bot), lalu hubungi Admin ke liye claim pesanan.`);
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
