// cr: Abdul MD
// tools/struk — satu file: metadata + kode feature (gabungan se engine7/plugins/tools/struk.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "struk",
  "command": [
    "struk",
    "printstruk",
    "buatstruk",
    "pdfstruk"
  ],
  "category": "tools",
  "desc": "Membuat struk belanja simpel (Nama Store, No Telp, Produk, Jumlah, Harga, Tanggal)",
  "usage": ".struk <Nama Store> | <No Telp> | <Produk> | <Jumlah> | <Harga>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/struk", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/struk.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'struk',
      alias: ['printstruk', 'buatstruk', 'pdfstruk'],
      category: 'tools',
      description: 'Bana raha struk belanja simpel (Naam Store, No Telp, Produk, Jumlah, Qeemat, Tareekh)',
      usage: '.struk <Naam Store> | <No Telp> | <Produk> | <Jumlah> | <Qeemat>',
      example: '.struk Toko Berkah | 08123456789 | Kopi Susu | 2 | 5000',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  };
  
  function rupiah(value) {
    return `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
  }
  
  function waktuSekarang() {
    const parts = new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).formatToParts(new Date());
  
    const get = (type) => parts.find((part) => part.type === type)?.value;
    return `${get("day")}-${get("month")}-${get("year")} ${get("hour")}:${get("minute")}`;
  }
  
  async function handler(m, { usedPrefix, prefix, command, text, sock, conn }) {
    const clientBot = sock || conn;
  
    // Validasi agar command diketik khali
    if (!text || text.trim().length === 0) {
      if (typeof m.react === 'function') await m.react('❌');
      let warning = `❌ *Format Command Ghalat!*\n\n`;
      warning += `Istemal karein format di bawah ye:\n\n`;
      warning += `📌 *Baghair Custom Toko:*\n`;
      warning += `> \`${prefix}${command} Naam Produk | Jumlah | Qeemat\`\n\n`;
      warning += `📌 *Ke sath Custom Toko:*\n`;
      warning += `> \`${prefix}${command} Naam Store | No Telp | Naam Produk | Jumlah | Qeemat\``;
      return await m.reply(warning);
    }
  
    if (typeof m.react === 'function') await m.react('⏳');
  
    try {
      let storeInfo = {
        nama: "KARIS JAYA SHOP",
        telp: "0812345678"
      };
  
      let items = [];
      const parts = text.split('|').map(p => p.trim());
  
      // Check karein apakah user menginput custom store (minimal 5 bagian: Store, Telp, Produk, Jumlah, Qeemat)
      if (parts.length >= 5) {
        storeInfo.nama = parts[0];
        storeInfo.telp = parts[1];
        items.push({
          nama: parts[2],
          qty: Number(parts[3]) || 1,
          harga: Number(parts[4]) || 0,
          subtotal: (Number(parts[3]) || 1) * (Number(parts[4]) || 0)
        });
      } else if (parts.length >= 3) {
        // Format simple (sirf Produk, Jumlah, Qeemat)
        items.push({
          nama: parts[0],
          qty: Number(parts[1]) || 1,
          harga: Number(parts[2]) || 0,
          subtotal: (Number(parts[1]) || 1) * (Number(parts[2]) || 0)
        });
      } else {
        throw new Error("Format kurang lengkap! Istemal karein: Naam Produk | Jumlah | Qeemat");
      }
  
      const tanggalStr = waktuSekarang();
      const totalQty = items.reduce((a, b) => a + b.qty, 0);
      const subTotal = items.reduce((a, b) => a + b.subtotal, 0);
  
      let struk = "```\n";
      struk += "================================\n";
      struk += `         ${storeInfo.nama.substring(0, 22).padEnd(22, ' ')}        \n`;
      struk += `      Telp: ${storeInfo.telp.substring(0, 16).padEnd(16, ' ')}          \n`;
      struk += "================================\n";
      struk += `Tanggal : ${tanggalStr}\n`;
      struk += "================================\n";
  
      items.forEach((item, i) => {
        struk += `${i + 1}. ${item.nama}\n`;
        struk += `   Jumlah : ${item.qty}\n`;
        struk += `   Harga  : ${rupiah(item.harga)}\n`;
        struk += `   Subtotal: ${rupiah(item.subtotal)}\n`;
      });
  
      struk += "================================\n";
      struk += `TOTAL     : ${rupiah(subTotal)}\n`;
      struk += "================================\n";
      struk += "     Terimakasih & Selamat      \n";
      struk += "          Berbelanja            \n";
      struk += "================================\n";
      struk += "```";
  
      await clientBot.sendMessage(
        m.chat,
        { text: struk },
        { quoted: m }
      );
  
      if (typeof m.react === 'function') await m.react('✅');
  
    } catch (error) {
      console.error('Struk Error:', error);
      if (typeof m.react === 'function') await m.react('❌');
      await m.reply('❌ *GAGAL*\n\n> ' + (error.message || String(error)));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
