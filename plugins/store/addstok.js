// cr: Abdul MD
// store/addstok — satu file: metadata + kode feature (gabungan se engine7/plugins/store/addstok.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "addstok",
  "command": [
    "addstok",
    "addstock",
    "importstok",
    "importstock"
  ],
  "category": "store",
  "desc": "📦 Tambah stok item ke produk (hanya di private chat)",
  "usage": ".addstok <nomor_produk>|<detail> atau .addstok <nomor> <jumlah> (fisik)",
  "owner": true,
  "group": false,
  "private": true,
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
module.exports = __hm.plugin("store/addstok", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/addstok.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  
  const pluginConfig = {
    name: "addstok",
    alias: ["addstock", "importstok", "importstock"],
    category: "store",
    description: "📦 Add karein stok item ke produk (sirf di private chat)",
    usage:
      ".addstok <nomor_produk>|<detail> ya .addstok <number> <jumlah> (fisik)",
    example: ".addstok 1|Email: user@mail.com;;Password: pass123",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: true,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    if (m.isGroup) {
      return m.reply(
        `🚫 *Akses Ditolak*\n\n` +
          `Ke liye menjaga privasi data stok 🛡️, penambahan stok sirf sakta hai dilakukan di *private chat*.\n\n` +
          `Meherbani kar ke chat bot secara langsung 📱`,
      );
    }
  
    const db = getDatabase();
    const products = db.setting("storeProducts") || [];
  
    if (products.length === 0) {
      return m.reply(
        `📭 *Abhi nahi maujood hai produk.*\n\nTambahkan produk terlebih dahulu: \`${m.prefix}addproduk\` ➕`,
      );
    }
  
    const text = m.text?.trim() || "";
    const pipeIdx = text.indexOf("|");
  
    if (pipeIdx === -1) {
      const productNo = parseInt(text.split(/\s+/)[0]) - 1;
  
      if (!isNaN(productNo) && productNo >= 0 && productNo < products.length) {
        const product = products[productNo];
  
        if (product.type === "fisik") {
          const addCount = parseInt(text.split(/\s+/)[1]);
          if (!isNaN(addCount) && addCount > 0) {
            product.stock = (product.stock === -1 ? 0 : product.stock) + addCount;
            db.setting("storeProducts", products);
            await m.react("✅");
            return m.reply(
              `📦 *STOK FISIK Shamil kiya gaya*\n\n` +
                `🏷️ Produk: *${product.name}*\n` +
                `➕ Shamil kiya gaya: *${addCount} pcs*\n` +
                `📊 Total stok: *${product.stock} pcs*\n\n` +
                `_Tambah dobara: \`${m.prefix}addstok ${productNo + 1} <jumlah>\`_`,
            );
          }
  
          return m.reply(
            `📦 *Add karein STOK FISIK*\n\n` +
              `Produk *${product.name}* bertipe **Fisik** 📦\n\n` +
              `Format: \`${m.prefix}addstok ${productNo + 1} <jumlah>\`\n\n` +
              `📝 *Misaal:*\n` +
              `\`${m.prefix}addstok ${productNo + 1} 8\` — Add karein 8 pcs\n\n` +
              `Stok waqt ye: *${product.stock === -1 ? "♾️ Unlimited" : product.stock + " pcs"}*`,
          );
        }
  
        if (m.quoted) {
          const quotedType = m.quoted.type || m.quoted.mtype;
          const isDocument =
            quotedType === "documentMessage" ||
            quotedType === "documentWithCaptionMessage";
          const fileName =
            m.quoted.fileName ||
            m.quoted.message?.documentMessage?.fileName ||
            "";
  
          if (isDocument && fileName.toLowerCase().endsWith(".txt")) {
            await m.reply(`⏳ _Memproses file..._`);
            let fileBuffer;
            try {
              fileBuffer = await m.quoted.download();
            } catch {
              return m.reply(
                `❌ *Nakaam membaca file.*\n\nPastikan file nahi khali aur sakta hai diunduh 📄`,
              );
            }
            if (!fileBuffer || fileBuffer.length === 0)
              return m.reply(`❌ *File khali.* 📄`);
  
            const fileContent = fileBuffer.toString("utf-8").trim();
            const lines = [];
            if (fileContent.includes(";;")) {
              const rawLines = fileContent
                .split(/[\n\r]+/)
                .map((l) => l.trim())
                .filter((l) => l.length > 0);
              for (const raw of rawLines) {
                const subItems = raw
                  .split(/\s{2,}/)
                  .map((s) => s.trim())
                  .filter((s) => s.length >= 3);
                if (subItems.length > 1) lines.push(...subItems);
                else lines.push(raw);
              }
            } else {
              const tokens = fileContent
                .split(/[\s\n\r]+/)
                .map((t) => t.trim())
                .filter((t) => t.length >= 3);
              lines.push(...tokens);
            }
            if (lines.length === 0)
              return m.reply(`❌ *File nahi berisi data valid.* 📄`);
            if (lines.length > 1000)
              return m.reply(
                `❌ *Terlalu banyak item.* Maksimal 1.000 per import 📄`,
              );
  
            if (!product.stockItems) product.stockItems = [];
            const existingDetails = new Set(
              product.stockItems.map((item) => item.detail),
            );
            let added = 0,
              skipped = 0;
  
            for (let i = 0; i < lines.length; i++) {
              const detail = lines[i].replace(/;;/g, "\n");
              if (detail.length < 3) continue;
              if (existingDetails.has(detail)) {
                skipped++;
                continue;
              }
              product.stockItems.push({
                id: Date.now() + i,
                detail,
                addedAt: new Date().toISOString(),
              });
              existingDetails.add(detail);
              added++;
            }
  
            product.stock = product.stockItems.length;
            db.setting("storeProducts", products);
            await m.react("✅");
            return m.reply(
              `✅ *IMPORT STOK Khatam*\n\n` +
                `🏷️ Produk: *${product.name}*\n` +
                `➕ Shamil kiya gaya: *${added}* akun 🔑\n` +
                (skipped > 0 ? `⏭️ Duplikat dilewati: *${skipped}*\n` : "") +
                `\n📊 Total stok: *${product.stockItems.length}* akun\n\n` +
                `_Lihat list stok: \`${m.prefix}liststok ${productNo + 1}\`_`,
            );
          }
        }
      }
  
      return m.reply(
        `📦 *Add karein STOK*\n\n` +
          `🔑 *Produk Digital* — Add karein data akun/key:\n` +
          `\`${m.prefix}addstok <nomor_produk>|<detail>\`\n\n` +
          `📄 *Import se file .txt:*\n` +
          `\`${m.prefix}addstok <nomor_produk>\` (reply file .txt)\n\n` +
          `📦 *Produk Fisik* — Add karein jumlah stok:\n` +
          `\`${m.prefix}addstok <nomor_produk> <jumlah>\`\n\n` +
          `📝 *Contoh digital:*\n` +
          `\`${m.prefix}addstok 1|Email: user@mail.com;;Password: pass123\`\n\n` +
          `📝 *Contoh fisik:*\n` +
          `\`${m.prefix}addstok 2 8\` — Add karein 8 pcs ke liye produk #2\n\n` +
          `• Istemal karein \`;;\` ke liye baris naya mein detail 🔑\n` +
          `• Har baris di file .txt = 1 stok item 📄\n` +
          `• Maksimal 1.000 item per import 📊\n\n` +
          `_Data stok digital bersifat khufiya 🔒 aur sirf bheja gaya ke pembeli baad pembayaran dikonfirmasi_`,
      );
    }
  
    const productNo = parseInt(text.substring(0, pipeIdx).trim()) - 1;
    const detail = text
      .substring(pipeIdx + 1)
      .trim()
      .replace(/;;/g, "\n");
  
    if (isNaN(productNo) || productNo < 0 || productNo >= products.length) {
      return m.reply(
        `❌ *Number produk ghalat hai.*\n\nLihat list produk: \`${m.prefix}liststok\` 📋`,
      );
    }
  
    const product = products[productNo];
  
    if (product.type === "fisik") {
      const addCount = parseInt(detail);
      if (isNaN(addCount) || addCount <= 0) {
        return m.reply(
          `📦 *Produk ye bertipe Fisik*\n\n` +
            `Istemal karein format: \`${m.prefix}addstok ${productNo + 1} <jumlah>\`\n\n` +
            `📝 Misaal: \`${m.prefix}addstok ${productNo + 1} 8\` — Add karein 8 pcs`,
        );
      }
      product.stock = (product.stock === -1 ? 0 : product.stock) + addCount;
      db.setting("storeProducts", products);
      await m.react("✅");
      return m.reply(
        `📦 *STOK FISIK Shamil kiya gaya*\n\n` +
          `🏷️ Produk: *${product.name}*\n` +
          `➕ Shamil kiya gaya: *${addCount} pcs*\n` +
          `📊 Total stok: *${product.stock} pcs*`,
      );
    }
  
    if (!detail || detail.length < 3) {
      return m.reply(
        `❌ *Detail stok terlalu pendek.*\n\nMinimal 3 karakter diperlukan agar data stok sakta hai istemal hota hai 🔑`,
      );
    }
  
    if (!product.stockItems) product.stockItems = [];
  
    const isDuplicate = product.stockItems.some((item) => item.detail === detail);
    if (isDuplicate) {
      return m.reply(
        `⚠️ *Data stok ho chuka maujood hai.*\n\nItem ke sath detail jo sama ho chuka terdaftar di produk *${product.name}* 🔑`,
      );
    }
  
    product.stockItems.push({
      id: Date.now(),
      detail,
      addedAt: new Date().toISOString(),
    });
    product.stock = product.stockItems.length;
    db.setting("storeProducts", products);
  
    await m.react("✅");
    return m.reply(
      `✅ *STOK Shamil kiya gaya*\n\n` +
        `🏷️ Produk: *${product.name}*\n` +
        `🔑 Total stok waqt ye: *${product.stockItems.length}* akun\n\n` +
        `_Tambah dobara: \`${m.prefix}addstok ${productNo + 1}|<detail>\`_`,
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
