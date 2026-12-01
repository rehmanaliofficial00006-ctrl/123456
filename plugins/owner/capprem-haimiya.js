// cr: Abdul MD
// owner/capprem — satu file: metadata + kode feature (gabungan se engine3/plugins/owner/capprem.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "capprem",
  "command": [
    "capprem",
    "cappremium"
  ],
  "category": "owner",
  "desc": "Mengecap banyak fitur sekaligus menjadi premium",
  "usage": ".capprem <nama_fitur1> <nama_fitur2> ...",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/capprem", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/capprem.js'
  const __hmExports = {};
  const { getPlugin } = require("../../lib/ext/src/lib/haimiya-plugins.js");
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const config = {
    name: "capprem",
    alias: ["cappremium", "setprem"],
    category: "owner",
    description: "Mengecap banyak feature sekaligus menjadi premium",
    usage: ".capprem <nama_fitur1> <nama_fitur2> ...",
    example: ".capprem hd jpm warn",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 0,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    if (m.args.length === 0) {
      return m.reply(
        `💎 *SISTEM CAP PREMIUM*\n\n` +
        `Sistem eksklusif ke liye mengubah status akses banyak feature sekaligus menjadi Premium.\n\n` +
        `*PENGGUNAAN:*\n` +
        `- *${m.prefix}capprem <nama_fitur1> <nama_fitur2> ...* — Sakta hai banyak sekaligus\n\n` +
        `*CONTOH PENGGUNAAN:*\n` +
        `- *${m.prefix}capprem hd jpm warn*\n\n` +
        `*PENJELASAN:*\n` +
        `Daalein satu ya zyada naam feature jo chahte hain dijadikan Premium. Pisahkan ke sath spasi.`
      );
    }
  
    await m.react("🕕");
    
    const db = getDatabase();
    const overrides = db.setting("capprem") || {};
    
    let successList = [];
    let failedList = [];
    
    for (const cmd of m.args) {
      const targetCommand = cmd.toLowerCase();
      const plugin = getPlugin(targetCommand);
      if (!plugin) {
        failedList.push(targetCommand);
      } else {
        overrides[plugin.config.name] = true;
        successList.push(plugin.config.name);
      }
    }
    
    db.setting("capprem", overrides);
    await db.save();
  
    await m.react("✅");
    
    let msg = `✅ *STATUS Kamyab Tabdeel kiya gaya*\n\n`;
    if (successList.length > 0) {
      msg += `*Kamyab (PREMIUM 💎):*\n${successList.map(f => `- ${f}`).join("\n")}\n\n`;
    }
    if (failedList.length > 0) {
      msg += `*Nakaam (Nahi mila):*\n${failedList.map(f => `- ${f}`).join("\n")}\n\n`;
    }
    
    msg += `_Fitur di atas (jo kamyab) abhi sirf sakta hai diakses oleh member Premium._`;
    
    return m.reply(msg.trim());
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => config });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
