// cr: Abdul MD
// store/store-addlist — satu file: metadata + kode feature (gabungan se engine2/plugins/store/store-addlist.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "addstore",
    "delstore",
    "getmsg",
    "getstore",
    "liststore"
  ],
  "category": "store",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Fitur addstore (dari Haimiya-pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/store").split('\\').join('/')
module.exports = __hm.plugin("store/store-addlist", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/store-addlist.js'
  const __hmExports = {};
  const { proto } = require("@whiskeysockets/baileys");
  
  let handler = async (m, { conn, text, command, usedPrefix, isAdmin, isOwner }) => {
    if (!global.db.data.msgs) {
      global.db.data.msgs = {}
    }
    let msgs = global.db.data.msgs
  
    let cmd = command.toLowerCase()
  
    if (cmd === "addstore") {
      if (!isOwner) return m.reply("❌ Sirf Owner.")
  
      if (!text) {
        return m.reply(
          `Gunakan:\n*${usedPrefix}addstore <naam>*\n\nMisaal:\n${usedPrefix}addstore promo`
        )
      }
  
      let key = text.trim().toLowerCase()
  
      if (key in msgs) {
        return m.reply(`❌ *"${text}"* ho chuka terdaftar di Store.`)
      }
  
      if (m.quoted) {
        try {
          const quoted = await m.getQuotedObj()
          const msg = proto.WebMessageInfo.fromObject(quoted).toJSON()
  
          msgs[key] = msg
  
          return m.reply(
            `✅ Kamyab menambahkan *"${text}"* ke Store se paigham jo direply.`
          )
        } catch (e) {
          console.error(e)
          return m.reply("❌ Nakaam menyimpan paigham.")
        }
      }
  
      msgs[key] = { text }
  
      return m.reply(
        `✅ Kamyab menambahkan *"${text}"* ke Store sebagai text.`
      )
    }
  
    if (cmd === "liststore") {
      let keys = Object.keys(msgs)
  
      if (!keys.length) {
        return m.reply(
          `Abhi nahi maujood hai List Store.\nKetik *${usedPrefix}addstore <naam>* ke liye menambahkan.`
        )
      }
  
      let list = keys.map(v => `├ ${v}`).join("\n")
  
      return conn.reply(
        m.chat,
        `┌「 *List Store* 」\n${list}\n└──────────`,
        m
      )
    }
  
    if (cmd === "getstore" || cmd === "getmsg") {
      if (!text) {
        return m.reply(
          `Gunakan:\n*${usedPrefix}${cmd} <naam>*\n\nMisaal:\n${usedPrefix}${cmd} promo`
        )
      }
  
      let key = text.trim().toLowerCase()
  
      if (!(key in msgs)) {
        return m.reply(`❌ Store *"${text}"* nahi mila.`)
      }
  
      try {
        let data = msgs[key]
  
        if (data.text && !data.message) {
          return m.reply(data.text)
        }
  
        let _m = conn.serializeM(
          JSON.parse(JSON.stringify(data), (_, v) => {
            if (
              v !== null &&
              typeof v === "object" &&
              v.type === "Buffer" &&
              Array.isArray(v.data)
            ) {
              return Buffer.from(v.data)
            }
            return v
          })
        )
  
        await _m.copyNForward(m.chat, false)
      } catch (e) {
        console.error(e)
        return m.reply("❌ Nakaam bhej raha paigham se Store.")
      }
    }
  
    if (cmd === "delstore") {
      if (!(isAdmin || isOwner)) {
        return m.reply("❌ Sirf Admin / Owner.")
      }
  
      if (!text) {
        return m.reply(
          `Gunakan:\n*${usedPrefix}delstore <naam>*\n\nMisaal:\n${usedPrefix}delstore promo`
        )
      }
  
      let key = text.trim().toLowerCase()
  
      if (!(key in msgs)) {
        return m.reply(`❌ Store *"${text}"* nahi terdaftar.`)
      }
  
      delete msgs[key]
  
      return m.reply(`✅ Kamyab delete kar raha Store: *${text}*`)
    }
  }
  
  handler.before = async function (m, { conn }) {
    if (!m.text) return
  
    let text = m.text.trim().toLowerCase()
  
    if (text !== "list") return
  
    if (!global.db.data.msgs) {
      global.db.data.msgs = {}
    }
    let msgs = global.db.data.msgs
  
    let keys = Object.keys(msgs)
  
    if (!keys.length) {
      return conn.reply(m.chat, "Belum ada List Store.", m)
    }
  
    let list = keys.map(v => `├ ${v}`).join("\n")
  
    return conn.reply(
      m.chat,
      `┌「 *List Store* 」\n${list}\n└──────────`,
      m
    )
  }
  
  handler.help = [
    "addstore <nama>",
    "liststore",
    "getstore <nama>",
    "delstore <nama>"
  ]
  
  handler.tags = ["store"]
  handler.command = /^(addstore|liststore|getstore|getmsg|delstore)$/i
  handler.limit = false
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
