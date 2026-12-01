// cr: Abdul MD
// owner/addprem — satu file: metadata + kode feature (gabungan se engine3/plugins/owner/addprem.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "addprem",
  "command": [
    "setprem",
    "premlist"
  ],
  "category": "owner",
  "desc": "Kelola premium users",
  "usage": ".addprem <nomor/@tag> [hari]\n.delprem <nomor/@tag>\n.listprem\n.cekprem <nomor/@tag>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/addprem", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/addprem.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addJadibotPremium, removeJadibotPremium, getJadibotPremiums } = require("../../lib/ext/src/lib/haimiya-jadibot-database.js");
  const pluginConfig = {
    name: "addprem",
    alias: [
      "addpremium",
      "setprem",
      "delprem",
      "delpremium",
      "listprem",
      "premlist",
    ],
    category: "owner",
    description: "Kelola premium users",
    usage:
      ".addprem <nomor/@tag> [hari]\n.delprem <nomor/@tag>\n.listprem\n.cekprem <nomor/@tag>",
    example: ".addprem 6281234567890 30",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  function formatDate(ts) {
    return new Date(ts).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }
  
  function extractTarget(m) {
    if (m.quoted) return m.quoted.sender?.replace(/[^0-9]/g, "") || "";
    if (m.mentionedJid?.length)
      return m.mentionedJid[0]?.replace(/[^0-9]/g, "") || "";
    if (m.args?.length) return m.args[0].replace(/[^0-9]/g, "");
    return "";
  }
  
  function toMentionJid(value) {
    const number = String(value || "").replace(/[^0-9]/g, "");
    return number ? `${number}@s.whatsapp.net` : null;
  }
  
  async function handler(m, { sock, jadibotId, isJadibot }) {
    const db = getDatabase();
    const cmd = m.command.toLowerCase();
  
    const isAdd = ["addprem", "addpremium", "setprem"].includes(cmd);
    const isDel = ["delprem", "delpremium"].includes(cmd);
    const isList = ["listprem", "premlist"].includes(cmd);
  
    if (!db.data.premium) db.data.premium = [];
  
    if (isList) {
      if (isJadibot && jadibotId) {
        const jbPremiums = getJadibotPremiums(jadibotId);
        if (jbPremiums.length === 0) {
          return m.reply(
            `💎 Abhi nahi maujood hai premium di jadibot ye\nGunakan \`${m.prefix}addprem\` ke liye add kar raha`,
          );
        }
        let txt = `💎 *List PREMIUM JADIBOT* — ${jadibotId}\n\n`;
        const mentions = jbPremiums
          .map((p) => (typeof p === "string" ? p : p.jid))
          .map(toMentionJid)
          .filter(Boolean);
        jbPremiums.forEach((p, i) => {
          const num = typeof p === "string" ? p : p.jid;
          const number = String(num || "").replace(/[^0-9]/g, "");
          txt += `${i + 1}. @${number}\n`;
        });
        txt += `\nTotal: *${jbPremiums.length}* premium`;
        return m.reply(txt, { mentions });
      }
  
      if (db.data.premium.length === 0) {
        return m.reply(`💎 Abhi nahi maujood hai premium terdaftar`);
      }
      let txt = `💎 *List PREMIUM*\n\n`;
      const now = Date.now();
      const mentions = db.data.premium
        .map((p) => (typeof p === "string" ? p : p.id))
        .map(toMentionJid)
        .filter(Boolean);
      db.data.premium.forEach((p, i) => {
        const num = typeof p === "string" ? p : p.id;
        const remaining =
          typeof p === "object" && p.expired
            ? Math.ceil((p.expired - now) / (1000 * 60 * 60 * 24))
            : null;
        const status =
          remaining === null
            ? "Permanent"
            : remaining > 0
              ? remaining + "d"
              : "Expired";
        const number = String(num || "").replace(/[^0-9]/g, "");
        txt += `${i + 1}. @${number} — ${status}\n`;
      });
      txt += `\nTotal: *${db.data.premium.length}* premium`;
      return m.reply(txt, { mentions });
    }
  
    let targetNumber = await extractTarget(m);
  
    if (!targetNumber) {
      return m.reply(
        `💎 *${isAdd ? "ADD" : "DEL"} PREMIUM*\n\nNumber likhein ya tag user\n\`Misaal: ${m.prefix}${cmd} 6281234567890\``,
      );
    }
  
    if (targetNumber.startsWith("0")) {
      targetNumber = "62" + targetNumber.slice(1);
    }
  
    if (targetNumber.length < 10 || targetNumber.length > 15) {
      return m.reply(`❌ Format number ghalat hai`);
    }
  
    if (isJadibot && jadibotId) {
      if (isAdd) {
        if (addJadibotPremium(jadibotId, targetNumber)) {
          await m.react("💎");
          return m.reply(
            `✅ Kamyab menambahkan *${targetNumber}* sebagai premium jadibot`,
          );
        } else {
          return m.reply(`❌ \`${targetNumber}\` ho chuka premium di Jadibot ye`);
        }
      } else if (isDel) {
        if (removeJadibotPremium(jadibotId, targetNumber)) {
          await m.react("✅");
          return m.reply(
            `✅ Kamyab delete kar raha *${targetNumber}* se premium jadibot`,
          );
        } else {
          return m.reply(`❌ \`${targetNumber}\` nahi hai premium di Jadibot ye`);
        }
      }
      return;
    }
  
    if (isAdd) {
      const existingIndex = db.data.premium.findIndex((p) =>
        typeof p === "string" ? p === targetNumber : p.id === targetNumber,
      );
  
      let durationMs = 30 * 24 * 60 * 60 * 1000;
      let durationLabel = "30 hari";
      
      const timeArg = m.args?.find((a) => /^\d+(h|hari|j|jam|m|menit|d|detik)?$/i.test(a));
      if (timeArg) {
        const match = timeArg.toLowerCase().match(/^(\d+)(h|hari|j|jam|m|menit|d|detik)?$/);
        if (match) {
          const val = parseInt(match[1]);
          const unit = match[2] || "h";
          if (unit === "d" || unit === "detik") {
            durationMs = val * 1000;
            durationLabel = `${val} detik`;
          } else if (unit === "m" || unit === "menit") {
            durationMs = val * 60 * 1000;
            durationLabel = `${val} menit`;
          } else if (unit === "j" || unit === "jam") {
            durationMs = val * 60 * 60 * 1000;
            durationLabel = `${val} jam`;
          } else {
            durationMs = val * 24 * 60 * 60 * 1000;
            durationLabel = `${val} hari`;
          }
        }
      }
  
      const pushName = m.quoted?.pushName || m.pushName || "Unknown";
      const now = Date.now();
  
      let newExpired;
  
      if (existingIndex !== -1) {
        const currentData = db.data.premium[existingIndex];
        const currentExpired =
          typeof currentData === "string" ? now : currentData.expired || now;
        const baseTime = currentExpired > now ? currentExpired : now;
        newExpired = baseTime + durationMs;
  
        if (typeof currentData === "string") {
          db.data.premium[existingIndex] = {
            id: targetNumber,
            expired: newExpired,
            name: pushName,
            addedAt: now,
          };
        } else {
          db.data.premium[existingIndex].expired = newExpired;
          db.data.premium[existingIndex].name = pushName;
        }
      } else {
        newExpired = now + durationMs;
        db.data.premium.push({
          id: targetNumber,
          expired: newExpired,
          name: pushName,
          addedAt: now,
        });
      }
  
      const jid = targetNumber + "@s.whatsapp.net";
      const user = db.getUser(jid) || db.setUser(jid);
  
      if (user.energi !== -1) {
        user.energi = config.energi?.premium || 999999;
      }
      user.isPremium = true;
  
      db.setUser(jid, user);
      db.updateExp(jid, 200000);
      db.updateKoin(jid, 20000);
  
      db.save();
  
      await m.react("💎");
      return m.reply(
        `✅ Kamyab ${existingIndex !== -1 ? "memperpanjang" : "menambahkan"} premium *${targetNumber}* selama *${durationLabel}*\nExpired: *${formatDate(newExpired)}*`,
      );
    } else if (isDel) {
      const index = db.data.premium.findIndex((p) =>
        typeof p === "string" ? p === targetNumber : p.id === targetNumber,
      );
  
      if (index === -1) {
        return m.reply(`❌ *${targetNumber}* nahi hai premium`);
      }
  
      db.data.premium.splice(index, 1);
  
      const jid = targetNumber + "@s.whatsapp.net";
      const user = db.getUser(jid);
      if (user) {
        user.isPremium = false;
        db.setUser(jid, user);
      }
  
      db.save();
      await m.react("✅");
      return m.reply(`✅ Kamyab delete kar raha *${targetNumber}* se premium`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
