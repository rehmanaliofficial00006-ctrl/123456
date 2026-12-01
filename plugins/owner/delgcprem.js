// cr: Abdul MD
// owner/delgcprem — satu file: metadata + kode feature (gabungan se engine8/plugins/owner/delgcprem.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "delgcprem",
  "command": [
    "delgcprem",
    "delpremgc",
    "hapusgcprem",
    "removegcprem"
  ],
  "category": "owner",
  "desc": "Hapus premium dari grup",
  "usage": ".delgcprem <link/id grup/nomor list>\n.delgcprem (di dalam grup)",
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
module.exports = __hm.plugin("owner/delgcprem", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/delgcprem.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  const { resolveGroupId } = require("../../lib/ext/src/lib/haimiya-sewa.js");
  const { removePremiumGroup, listPremiumGroups, normalizeGroupId } = require("../../lib/ext/src/lib/haimiya-premium-group.js");
  
  const pluginConfig = {
    name: "delgcprem",
    alias: ["delpremgc", "hapusgcprem", "removegcprem"],
    category: "owner",
    description: "Delete karein premium se group",
    usage: ".delgcprem <link/id grup/nomor list>\n.delgcprem (di dalam grup)",
    example: ".delgcprem 120363408577012139",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const input = (m.args?.[0] || "").trim();
  
    let groupId = null;
  
    try {
      if (!input) {
        if (!m.isGroup) {
          return m.reply(
            `💎 *Delete karein PREMIUM Group*\n\n` +
              `Se private: *${m.prefix}delgcprem <link/id/number>*\n` +
              `Se group: ketik *${m.prefix}delgcprem* langsung di group\n\n` +
              `Contoh:\n` +
              `• ${m.prefix}delgcprem 2 _(number se ${m.prefix}listgcprem)_\n` +
              `• ${m.prefix}delgcprem 120363xxx\n` +
              `• ${m.prefix}delgcprem https://chat.whatsapp.com/xxx`,
          );
        }
        groupId = m.chat;
      } else if (/^\d{1,4}$/.test(input)) {
        // number urut se .listgcprem
        const list = listPremiumGroups();
        const idx = parseInt(input, 10) - 1;
        if (!list[idx]) {
          return m.reply(
            `❌ Number *${input}* nahi maujood hai di list\n\nLihat list: *${m.prefix}listgcprem*`,
          );
        }
        groupId = list[idx].id;
      } else if (input.includes("chat.whatsapp.com/")) {
        const resolved = await resolveGroupId(sock, input);
        if (!resolved) return m.reply(`❌ Link ghalat hai ya group nahi mila`);
        groupId = resolved.id;
      } else {
        groupId = normalizeGroupId(input);
      }
  
      const removed = removePremiumGroup(groupId);
      if (!removed) {
        return m.reply(
          `❌ Group nahi terdaftar sebagai premium\n\nLihat list: *${m.prefix}listgcprem*`,
        );
      }
  
      await m.react("✅");
      await m.reply(
        `✅ *PREMIUM Group Delete kiya gaya*\n\nGrup: *${removed.name || "Unknown"}*\nID: ${groupId.split("@")[0]}`,
      );
  
      if (m.chat !== groupId) {
        try {
          await sock.sendMessage(groupId, {
            text: `⛔ Status premium group ye telah dicabut oleh owner.`,
          });
        } catch {}
      }
    } catch (error) {
      await m.react("☢");
      console.error("[delgcprem] Error:", error.message);
      await m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
