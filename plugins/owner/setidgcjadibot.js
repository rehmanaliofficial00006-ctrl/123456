// cr: Abdul MD
// owner/setidgcjadibot — satu file: metadata + kode feature (gabungan se engine8/plugins/owner/setidgcjadibot.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "setidgcjadibot",
  "command": [
    "setidgcjadibot",
    "setidgcinfobot",
    "setgcjadibot",
    "setidgcinfo",
    "setgcinfojadibot"
  ],
  "category": "owner",
  "desc": "Set ID grup info/notif jadibot (config.jadibotNotif.groupId) langsung dari WhatsApp",
  "usage": ".setidgcjadibot [id_grup] | .setidgcjadibot info | .setidgcjadibot del",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/setidgcjadibot", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setidgcjadibot.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { logger } = require("../../lib/ext/src/lib/haimiya-logger.e8.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  
  const pluginConfig = {
    name: "setidgcjadibot",
    alias: ["setidgcinfobot", "setgcjadibot", "setidgcinfo", "setgcinfojadibot"],
    category: "owner",
    description: "Set ID group info/notif jadibot (config.jadibotNotif.groupId) langsung se WhatsApp",
    usage: ".setidgcjadibot [id_grup] | .setidgcjadibot info | .setidgcjadibot del",
    example: ".setidgcjadibot | .setidgcjadibot 120363123456789012@g.us | .setidgcjadibot info",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  function normalizeGcJid(raw) {
    const cleaned = String(raw || "").trim();
    if (!cleaned) return "";
    if (cleaned.includes("@")) return cleaned;
    const digits = cleaned.replace(/[^0-9-]/g, "");
    if (!digits) return "";
    return `${digits}@g.us`;
  }
  
  function writeGroupIdToFile(newValue) {
    const configPath = path.join(process.cwd(), "config.js");
    const content = fs.readFileSync(configPath, "utf8");
  
    const regex = /(jadibotNotif:\s*\{[\s\S]*?groupId:\s*)(["'])[^"']*\2/;
    if (!regex.test(content)) {
      throw new Error(
        "Field `jadibotNotif.groupId` tidak ditemukan di config.js. Tambahkan dulu manual: jadibotNotif: { groupId: \"\" }",
      );
    }
    fs.writeFileSync(configPath, content.replace(regex, `$1$2${newValue}$2`), "utf8");
  }
  
  function setLive(config, value) {
    if (!config.jadibotNotif) config.jadibotNotif = {};
    config.jadibotNotif.groupId = value;
  }
  
  async function handler(m, { config }) {
    const arg = (m.args?.[0] || "").trim();
    const sub = arg.toLowerCase();
  
    if (["info", "check", "cek"].includes(sub)) {
      const current = config.jadibotNotif?.groupId || "";
      return m.reply(
        `📡 *SET ID GC INFO JADIBOT*\n\n` +
          `┃ Status : ${current ? "✅ Aktif" : "❌ Belum di-set"}\n` +
          `┃ ID     : \`${current || "-"}\`\n\n` +
          `> Ketik \`${m.prefix}setidgcjadibot\` di mein group banayein jadiin group wo tujuan notif jadibot.\n` +
          `> Nahi ikut \`idgc\` backup.`,
      );
    }
  
    if (["del", "reset", "hapus"].includes(sub)) {
      try {
        const old = config.jadibotNotif?.groupId || "-";
        writeGroupIdToFile("");
        setLive(config, "");
        logger.warn("SetIdgcJadibot", `groupId dikosongkan (sebelumnya ${old}) oleh ${m.sender}`);
        return m.reply(
          `✅ ID group info jadibot dikosongkan.\n> Notif jadibot nahi bheja gaya sampai group di-set dobara.`,
        );
      } catch (err) {
        console.error("[setidgcjadibot]", err);
        return m.reply(te(m.prefix, m.command, m.pushName));
      }
    }
  
    let target = arg;
    if (!target) {
      if (!m.isGroup) {
        return m.reply(
          `📡 *SET ID GC INFO JADIBOT*\n\n` +
            `> Jalankan di Mein group jo chahte hain dijadiin tujuan notif jadibot, ya kasih ID group manual.\n\n` +
            `*Format:*\n` +
            `\`${m.prefix}setidgcjadibot\` (di mein group)\n` +
            `\`${m.prefix}setidgcjadibot 120363123456789012@g.us\`\n\n` +
            `*Lainnya:*\n` +
            `\`${m.prefix}setidgcjadibot info\`\n` +
            `\`${m.prefix}setidgcjadibot del\``,
        );
      }
      target = m.chat;
    }
  
    const gcJid = normalizeGcJid(target);
    if (!gcJid.endsWith("@g.us")) {
      return m.reply(`❌ ID jo dikasih nahi hai ID group jo valid.\n> Misaal: \`120363123456789012@g.us\``);
    }
  
    try {
      const old = config.jadibotNotif?.groupId || "-";
      writeGroupIdToFile(gcJid);
      setLive(config, gcJid);
      logger.success("SetIdgcJadibot", `groupId tabdeel kiya gaya: ${old} -> ${gcJid} oleh ${m.sender}`);
      m.reply(
        `✅ *ID group info jadibot kamyab di-set!*\n\n` +
          `┃ ID group : \`${gcJid}\`\n\n` +
          `> Notif jadibot (terhubung/putus/reconnect) abhi dakhil hon ke group ye via sBPR.\n` +
          `> Owner jadibot & number jadibot zaroori hai member group ye.`,
      );
    } catch (err) {
      console.error("[setidgcjadibot]", err);
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
