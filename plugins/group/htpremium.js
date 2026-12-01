// cr: Abdul MD
// group/htpremium — satu file: metadata + kode feature (gabungan se engine8/plugins/group/htpremium.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "htpremium",
  "command": [
    "htpremium",
    "hidetagpremium",
    "htprem"
  ],
  "category": "group",
  "desc": "Hidetag dengan support reply pesan (teks/media)",
  "usage": ".htprem [pesan] atau reply pesan",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": false,
  "cooldown": 30,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/htpremium", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/htpremium.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getParticipantJids } = require("../../lib/ext/src/lib/haimiya-lid.e8.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  const pluginConfig = {
      name: ['htpremium', 'hidetagpremium', 'htprem'],
      category: 'group',
      description: 'Hidetag ke sath support reply paigham (text/media)',
      usage: '.htprem [paigham] ya reply paigham',
      example: '.htprem atau reply pesan lalu .htprem',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 30,
      energi: 0,
      isEnabled: true,
      isAdmin: true,
      isBotAdmin: false
  }
  
  async function handler(m, { sock }) {
      try {
          const groupMeta = m.groupMetadata
          const participants = groupMeta.participants || []
          const mentions = getParticipantJids(participants)
          const quoted = m.quoted
          const [cmd, text] = m.text?.split('|')
          if (quoted) {
              const qMsg = quoted.message || {}
              const type = Object.keys(qMsg)[0]
              if (type === 'imageMessage') {
                  const media = await quoted.download()
                  const caption = qMsg.imageMessage?.caption || text || ''
                  return sock.sendMessage(m.chat, {
                      image: media,
                      caption,
                      mentions
                  })
              }
              if (type === 'videoMessage') {
                  const media = await quoted.download()
                  const caption = qMsg.videoMessage?.caption || text || ''
                  return sock.sendMessage(m.chat, {
                      video: media,
                      caption,
                      mentions
                  })
              }
              if (type === 'stickerMessage') {
                  const media = await quoted.download()
                  await sock.sendMessage(m.chat, {
                      sticker: media,
                      mentions
                  })
                  if (text) {
                      await sock.sendMessage(m.chat, {
                          text,
                          mentions
                      })
                  }
                  return
              }
              if (type === 'audioMessage') {
                  const media = await quoted.download()
                  const audioMsg = qMsg.audioMessage || {}
  
                  await sock.sendMessage(m.chat, {
                      audio: media,
                      mimetype: audioMsg.mimetype,
                      ptt: audioMsg.ptt || false,
                      mentions
                  })
  
                  if (text) {
                      await sock.sendMessage(m.chat, {
                          text,
                          mentions
                      })
                  }
                  return
              }
              if (type === 'documentMessage') {
                  const media = await quoted.download()
                  const docMsg = qMsg.documentMessage || {}
  
                  await sock.sendMessage(m.chat, {
                      document: media,
                      mimetype: docMsg.mimetype,
                      fileName: docMsg.fileName || 'file',
                      mentions
                  })
  
                  if (text) {
                      await sock.sendMessage(m.chat, {
                          text,
                          mentions
                      })
                  }
                  return
              }
              const quotedText =
                  quoted.text ||
                  qMsg.conversation ||
                  qMsg.extendedTextMessage?.text ||
                  ''
  
              const finalText = text || quotedText
  
              if (!finalText) {
                  return m.reply('❌ *Paigham khali*')
              }
  
              return sock.sendMessage(m.chat, {
                  text: finalText,
                  mentions
              })
          }
          if (!text) {
              return m.reply(
                  `📢 *HIDETAG PREMIUM*\n\n` +
                  `• Paigham ko reply karein lalu ketik \`${m.prefix}ht\`\n` +
                  `• Ya ketik \`${m.prefix}ht <custom tag> | <paigham>\`\n\n` +
                  `• Misaal: \`${m.prefix}ht everyone | hai sab\`\n\n` +
                  `Support: text, tasveer, video, sticker, audio, dokumen`
              )
          }
  
          await sock.sendMessage(m.chat, {
              text: `@${m.chat} ${text} `,
              contextInfo: {
                  groupMentions: [{
                      groupJid: m.chat,
                      groupSubject: cmd
                  }],
                  mentionedJid: mentions
              }
          }, { quoted: m })
  
      } catch (err) {
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
