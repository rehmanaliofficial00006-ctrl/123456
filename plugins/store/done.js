// cr: Abdul MD
// store/done — satu file: metadata + kode feature (gabungan se engine4/plugins/store/done.js)
const __hm = require("../../lib/adapter/e4.js")
const __meta = {
  "name": "done",
  "command": [
    "done",
    "selesai",
    "kirim",
    "confirm"
  ],
  "category": "store",
  "desc": "✅ Konfirmasi transaksi toko atau beri limit harian unlimited permanen ke user",
  "usage": ".done <nomor_trx> atau reply pesan user lalu .done",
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
module.exports = __hm.plugin("store/done", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/done.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const config = __hmDef(require("../../lib/ext/config.e4.js"));
  const { enableUnlimitedDailyFeature } = require("../../lib/ext/src/lib/haimiya-daily-limit.js");
  const { resolveAnyLidToJid } = require("../../lib/ext/src/lib/haimiya-lid.e4.js");
  
  const pluginConfig = {
    name: "done",
    alias: ["selesai", "kirim", "confirm"],
    category: "store",
    description:
      "✅ Konfirmasi transaksi toko ya beri limit harian unlimited permanen ke user",
    usage: ".done <nomor_trx> ya reply paigham user lalu .done",
    example: ".done TRX-001",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  function formatPrice(n) {
    return "Rp " + n.toLocaleString("id-ID");
  }
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const trxId = m.text?.trim();
  
    // .done baghair number transaksi, waqt me-reply paigham user, memberi akses limit harian permanen.
    if (!trxId && m.quoted) {
      if (!m.isOwner) {
        return m.reply("❌ Feature pemberian limit unlimited sirf sakta hai istemal hota hai owner bot.");
      }
  
      const targetJid =
        m.quoted.sender ||
        m.quoted.key?.participant ||
        m.quoted.participant;
      if (!targetJid || targetJid === m.sender) {
        return m.reply("❌ Paigham ko reply karein user lain ke liye memberi limit unlimited permanen.");
      }
  
      const participants = m.groupMetadata?.participants || [];
      const resolvedTargetJid = resolveAnyLidToJid(targetJid, participants) || targetJid;
      enableUnlimitedDailyFeature(db, resolvedTargetJid, participants);
      // Tanda taqat -1 bhi istemal hota hai sistem taqat purana sebagai nilai unlimited.
      if (db.getUser(resolvedTargetJid) || db.setUser(resolvedTargetJid)) {
        db.setUser(resolvedTargetJid, { energi: -1 });
      }
      await db.save();
  
      const targetNumber = String(resolvedTargetJid).split("@")[0].replace(/[^0-9]/g, "");
      const targetMention = targetNumber ? `@${targetNumber}` : "pengguna tersebut";
      await m.reply(
        `✅ *LIMIT UNLIMITED On PERMANEN*\n\n` +
          `User ${targetMention} abhi sakta hai menggunakan feature bot baghair limit harian.\n` +
          `Status tersimpan di database aur nahi reset kal.\n\n` +
          `> Limit harian: *UNLIMITED*`,
        targetNumber ? { mentions: [resolvedTargetJid] } : {},
      );
      return;
    }
  
    if (!trxId) {
      return m.reply(
        `✅ *KONFIRMASI TRANSAKSI*\n\n` +
          `📋 Format: \`${m.prefix}done <nomor_trx>\`\n\n` +
          `📌 *Istemal ka tareeqa:*\n` +
          `1️⃣ Paigham ko reply karein se pembeli (jo ho chuka membayar 💰)\n` +
          `2️⃣ Ketik \`${m.prefix}done TRX-001\`\n\n` +
          `🤖 Bot akan automatic:\n` +
          `• Bhej raha data produk ke number pembeli 📤\n` +
          `• Menandai transaksi sebagai khatam ✅\n` +
          `• Bhej raha notifikasi ke pembeli 🔔\n\n` +
          `🧾 *Number transaksi* didapat jab pembeli melakukan \`${m.prefix}khareedein <nomor_produk>\`\n\n` +
          `⚠️ _Pastikan Aap ho chuka menerima bukti pembayaran pehle konfirmasi_ 📸\n\n` +
          `🔓 *Beri unlimited permanen:* reply paigham user lalu ketik \`${m.prefix}done\` baghair number transaksi.`,
      );
    }
  
    const transactions = db.setting("storeTransactions") || {};
    const trx = transactions[trxId];
  
    if (!trx) {
      const allTrx = Object.values(transactions);
      const pending = allTrx.filter((t) => t.status === "pending");
  
      if (pending.length > 0) {
        let txt = `❌ *Transaksi \`${trxId}\` nahi mila.*\n\n`;
        txt += `⏳ *Transaksi pending waqt ye:*\n\n`;
        for (const t of pending) {
          const typeIcon = t.productType === "fisik" ? "📦" : "🔑";
          const time = new Date(t.createdAt).toLocaleString("id-ID", {
            timeZone: "Asia/Jakarta",
          });
          txt += `• 🧾 \`${t.trxId}\` — ${typeIcon} ${t.productName} (${formatPrice(t.price)}) oleh ${t.buyerName}\n`;
          txt += `  🕐 _${time}_\n\n`;
        }
        txt += `📌 Paigham ko reply karein pembeli lalu ketik: \`${m.prefix}done <nomor_trx>\``;
        return m.reply(txt);
      }
  
      return m.reply(
        `❌ *Transaksi \`${trxId}\` nahi mila.*\n\n` +
          `📭 Nahi maujood hai transaksi pending waqt ye.\n\n` +
          `_Pembeli sakta hai bana raha pesanan ke sath \`${m.prefix}khareedein <nomor_produk>\`_ 🛒`,
      );
    }
  
    if (trx.status === "completed") {
      return m.reply(
        `⚠️ *Transaksi ho chuka khatam.*\n\n` +
          `🧾 TRX: \`${trxId}\`\n` +
          `${trx.productType === "fisik" ? "📦" : "🔑"} Produk: *${trx.productName}*\n` +
          `👤 Pembeli: ${trx.buyerName}\n` +
          `✅ Khatam par: ${new Date(trx.completedAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}\n\n` +
          `_Transaksi ye ho chuka dikonfirmasi sebelumnya_ 🔒`,
      );
    }
  
    let buyerJid = trx.buyerJid;
  
    if (m.quoted && m.isGroup) {
      const quotedSender = m.quoted.sender || m.quotedSender;
      if (quotedSender && quotedSender !== m.sender) {
        buyerJid = quotedSender;
      }
    }
  
    if (!buyerJid) {
      return m.reply(
        `❌ *Nahi sakta hai menemukan number pembeli.*\n\nTransaksi ye nahi memiliki data pembeli jo valid 📱`,
      );
    }
  
    const buyerNum = buyerJid.split("@")[0];
    const products = db.setting("storeProducts") || [];
    const productIdx = products.findIndex((p) => p.id === trx.productId);
    const product = productIdx !== -1 ? products[productIdx] : null;
  
    let stockItemDetail = null;
  
    if (product && trx.productType !== "fisik") {
      if (product.stockItems?.length > 0) {
        const item = product.stockItems.shift();
        stockItemDetail = item.detail;
        product.stock = product.stockItems.length;
        db.setting("storeProducts", products);
      } else if (product?.detail) {
        stockItemDetail = product.detail;
      }
    }
  
    if (product && trx.productType === "fisik") {
      if (product.stock !== -1 && product.stock > 0) {
        product.stock -= 1;
        db.setting("storeProducts", products);
      }
    }
  
    trx.status = "completed";
    trx.completedAt = new Date().toISOString();
    trx.buyerJid = buyerJid;
    trx.stockItemDetail = stockItemDetail;
    transactions[trxId] = trx;
    db.setting("storeTransactions", transactions);
  
    const now = new Date();
    const timeStr = now.toLocaleString("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  
    const saluranId = config.saluran?.id || "120363424132521336@newsletter";
    const saluranName = config.saluran?.name || config.bot?.name || "Abdul MD";
  
    const typeIcon = trx.productType === "fisik" ? "📦" : "🔑";
    const typeLabel = trx.productType === "fisik" ? "Fisik" : "Digital";
  
    let invoiceTxt = `🎉 *TRANSAKSI Kamyab*\n\n`;
    invoiceTxt += `🕐 Waqt: \`${timeStr}\`\n`;
    invoiceTxt += `✅ Status: *Kamyab*\n\n`;
    invoiceTxt += `📦 *Detail Pesanan:*\n`;
    invoiceTxt += `${typeIcon} Produk: *${trx.productName}*\n`;
    invoiceTxt += `🏷️ Tipe: *${typeLabel}*\n`;
    invoiceTxt += `💰 Qeemat: *${formatPrice(trx.price)}*\n\n`;
  
    if (stockItemDetail) {
      invoiceTxt += `🔑 *Data Produk:*\n\`\`\`\n${stockItemDetail}\n\`\`\`\n\n`;
      invoiceTxt += `⚠️ _Simpan data di atas ke sath baik. Mat bagikan ke siapapun_ 🔒\n\n`;
    } else if (trx.productType === "fisik") {
      invoiceTxt += `📦 _Produk fisik akan bheja gaya oleh admin. Meherbani kar ke konfirmasi alamat pengiriman._\n\n`;
    }
  
    invoiceTxt += `🙏 Shukriya telah berbelanja! _Next order ya_ ✨`;
  
    try {
      await sock.sendMessage(buyerJid, {
        text: invoiceTxt,
        contextInfo: {
          forwardingScore: 9999,
          isForwarded: true
        },
      });
    } catch (e) {
      console.error("[Done] Nakaam to send to buyer:", buyerJid, e.message);
      await m.reply(
        `❌ *Bhejne mein nakami hui ke pembeli.*\n\n📱 Number: \`${buyerNum}\`\n\n_Kemungkinan pembeli abhi nahi menyimpan number bot. Bhejein manual data neeche diye gaye:_\n\n${invoiceTxt}`,
      );
    }
  
    if (trx.purchaseIsGroup && trx.purchaseChat) {
      try {
        const buyerMention = `@${buyerNum}`;
        await sock.sendMessage(trx.purchaseChat, {
          text:
            `🎉 *Pesanan Khatam!*\n\n` +
            `${buyerMention} pembelian aap ke liye *${trx.productName}* ho chuka dikonfirmasi ✅\n` +
            `💰 Qeemat: *${formatPrice(trx.price)}*\n\n` +
            `📦 Data produk ho chuka bheja gaya ke private chat aap. Check karein paigham se bot ya! 📱\n\n` +
            `🙏 Shukriya telah berbelanja!`,
          mentions: [buyerJid],
        });
      } catch (e) {
        console.error(
          "[Done] Nakaam to notify group:",
          trx.purchaseChat,
          e.message,
        );
      }
    }
  
    await m.react("✅");
  
    let confirmTxt = `✅ *TRANSAKSI DIKONFIRMASI*\n\n`;
    confirmTxt += `🧾 TRX: \`${trxId}\`\n`;
    confirmTxt += `${typeIcon} Produk: *${trx.productName}*\n`;
    confirmTxt += `👤 Pembeli: *${trx.buyerName}*\n`;
    confirmTxt += `📱 Number: \`${buyerNum}\`\n`;
    confirmTxt += `💰 Qeemat: *${formatPrice(trx.price)}*\n`;
    if (product) {
      const stockDisplay =
        product.type === "fisik"
          ? `${product.stock === -1 ? "♾️ Unlimited" : product.stock + " pcs"}`
          : `${product.stockItems?.length || 0} akun`;
      confirmTxt += `📊 Sisa stok: *${stockDisplay}*\n`;
    }
    confirmTxt += `\n📤 _Data telah bheja gaya ke number pembeli_ ✅`;
  
    return m.reply(confirmTxt);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
