// cr: Abdul MD
// store_autoorder/kurangisaldo — satu file: metadata + kode feature (gabungan se engine7/plugins/store_autoorder/kurangisaldo.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "kurangisaldo",
  "command": [
    "kurangisaldo",
    "delsaldo",
    "minussaldo"
  ],
  "category": "store",
  "desc": "💰 Mengurangi saldo pengguna secara manual",
  "usage": ".kurangisaldo @user <nominal>",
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
module.exports = __hm.plugin("store_autoorder/kurangisaldo", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/kurangisaldo.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  
  const pluginConfig = {
      name: "kurangisaldo",
      alias: ["delsaldo", "minussaldo"],
      category: "store_autoorder",
      description: "💰 Mengurangi balance user secara manual",
      usage: ".kurangisaldo @user <nominal>",
      example: ".kurangisaldo @user 10000",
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
              `Istemal karein: \`${m.prefix}kurangisaldo @user <nominal>\`\n` +
              `Ya reply paigham user lalu ketik: \`${m.prefix}kurangisaldo <nominal>\`\n\n` +
              `Misaal: \`${m.prefix}kurangisaldo @user 50000\``
          );
      }
  
      await m.react("🕕");
      
      const user = db.getUser(targetUser) || db.setUser(targetUser);
      if (user.saldo < amount) {
          return m.reply(`❌ *Balance Nahi Cukup*\n\nUser *@${targetUser.split('@')[0]}* sirf memiliki balance *${formatPrice(user.saldo || 0)}*.`, { mentions: [targetUser] });
      }
      
      const newSaldo = db.updateSaldo(targetUser, -amount);
      const targetName = targetUser.split('@')[0];
      
      await m.reply(
          `✅ *Kamyab MENGURANGI Balance*\n\n` +
          `👤 User: *@${targetName}*\n` +
          `➖ Dikurangi: *${formatPrice(amount)}*\n` +
          `💰 Balance Abhi: *${formatPrice(newSaldo)}*`,
          { mentions: [targetUser] }
      );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
