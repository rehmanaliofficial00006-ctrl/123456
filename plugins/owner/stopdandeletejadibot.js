// cr: Abdul MD
// owner/stopdandeletejadibot — satu file: metadata + kode feature (gabungan se engine7/plugins/owner/stopdandeletejadibot.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "stopdandeletejadibot",
  "command": [
    "stopdandeletejadibot",
    "deletejadibot",
    "removejadibot",
    "hapusjadibot"
  ],
  "category": "owner",
  "desc": "Stop dan hapus session jadibot user secara permanen",
  "usage": ".stopdandeletejadibot @user",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/stopdandeletejadibot", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/stopdandeletejadibot.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { stopJadibot, getAllJadibotSessions } = require("../../lib/ext/src/lib/haimiya-jadibot-manager.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  const pluginConfig = {
      name: 'stopdandeletejadibot',
      alias: ['deletejadibot', 'removejadibot', 'hapusjadibot'],
      category: 'owner',
      description: 'Stop aur delete karein session jadibot user secara permanen',
      usage: '.stopdandeletejadibot @user',
      example: '.stopdandeletejadibot @628xxx',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      let target = null
  
      if (m.quoted) {
          target = m.quoted.sender
      } else if (m.mentionedJid?.[0]) {
          target = m.mentionedJid[0]
      } else if (m.text?.trim()) {
          const num = m.text.trim().replace(/[^0-9]/g, '')
          if (num) target = num + '@s.whatsapp.net'
      }
  
      if (!target) {
          const sessions = getAllJadibotSessions()
  
          if (sessions.length === 0) {
              return m.reply(`❌ Nahi maujood hai session jadibot tersimpan`)
          }
  
          let txt = `🗑️ *sᴛᴏᴘ & ᴅᴇʟᴇᴛᴇ ᴊᴀᴅɪʙᴏᴛ*\n\n`
          txt += `Chunein target ke sath mention ya reply:\n\n`
  
          sessions.forEach((s, i) => {
              const status = s.isActive ? '🟢' : '⚫'
              txt += `${status} *${i + 1}.* @${s.id}\n`
          })
  
          txt += `\n> Misaal: \`${m.prefix}stopdandeletejadibot @628xxx\``
  
          return sock.sendMessage(m.chat, {
              text: txt,
              mentions: sessions.map(s => s.jid)
          }, { quoted: m })
      }
  
      const id = target.replace(/@.+/g, '')
      const sessions = getAllJadibotSessions()
      const session = sessions.find(s => s.id === id)
  
      if (!session) {
          return m.reply(`❌ Session jadibot ke liye *@${id}* nahi mila`, { mentions: [target] })
      }
  
      await m.react('🕕')
  
      try {
          await stopJadibot(target, true)
  
          await m.react('✅')
  
          await sock.sendMessage(m.chat, {
              text: `🗑️ *ᴊᴀᴅɪʙᴏᴛ ᴅɪʜᴀᴘᴜs*\n\n` +
                  `> 📱 Number: *@${id}*\n` +
                  `> 🗑️ Status: *Deleted*\n\n` +
                  `Session telah delete kiya gaya secara permanen.\n` +
                  `User zaroorat hai \`.jadibot\` ulang ke liye bana raha session naya.`,
              mentions: [target]
          }, { quoted: m })
      } catch (error) {
          await m.react('☢')
          await m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
