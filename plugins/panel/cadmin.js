// cr: Abdul MD
// panel/cadmin — satu file: metadata + kode feature (gabungan se engine8/plugins/panel/cadmin.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "cadminv1",
  "command": [
    "cadminv1",
    "cadminv2",
    "cadminv3",
    "cadminv4",
    "cadminv5",
    "createadminv1",
    "createadminv2",
    "createadminv3",
    "createadminv4",
    "createadminv5"
  ],
  "category": "panel",
  "desc": "Buat admin panel baru (v1-v5)",
  "usage": ".cadminv1 username atau .cadminv2 username,628xxx",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/panel").split('\\').join('/')
module.exports = __hm.plugin("panel/cadmin", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cadmin.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const crypto = __hmDef(require("crypto"));
  const config = __hmDef(require("../../lib/ext/config.e8.js"));
  const { isLid, lidToJid } = require("../../lib/ext/src/lib/haimiya-lid.e8.js");
  const { hasFullAccess, getUserRole, VALID_SERVERS } = require("../../lib/ext/src/lib/haimiya-roles-cpanel.e8.js");
  const timeHelper = __hmNs(require("../../lib/ext/src/lib/haimiya-time.e8.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  const allCommands = VALID_SERVERS.map((v) => `cadmin${v}`);
  const allAliases = VALID_SERVERS.map((v) => `createadmin${v}`);
  
  const pluginConfig = {
    name: allCommands,
    alias: allAliases,
    category: "panel",
    description: "Banayein admin panel naya (v1-v5)",
    usage: ".cadminv1 username ya .cadminv2 username,628xxx",
    example: ".cadminv1 adminku,628xxx",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true,
  };
  
  function cleanJid(jid) {
    if (!jid) return null;
    if (isLid(jid)) jid = lidToJid(jid);
    return jid.includes("@") ? jid : jid + "@s.whatsapp.net";
  }
  
  function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  }
  
  function formatDate() {
    return timeHelper.formatDateTime("D MMMM YYYY HH:mm");
  }
  
  function parseServerVersion(cmd) {
    const match = cmd.match(/v([1-5])$/i);
    if (!match) return { server: "v1", serverKey: "s1" };
    return { server: "v" + match[1], serverKey: "s" + match[1] };
  }
  
  function getServerConfig(pteroConfig, serverKey) {
    const serverConfigs = {
      s1: pteroConfig.server1,
      s2: pteroConfig.server2,
      s3: pteroConfig.server3,
      s4: pteroConfig.server4,
      s5: pteroConfig.server5,
    };
    return serverConfigs[serverKey] || null;
  }
  
  function validateConfig(serverConfig) {
    const missing = [];
    if (!serverConfig?.domain) missing.push("domain");
    if (!serverConfig?.apikey) missing.push("apikey (PTLA)");
    return missing;
  }
  
  function getAvailableServers(pteroConfig) {
    const available = [];
    for (let i = 1; i <= 5; i++) {
      const cfg = pteroConfig[`server${i}`];
      if (cfg?.domain && cfg?.apikey) available.push(`v${i}`);
    }
    return available;
  }
  
  async function handler(m, { sock }) {
    const pteroConfig = config.pterodactyl;
  
    const { server: serverVersion, serverKey } = parseServerVersion(m.command);
    const serverLabel = serverVersion.toUpperCase();
  
    if (!hasFullAccess(m.sender, serverVersion, m.isOwner)) {
      const userRole = getUserRole(m.sender, serverVersion);
      return m.reply(
        `❌ *ᴀᴋsᴇs ᴅɪᴛᴏʟᴀᴋ*\n\n` +
          `> Aap nahi punya akses ke *${serverLabel}*\n` +
          `> Role aap: *${userRole || "Tidak ada"}*`,
      );
    }
  
    const serverConfig = getServerConfig(pteroConfig, serverKey);
    const missingConfig = validateConfig(serverConfig);
  
    if (missingConfig.length > 0) {
      const available = getAvailableServers(pteroConfig);
      let txt = `⚠️ *sᴇʀᴠᴇʀ ${serverLabel} ʙᴇʟᴜᴍ ᴋᴏɴꜰɪɢ*\n\n`;
      if (available.length > 0) {
        txt += `> Server tersedia: *${available.join(", ")}*\n`;
        txt += `> Misaal: \`${m.prefix}cadmin${available[0]} username\``;
      } else {
        txt += `> Isi di \`config.js\` bagian \`pterodactyl.server1\``;
      }
      return m.reply(txt);
    }
  
    let targetUser = null;
    let username = null;
    const args = m.text?.trim() || "";
  
    if (args.includes(",")) {
      const parts = args.split(",");
      username = parts[0]?.trim().toLowerCase();
      let nomor = parts[1]?.trim().replace(/[^0-9]/g, "");
      if (nomor) targetUser = nomor + "@s.whatsapp.net";
    } else if (args) {
      username = args.trim().toLowerCase();
    }
  
    if (!username) {
      const available = getAvailableServers(pteroConfig);
      return m.reply(
        `⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n` +
          `> \`${m.prefix}${m.command} username\`\n` +
          `> \`${m.prefix}${m.command} username,628xxx\`\n` +
          `> Reply/mention user\n\n` +
          `> Server tersedia: *${available.join(", ") || "none"}*`,
      );
    }
  
    if (!/^[a-z0-9_]{3,16}$/.test(username)) {
      return m.reply(
        `❌ Username sirf boleh huruf kecil, number, underscore (3-16 karakter).`,
      );
    }
  
    if (!targetUser) {
      if (m.quoted?.sender) {
        targetUser = cleanJid(m.quoted.sender);
      } else if (m.mentionedJid?.length > 0) {
        targetUser = cleanJid(m.mentionedJid[0]);
      } else {
        targetUser = cleanJid(m.sender);
      }
    }
  
    if (!targetUser) {
      return m.reply(`❌ Nahi sakta hai menentukan number target.`);
    }
  
    try {
      const [onWa] = await sock.onWhatsApp(targetUser.split("@")[0]);
      if (!onWa?.exists) {
        return m.reply(
          `❌ Number \`${targetUser.split("@")[0]}\` nahi terdaftar di WhatsApp!`,
        );
      }
    } catch (e) {}
  
    const email = `${username}@gmail.com`;
    const name = capitalize(username) + " Admin";
    const password = username + crypto.randomBytes(3).toString("hex");
  
    await m.reply(
      `🛠️ *ᴍᴇᴍʙᴜᴀᴛ ᴀᴅᴍɪɴ ᴘᴀɴᴇʟ...*\n\n> Server: *${serverLabel}*\n> Username: \`${username}\`\n> Target: \`${targetUser.split("@")[0]}\``,
    );
  
    try {
      const userRes = await axios.post(
        `${serverConfig.domain}/api/application/users`,
        {
          email,
          username,
          first_name: name,
          last_name: "Admin",
          root_admin: true,
          language: "en",
          password,
        },
        {
          headers: {
            Authorization: `Bearer ${serverConfig.apikey}`,
            "Content-Type": "application/json",
            Accept: "Application/vnd.pterodactyl.v1+json",
          },
        },
      );
  
      const user = userRes.data.attributes;
  
      let detailTxt = `✅ *ᴀᴅᴍɪɴ ᴘᴀɴᴇʟ ʙᴇʀʜᴀsɪʟ ᴅɪʙᴜᴀᴛ*\n\n`;
      detailTxt += `╭─「 📋 *ᴅᴇᴛᴀɪʟ ᴀᴋᴜɴ* 」\n`;
      detailTxt += `┃ 🖥️ \`sᴇʀᴠᴇʀ\`: *${serverLabel}*\n`;
      detailTxt += `┃ 🆔 \`ᴜsᴇʀ ɪᴅ\`: *${user.id}*\n`;
      detailTxt += `┃ 👤 \`ᴜsᴇʀɴᴀᴍᴇ\`: *${user.username}*\n`;
      detailTxt += `┃ 🔐 \`ᴘᴀssᴡᴏʀᴅ\`: *${password}*\n`;
      detailTxt += `┃ 👑 \`sᴛᴀᴛᴜs\`: *Root Admin*\n`;
      detailTxt += `┃ 🗓️ \`ᴛᴀɴɢɢᴀʟ\`: *${formatDate()}*\n`;
      detailTxt += `╰───────────────\n\n`;
      detailTxt += `🌐 *ʟᴏɢɪɴ ᴘᴀɴᴇʟ:* ${serverConfig.domain}\n\n`;
      detailTxt += `> ⚠️ Akun ye memiliki akses bhara hua!\n`;
      detailTxt += `> ⚠️ Mat bagikan ke siapapun!`;
  
      await sock.sendMessage(targetUser, { text: detailTxt });
  
      if (targetUser !== m.sender) {
        await m.reply(
          `✅ *ᴀᴅᴍɪɴ ᴘᴀɴᴇʟ ʙᴇʀʜᴀsɪʟ ᴅɪʙᴜᴀᴛ*\n\n> Server: *${serverLabel}*\n> Data telah bheja gaya ke \`${targetUser.split("@")[0]}\``,
        );
      }
    } catch (err) {
      return m.reply(te(m.prefix, m.command, m.pushName))
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
