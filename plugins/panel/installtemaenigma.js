// cr: Abdul MD
// panel/installtemaenigma — satu file: metadata + kode feature (gabungan se engine7/plugins/panel/installtemaenigma.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "installtemaenigma",
  "command": [
    "installtemaenigma",
    "installthemaenigma",
    "temaenigma"
  ],
  "category": "panel",
  "desc": "Install tema Enigma untuk panel Pterodactyl via SSH",
  "usage": ".installtemaenigma <ip>|<password>|<link_wa>|<link_group>|<link_channel>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 60,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/panel").split('\\').join('/')
module.exports = __hm.plugin("panel/installtemaenigma", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/installtemaenigma.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { Client } = require("ssh2");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  const pluginConfig = {
      name: 'installtemaenigma',
      alias: ['installthemaenigma', 'temaenigma'],
      category: 'panel',
      description: 'Install tema Enigma ke liye panel Pterodactyl via SSH',
      usage: '.installtemaenigma <ip>|<password>|<link_wa>|<link_group>|<link_channel>',
      example: '.installtemaenigma 192.168.1.1|secretpass|https://wa.me/628xxx|https://t.me/group|https://t.me/channel',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 60,
      energi: 0,
      isEnabled: true
  }
  
  const DEPS_CMD = 'apt-get update -y && apt-get install -y curl git && curl -fsSL https://deb.nodesource.com/setup_18.x | bash - && apt-get install -y nodejs && npm i -g yarn && apt-get install -y composer'
  const THEME_CMD = 'bash <(curl -s https://raw.githubusercontent.com/veryLinh/Theme-Autoinstaller/main/install.sh)'
  const BUILD_CMD = 'cd /var/www/pterodactyl && composer install --no-dev --optimize-autoloader && yarn install && export NODE_OPTIONS=--openssl-legacy-provider && yarn build:production && php artisan view:clear && php artisan config:clear'
  
  function execSSHInteractive(conn, cmd, inputs) {
      return new Promise((resolve, reject) => {
          conn.exec(cmd, { pty: true }, (err, stream) => {
              if (err) return reject(err)
              let buffer = ''
              let inputState = 0
  
              stream.on('close', () => resolve(buffer))
              stream.on('data', (data) => {
                  const output = data.toString()
                  buffer += output
  
                  if (inputs[inputState]) {
                      const { trigger, value } = inputs[inputState]
                      if (buffer.includes(trigger)) {
                          stream.write(value + '\n')
                          inputState++
                          buffer = ''
                      }
                  }
              })
              stream.stderr.on('data', (data) => {
                  buffer += data.toString()
              })
          })
      })
  }
  
  function execSSH(conn, cmd) {
      return new Promise((resolve, reject) => {
          conn.exec(cmd, { pty: true }, (err, stream) => {
              if (err) return reject(err)
              let output = ''
              stream.on('close', () => resolve(output))
              stream.on('data', d => { output += d.toString() })
              stream.stderr.on('data', d => { output += d.toString() })
          })
      })
  }
  
  function handler(m) {
      const text = m.text?.trim()
  
      if (!text) {
          return m.reply(
              `╭┈┈⬡「 🎨 *ɪɴsᴛᴀʟʟ ᴛᴇᴍᴀ ᴇɴɪɢᴍᴀ* 」\n┃ ㊗ ᴜsᴀɢᴇ: \`${m.prefix}installtemaenigma <ip>|<password>|<link_wa>|<link_group>|<link_channel>\`\n╰┈┈⬡\n\n> Misaal:\n> \`${m.prefix}installtemaenigma 192.168.1.1|pass|https://wa.me/628xxx|https://t.me/group|https://t.me/channel\``
          )
      }
  
      const parts = text.split('|')
      if (parts.length < 5) {
          return m.reply(`❌ Format ghalat hai!\n\n> Istemal karein: \`ip|password|link_wa|link_group|link_channel\``)
      }
  
      const ipvps = parts[0].trim()
      const passwd = parts[1].trim()
      const linkWa = parts[2].trim()
      const linkGroup = parts[3].trim()
      const linkChannel = parts[4].trim()
  
      const connSettings = {
          host: ipvps,
          port: 22,
          username: 'root',
          password: passwd,
          readyTimeout: 30000
      }
  
      const conn = new Client()
  
      m.react('🕕')
  
      conn.on('ready', async () => {
          try {
              await m.reply(`🕕 *[1/3] ɪɴsᴛᴀʟʟ ᴅᴇᴘᴇɴᴅᴇɴᴄɪᴇs...*\n\n> Menginstall Node.js, Yarn, Composer...`)
              await execSSH(conn, DEPS_CMD)
  
              await m.reply(`🕕 *[2/3] ɪɴsᴛᴀʟʟ ᴛᴇᴍᴀ...*\n\n> Mendownload & install tema Enigma...`)
              await execSSHInteractive(conn, THEME_CMD, [
                  { trigger: 'AKSES TOKEN', value: 'skyzodev' },
                  { trigger: 'Masukkan pilihan', value: '1' },
                  { trigger: 'Masukkan pilihan', value: '3' },
                  { trigger: 'WhatsApp', value: linkWa },
                  { trigger: 'group', value: linkGroup },
                  { trigger: 'channel', value: linkChannel }
              ])
  
              await m.reply(`🕕 *[3/3] ʙᴜɪʟᴅ ᴀssᴇᴛs...*\n\n> Compiling panel assets...`)
              await execSSH(conn, BUILD_CMD)
  
              m.react('✅')
              await m.reply(
                  `╭┈┈⬡「 ✅ *ᴛᴇᴍᴀ ᴇɴɪɢᴍᴀ* 」\n┃ ㊗ sᴛᴀᴛᴜs: *Terinstall*\n┃ ㊗ ɪᴘ: ${ipvps}\n╰┈┈⬡\n\n> _Tema Enigma + dependencies kamyab diinstall!_`
              )
          } catch (err) {
              m.react('☢')
              m.reply(te(m.prefix, m.command, m.pushName))
          } finally {
              conn.end()
          }
      }).on('error', (err) => {
          m.react('❌')
          m.reply(`❌ Koneksi nakaam!\n\n> IP ya Password ghalat hai.`)
      }).connect(connSettings)
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
