// cr: Abdul MD
// panel/rolemanager — satu file: metadata + kode feature (gabungan se engine8/plugins/panel/rolemanager.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "addownerv1",
  "command": [
    "addownerv1",
    "delownerv1",
    "listownerv1",
    "addownerv2",
    "delownerv2",
    "listownerv2",
    "addownerv3",
    "delownerv3",
    "listownerv3",
    "addownerv4",
    "delownerv4",
    "listownerv4",
    "addownerv5",
    "delownerv5",
    "listownerv5",
    "addceov1",
    "delceov1",
    "listceov1",
    "addceov2",
    "delceov2",
    "listceov2",
    "addceov3",
    "delceov3",
    "listceov3",
    "addceov4",
    "delceov4",
    "listceov4",
    "addceov5",
    "delceov5",
    "listceov5",
    "addresellerv1",
    "delresellerv1",
    "listresellerv1",
    "addresellerv2",
    "delresellerv2",
    "listresellerv2",
    "addresellerv3",
    "delresellerv3",
    "listresellerv3",
    "addresellerv4",
    "delresellerv4",
    "listresellerv4",
    "addresellerv5",
    "delresellerv5",
    "listresellerv5"
  ],
  "category": "panel",
  "desc": "Kelola owner/ceo/reseller per server",
  "usage": ".addownerv1 @user atau .listceov2",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/panel").split('\\').join('/')
module.exports = __hm.plugin("panel/rolemanager", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/rolemanager.js'
  const __hmExports = {};
  const { isLid, lidToJid } = require("../../lib/ext/src/lib/haimiya-lid.e8.js");
  const { addRole, removeRole, listByRole, canManageRole, getUserRole, VALID_SERVERS } = require("../../lib/ext/src/lib/haimiya-roles-cpanel.e8.js");
  const ROLES = ['owner', 'ceo', 'reseller']
  const allCommands = []
  
  ROLES.forEach(role => {
      VALID_SERVERS.forEach(ver => {
          allCommands.push(`add${role}${ver}`)
          allCommands.push(`del${role}${ver}`)
          allCommands.push(`list${role}${ver}`)
      })
  })
  
  const pluginConfig = {
      name: allCommands,
      alias: [],
      category: 'panel',
      description: 'Kelola owner/ceo/reseller per server',
      usage: '.addownerv1 @user ya .listceov2',
      example: '.addresellerv1 @user',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  function cleanJid(jid) {
      if (!jid) return null
      if (isLid(jid)) jid = lidToJid(jid)
      return jid.includes('@') ? jid : jid + '@s.whatsapp.net'
  }
  
  function getNumber(jid) {
      const clean = cleanJid(jid)
      return clean ? clean.split('@')[0] : null
  }
  
  function parseCommand(cmd) {
      const match = cmd.match(/^(add|del|list)(owner|ceo|reseller)(v[1-5])$/i)
      if (!match) return null
      return {
          action: match[1].toLowerCase(),
          role: match[2].toLowerCase(),
          server: match[3].toLowerCase()
      }
  }
  
  function capitalize(str) {
      return str.charAt(0).toUpperCase() + str.slice(1)
  }
  
  function handler(m, { sock }) {
      const parsed = parseCommand(m.command)
      if (!parsed) {
          return m.reply(`❌ Command ghalat hai.`)
      }
      
      const { action, role, server } = parsed
      const serverLabel = server.toUpperCase()
      const roleLabel = capitalize(role)
      
      if (action === 'list') {
          const list = listByRole(server, role)
          if (list.length === 0) {
              return m.reply(`📋 *ᴅᴀꜰᴛᴀʀ ${roleLabel.toUpperCase()} ${serverLabel}*\n\n> Abhi nahi maujood hai ${role} terdaftar.`)
          }
          
          let txt = `📋 *ᴅᴀꜰᴛᴀʀ ${roleLabel.toUpperCase()} ${serverLabel}*\n\n`
          txt += `> Total: *${list.length}* ${role}\n\n`
          list.forEach((num, i) => {
              txt += `${i + 1}. \`${num}\`\n`
          })
          txt += `\n> _Role: ${roleLabel} | Server: ${serverLabel}_`
          return m.reply(txt)
      }
      
      if (!canManageRole(m.sender, server, role, m.isOwner)) {
          const userRole = getUserRole(m.sender, server)
          return m.reply(
              `❌ *ᴀᴋsᴇs ᴅɪᴛᴏʟᴀᴋ*\n\n` +
              `> Aap nahi sakta hai mengelola *${roleLabel}* di *${serverLabel}*\n` +
              `> Role aap: *${userRole ? capitalize(userRole) : 'Tidak ada'}*\n\n` +
              `> Hirarki: Owner > CEO > Reseller`
          )
      }
      
      let targetUser = null
      if (m.quoted?.sender) {
          targetUser = getNumber(m.quoted.sender)
      } else if (m.mentionedJid?.length > 0) {
          targetUser = getNumber(m.mentionedJid[0])
      } else if (m.text?.trim()) {
          targetUser = m.text.trim().replace(/[^0-9]/g, '')
      }
      
      if (!targetUser) {
          return m.reply(
              `⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n` +
              `> \`${m.prefix}${m.command} @user\`\n` +
              `> \`${m.prefix}${m.command} 628xxx\`\n` +
              `> Paigham ko reply karein user`
          )
      }
      
      if (action === 'add') {
          const result = addRole(targetUser, server, role)
          if (!result.success) {
              return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> ${result.error}`)
          }
          
          m.react('✅')
          return m.reply(
              `✅ *${roleLabel.toUpperCase()} ᴅɪᴛᴀᴍʙᴀʜᴋᴀɴ*\n\n` +
              `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
              `┃ 📱 ɴᴏᴍᴏʀ: \`${targetUser}\`\n` +
              `┃ 🏷️ ʀᴏʟᴇ: \`${roleLabel}\`\n` +
              `┃ 🖥️ sᴇʀᴠᴇʀ: \`${serverLabel}\`\n` +
              `┃ 📊 ᴛᴏᴛᴀʟ: \`${listByRole(server, role).length}\` ${role}\n` +
              `╰┈┈⬡`
          )
      }
      
      if (action === 'del') {
          const result = removeRole(targetUser, server, role)
          if (!result.success) {
              return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> ${result.error}`)
          }
          
          m.react('✅')
          return m.reply(
              `✅ *${roleLabel.toUpperCase()} ᴅɪʜᴀᴘᴜs*\n\n` +
              `> Number: \`${targetUser}\`\n` +
              `> Server: *${serverLabel}*\n` +
              `> Total: *${listByRole(server, role).length}* ${role}`
          )
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
