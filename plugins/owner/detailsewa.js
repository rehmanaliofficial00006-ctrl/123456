// cr: Abdul MD
// owner/detailsewa — satu file: metadata + kode feature (gabungan se engine8/plugins/owner/detailsewa.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "detailsewa",
  "command": [
    "detailsewa",
    "sewadetail",
    "infosewa"
  ],
  "category": "owner",
  "desc": "Lihat detail satu grup sewa dan pilih aksi (renew/hapus)",
  "usage": ".detailsewa <id grup>",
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
module.exports = __hm.plugin("owner/detailsewa", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/detailsewa.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const { loadAssetBuffer } = require("../../lib/ext/src/lib/haimiya-asset-manager.e8.js");
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e8.js");
  const timeHelper = __hmNs(require("../../lib/ext/src/lib/haimiya-time.e8.js"));
  
  const pluginConfig = {
    name: "detailsewa",
    alias: ["sewadetail", "infosewa"],
    category: "owner",
    description: "Dekhein detail satu group sewa aur chunein aksi (renew/delete karein)",
    usage: ".detailsewa <id group>",
    example: ".detailsewa 120363xxx@g.us",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  function formatRemaining(data) {
    if (data.isLifetime) return "Permanent";
    const diff = data.expiredAt - Date.now();
    if (diff <= 0) return "EXPIRED";
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    return days > 0 ? `${days}d ${hours}h` : `${hours}h`;
  }
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const input = m.text?.trim();
  
    if (!input) {
      return m.reply(
        `⚠️ Format ghalat hai.\nGunakan: *${m.prefix}detailsewa <id group>*\n\nAmbil id se *${m.prefix}listsewa*`,
      );
    }
  
    if (!db.db.data.sewa) {
      db.db.data.sewa = { enabled: false, groups: {} };
      db.db.write();
    }
  
    const groupId = input.includes("@g.us") ? input : input + "@g.us";
    const data = db.db.data.sewa.groups[groupId];
  
    if (!data) {
      return m.reply(
        `❌ Group nahi terdaftar mein sistem sewa\n\nLihat list: *${m.prefix}listsewa*`,
      );
    }
  
    const groupName = data.name || groupId.split("@")[0];
    const sisaStr = formatRemaining(data);
    const addedDate = data.addedAt
      ? timeHelper.fromTimestamp(data.addedAt, "DD/MM/YYYY")
      : "-";
  
    const rows = [
      {
        title: "🔄 Perpanjang Sewa",
        description: "Chunein durasi lalu perpanjang masa on group ye",
        id: `${m.prefix}renewsewa ${groupId}`,
      },
      {
        title: "🗑️ Delete karein se Whitelist",
        description: "Delete karein group ye se sistem sewa (bot akan bahir niklein group)",
        id: `${m.prefix}delsewa ${groupId}`,
      },
    ];
  
    const buttons = [
      {
        name: "single_select",
        buttonParamsJson: JSON.stringify({
          title: "⚙️ Chunein Aksi",
          sections: [{ title: "Aksi Tersedia", rows }],
        }),
      },
    ];
  
    const bodyText =
      `╔═══════════════════╗\n║  📄 *ᴅᴇᴛᴀɪʟ sᴇᴡᴀ*\n╚═══════════════════╝\n\n` +
      `Group: *${groupName}*\n` +
      `ID: ${groupId.split("@")[0]}\n` +
      `Sisa: *${sisaStr}*\n` +
      `Ditambah: ${addedDate}\n\n` +
      `> Chunein aksi di bawah 👇`;
  
    await sock.sendButton(
      m.chat,
      (await loadAssetBuffer("Abdul MD")),
      bodyText,
      m,
      { buttons },
    );
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
