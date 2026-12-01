// cr: Abdul MD
// store_autoorder/tambahsaldo — satu file: metadata + kode feature (gabungan se engine7/plugins/store_autoorder/tambahsaldo.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "tambahsaldo",
  "command": [
    "tambahsaldo",
    "addsaldo"
  ],
  "category": "store",
  "desc": "💰 Menambah saldo pengguna secara manual",
  "usage": ".tambahsaldo @user <nominal>",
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
module.exports = __hm.plugin("store_autoorder/tambahsaldo", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tambahsaldo.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  
  const pluginConfig = {
      name: "tambahsaldo",
      alias: ["addsaldo"],
      category: "store_autoorder",
      description: "💰 Add kar raha balance user secara manual",
      usage: ".tambahsaldo @user <nominal>",
      example: ".tambahsaldo @user 10000",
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
  
      let targetUser = null;
      if (m.quoted) {
          targetUser = m.quoted.sender;
      } else if (m.mentionedJid && m.mentionedJid.length > 0) {
          targetUser = m.mentionedJid[0];
      }
  
      const args = m.text?.replace(/@\d+/g, '').trim().split(/\s+/) || [];
      const amount = parseInt(args[0] || args[1]);
  
      if (!targetUser || isNaN(amount) || amount <= 0) {
          return m.reply(
              `⚠️ *Format Ghalat*\n\n` +
              `Istemal karein: \`${m.prefix}tambahsaldo @user <nominal>\`\n` +
              `Ya reply paigham user lalu ketik: \`${m.prefix}tambahsaldo <nominal>\`\n\n` +
              `Misaal: \`${m.prefix}tambahsaldo @user 50000\``
          );
      }
  
      await m.react("🕕");
  
      const newSaldo = db.updateSaldo(targetUser, amount);
      const targetName = targetUser.split('@')[0];
  
      await m.reply(
          `✅ *Kamyab Add kar raha Balance*\n\n` +
          `👤 User: *@${targetName}*\n` +
          `➕ Ditambah: *${formatPrice(amount)}*\n` +
          `💰 Balance Abhi: *${formatPrice(newSaldo)}*`,
          { mentions: [targetUser] }
      );
  
      try {
          await sock.sendMessage(targetUser, {
              text: `🎉 *Balance Shamil kiya gaya*\n\nAdmin telah menambahkan balance ke akun Aap sebesar *${formatPrice(amount)}*.\nSisa balance Aap abhi hai *${formatPrice(newSaldo)}*.`
          });
      } catch (e) { }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
