// cr: Abdul MD
// panel/uninstalltema — satu file: metadata + kode feature (gabungan se engine8/plugins/panel/uninstalltema.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "uinstalltema",
  "command": [
    "uinstalltema",
    "uninstalltema",
    "removetema",
    "hapustema"
  ],
  "category": "panel",
  "desc": "Uninstall tema Pterodactyl via SSH",
  "usage": ".uinstalltema <ip>|<password>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 60,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/panel").split('\\').join('/')
module.exports = __hm.plugin("panel/uninstalltema", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/uninstalltema.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { "ssh2Client": Client } = require("../../lib/ext/src/lib/haimiya-lazy.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  const pluginConfig = {
      name: ['uinstalltema', 'uninstalltema', 'removetema', 'hapustema'],
      alias: [],
      category: 'panel',
      description: 'Uninstall tema Pterodactyl via SSH',
      usage: '.uinstalltema <ip>|<password>',
      example: '.uinstalltema 192.168.1.1|secretpass',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 60,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m) {
      const text = m.text?.trim()
      
      if (!text) {
          return m.reply(
              `╭┈┈⬡「 🗑️ *ᴜɴɪɴsᴛᴀʟʟ ᴛᴇᴍᴀ* 」
  ┃ ㊗ ᴜsᴀɢᴇ: \`${m.prefix}uinstalltema <ip>|<password>\`
  ╰┈┈⬡
  
  > \`Misaal: ${m.prefix}uinstalltema 192.168.1.1|secretpass\``
          )
      }
      
      const parts = text.split('|')
      if (parts.length < 2) {
          return m.reply(`❌ Format ghalat hai! Istemal karein: \`ip|password\``)
      }
      
      const ipvps = parts[0].trim()
      const passwd = parts[1].trim()
      
      global.installtema = { vps: ipvps, pwvps: passwd }
      
      const connSettings = {
          host: ipvps,
          port: 22,
          username: 'root',
          password: passwd
      }
      
      const command = `bash <(curl -s https://raw.githubusercontent.com/veryLinh/Theme-Autoinstaller/main/install.sh)`
      const ress = new Client()
      
      m.react('🕕')
      await m.reply(`🕕 *ᴍᴇᴍᴘʀᴏsᴇs ᴜɴɪɴsᴛᴀʟʟ ᴛᴇᴍᴀ...*\n\n> Intezar karein 1-10 minute hingga proses khatam`)
      
      ress.on('ready', () => {
          ress.exec(command, (err, stream) => {
              if (err) {
                  m.react('☢')
                  return m.reply(te(m.prefix, m.command, m.pushName))
              }
              
              stream.on('close', async () => {
                  m.react('✅')
                  await m.reply(
                      `╭┈┈⬡「 ✅ *ᴜɴɪɴsᴛᴀʟʟ ᴛᴇᴍᴀ* 」
  ┃ ㊗ sᴛᴀᴛᴜs: *Kamyab*
  ┃ ㊗ ɪᴘ: ${ipvps}
  ╰┈┈⬡
  
  > _Tema kamyab diuninstall!_`
                  )
                  ress.end()
              }).on('data', (data) => {
                  console.log('[UninstallTema]', data.toString())
                  stream.write('skyzodev\n')
                  stream.write('2\n')
                  stream.write('y\n')
                  stream.write('x\n')
              }).stderr.on('data', (data) => {
                  console.log('[UninstallTema STDERR]', data.toString())
              })
          })
      }).on('error', (err) => {
          console.log('[SSH Error]', err)
          m.react('❌')
          m.reply(`❌ Koneksi nakaam!\n\n> IP ya Password ghalat hai.`)
      }).connect(connSettings)
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
