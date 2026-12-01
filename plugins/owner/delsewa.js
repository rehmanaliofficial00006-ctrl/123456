// cr: Abdul MD
// owner/delsewa — satu file: metadata + kode feature (gabungan se engine3/plugins/owner/delsewa.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "delsewa",
  "command": [
    "sewadel",
    "hapussewa",
    "removesewa"
  ],
  "category": "owner",
  "desc": "Hapus grup dari whitelist sewa",
  "usage": ".delsewa <link/id grup>",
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
module.exports = __hm.plugin("owner/delsewa", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/delsewa.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { saluranCtx } = require("../../lib/ext/src/lib/haimiya-context.js");
  const pluginConfig = {
    name: "delsewa",
    alias: ["sewadel", "hapussewa", "removesewa"],
    category: "owner",
    description: "Delete karein group se whitelist sewa",
    usage: ".delsewa <link/id group>",
    example: ".delsewa https://chat.whatsapp.com/xxx",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  async function resolveGroupId(sock, input) {
    if (input.includes("chat.whatsapp.com/")) {
      const inviteCode = input.split("chat.whatsapp.com/")[1]?.split(/[\s?]/)[0];
      try {
        const metadata = await sock.groupGetInviteInfo(inviteCode);
        if (metadata?.id) return { id: metadata.id, name: metadata.subject };
      } catch {}
      return null;
    }
    return { id: input.includes("@g.us") ? input : input + "@g.us", name: null };
  }
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const input = m.text?.trim();
  
    if (!db.db.data.sewa) {
      db.db.data.sewa = { enabled: false, groups: {} };
      db.db.write();
    }
  
    let groupId = null;
    let groupName = null;
  
    if (!input) {
      if (!m.isGroup) {
        return m.reply(
          `📝 *Delete karein SEWA*\n\n` +
            `Se private: *${m.prefix}delsewa <link/id>*\n` +
            `Se group: ketik *${m.prefix}delsewa* langsung di group\n\n` +
            `Contoh:\n` +
            `• ${m.prefix}delsewa https://chat.whatsapp.com/xxx\n` +
            `• ${m.prefix}delsewa 120363xxx\n\n` +
            `⚠️ Agar sewabot on, bot akan automatic bahir niklein se group jo delete kiya gaya`,
        );
      }
      groupId = m.chat;
    } else {
      const result = await resolveGroupId(sock, input);
      if (!result)
        return m.reply(`❌ Link ghalat hai ya group nahi mila`);
      groupId = result.id;
      groupName = result.name;
    }
  
    if (!groupId) return m.reply(`❌ Nahi sakta hai menentukan group`);
  
    const sewaData = db.db.data.sewa.groups[groupId];
    if (!sewaData)
      return m.reply(
        `❌ Group nahi terdaftar mein sistem sewa\n\nLihat list: *${m.prefix}listsewa*`,
      );
  
    groupName = groupName || sewaData.name || groupId.split("@")[0];
  
    delete db.db.data.sewa.groups[groupId];
    db.db.write();
  
    await m.react("✅");
    await m.reply(
      `✅ *SEWA Delete kiya gaya*\n\nGrup: *${groupName}*\nID: ${groupId.split("@")[0]}`,
    );
  
    if (db.db.data.sewa.enabled) {
      try {
        await sock.sendText(
          groupId,
          `⛔ Group ye telah delete kiya gaya se whitelist sewa.\nBot akan meninggalkan group.\n\nHubungi owner ke liye sewa ulang.`,
          null,
          {
            contextInfo: saluranCtx(),
          },
        );
        await new Promise((r) => setTimeout(r, 2000));
        await sock.groupLeave(groupId);
      } catch {}
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
