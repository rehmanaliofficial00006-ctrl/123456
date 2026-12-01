// cr: Abdul MD
// rpg/merchant — satu file: metadata + kode feature (gabungan se engine3/plugins/rpg/merchant.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "merchant",
  "command": [
    "merchant",
    "npc",
    "tokoku"
  ],
  "category": "rpg",
  "desc": "Jual beli item ke NPC merchant",
  "usage": ".merchant <buy/sell> <item> <qty>",
  "owner": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/merchant", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/merchant.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
    name: "merchant",
    alias: ["npc", "toko", "tokoku"],
    category: "rpg",
    description: "Bechein khareedein item ke NPC merchant",
    usage: ".merchant <khareedein/bechein> <item> <qty>",
    example: ".merchant buy potion 5",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  const SHOP_ITEMS = {
    potion: { name: "🧪 Potion", buyPrice: 100, sellPrice: 50, desc: "Pulihkan 50 HP" },
    manapotion: { name: "💙 Mana Potion", buyPrice: 150, sellPrice: 75, desc: "Pulihkan 50 Mana" },
    antidote: { name: "💊 Antidote", buyPrice: 80, sellPrice: 40, desc: "Sembuhkan racun" },
    bread: { name: "🍞 Roti", buyPrice: 30, sellPrice: 15, desc: "Pulihkan 10 stamina" },
    energydrink: { name: "⚡ Energy Drink", buyPrice: 200, sellPrice: 100, desc: "Pulihkan 50 stamina" },
    pickaxe: { name: "⛏️ Beliung", buyPrice: 500, sellPrice: 250, desc: "Ke liye mining" },
    fishingrod: { name: "🎣 Joran", buyPrice: 400, sellPrice: 200, desc: "Ke liye memancing" },
    wood: { name: "🪵 Kayu", buyPrice: 50, sellPrice: 25, desc: "Material dasar" },
    iron: { name: "🔩 Besi", buyPrice: 80, sellPrice: 40, desc: "Material logam" },
    leather: { name: "🧶 Kulit", buyPrice: 60, sellPrice: 30, desc: "Material armor" },
    string: { name: "🧵 Benang", buyPrice: 40, sellPrice: 20, desc: "Material busur" },
    herb: { name: "🌿 Herba", buyPrice: 70, sellPrice: 35, desc: "Bahan alchemy" },
    gold: { name: "🪙 Emas", buyPrice: 500, sellPrice: 250, desc: "Material langka" },
    diamond: { name: "💎 Berlian", buyPrice: 2000, sellPrice: 1000, desc: "Material mewah" },
  };
  
  function handler(m) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.inventory) user.inventory = {};
  
    const args = m.args || [];
    const action = args[0]?.toLowerCase();
    const itemKey = args[1]?.toLowerCase();
    const qty = Math.max(1, parseInt(args[2]) || 1);
  
    if (!action || !["buy", "sell", "list"].includes(action)) {
      let txt = `🏪 *ᴍᴇʀᴄʜᴀɴᴛ sʜᴏᴘ*\n\n`;
      txt += `> Khush aamdeed di toko!\n\n`;
      txt += `*📋 *ᴄᴏᴍᴍᴀɴᴅ:*
  \n`;
      txt += `> ${m.prefix}merchant list\n`;
      txt += `> ${m.prefix}merchant khareedein <item> <qty>\n`;
      txt += `> ${m.prefix}merchant bechein <item> <qty>\n`;
      txt += `\n\n`;
      txt += `💰 *Balance:* ${(user.koin || 0).toLocaleString()}`;
      return m.reply(txt);
    }
  
    if (action === "list") {
      let txt = `🏪 *ᴅᴀꜰᴛᴀʀ ɪᴛᴇᴍ*\n\n`;
      txt += `*📦 *sʜᴏᴘ:*
  \n`;
  
      for (const [key, item] of Object.entries(SHOP_ITEMS)) {
        txt += `> ${item.name}\n`;
        txt += `> 💵 Khareedein: ${item.buyPrice.toLocaleString()}\n`;
        txt += `> 💰 Bechein: ${item.sellPrice.toLocaleString()}\n`;
        txt += `> 📝 ${item.desc}\n`;
        txt += `> → \`${key}\`\n`;
        txt += `> \n`;
      }
      txt += ``;
  
      return m.reply(txt);
    }
  
    if (action === "buy") {
      if (!itemKey) {
        return m.reply(`❌ Tentukan item!\n\n> Misaal: \`${m.prefix}merchant khareedein potion 5\``);
      }
  
      const item = SHOP_ITEMS[itemKey];
      if (!item) {
        return m.reply(`❌ Item nahi mila!\n\n> Ketik \`${m.prefix}merchant list\` ke liye melihat list.`);
      }
  
      const totalCost = item.buyPrice * qty;
      if ((user.koin || 0) < totalCost) {
        return m.reply(`❌ *ʙᴀʟᴀɴᴄᴇ ᴋᴜʀᴀɴɢ*\n\n` + `> Qeemat: ${totalCost.toLocaleString()}\n` + `> Balance: ${(user.koin || 0).toLocaleString()}`);
      }
  
      user.koin -= totalCost;
      user.inventory[itemKey] = (user.inventory[itemKey] || 0) + qty;
      db.save();
  
      return m.reply(
        `✅ *ᴘᴇᴍʙᴇʟɪᴀɴ ʙᴇʀʜᴀsɪʟ*\n\n` +
          `*🛒 *ᴅᴇᴛᴀɪʟ:*
  \n` +
          `> 📦 Item: *${item.name}*\n` +
          `> 📊 Qty: *${qty}*\n` +
          `> 💵 Total: *-${totalCost.toLocaleString()}*\n` +
          `> 💰 Sisa: *${user.koin.toLocaleString()}*\n` +
          ``,
      );
    }
  
    if (action === "sell") {
      if (!itemKey) {
        return m.reply(`❌ Tentukan item!\n\n> Misaal: \`${m.prefix}merchant bechein iron 10\``);
      }
  
      const item = SHOP_ITEMS[itemKey];
      if (!item) {
        return m.reply(`❌ Item nahi sakta hai dijual ke merchant!`);
      }
  
      const have = user.inventory[itemKey] || 0;
      if (have < qty) {
        return m.reply(`❌ *ɪᴛᴇᴍ ᴋᴜʀᴀɴɢ*\n\n` + `> Punya: ${have}\n` + `> Chahte hain bechein: ${qty}`);
      }
  
      const totalEarn = item.sellPrice * qty;
      user.koin = (user.koin || 0) + totalEarn;
      user.inventory[itemKey] -= qty;
      if (user.inventory[itemKey] <= 0) delete user.inventory[itemKey];
      db.save();
  
      return m.reply(
        `✅ *ᴘᴇɴᴊᴜᴀʟᴀɴ ʙᴇʀʜᴀsɪʟ*\n\n` +
          `*💰 *ᴅᴇᴛᴀɪʟ:*
  \n` +
          `> 📦 Item: *${item.name}*\n` +
          `> 📊 Qty: *${qty}*\n` +
          `> 💵 Total: *+${totalEarn.toLocaleString()}*\n` +
          `> 💰 Balance: *${user.koin.toLocaleString()}*\n` +
          ``,
      );
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
