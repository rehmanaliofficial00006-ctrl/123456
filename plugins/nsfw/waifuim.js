// cr: Abdul MD
// Brand New HD Anime NSFW Command (waifu.im)
'use strict'
const axios = require('axios')

const TAGS = ['hentai', 'ecchi', 'milf', 'ass', 'oral', 'paizuri', 'ero']

module.exports = {
  name: 'waifuim',
  command: ['waifuim', 'hentaitag'],
  category: 'nsfw',
  emoji: '🔞',
  desc: 'Tag ke sath HD Anime NSFW art mangwayein (hentai, ecchi, milf, ass, oral, paizuri, ero)',
  usage: '[tag]',
  run: async ({ sock, from, msg, isGroup, isOwner, args, reply }) => {
    const nsfw = require('../../lib/nsfw.js')
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const reqTag = (args[0] || '').toLowerCase()
    const tag = TAGS.includes(reqTag) ? reqTag : TAGS[Math.floor(Math.random() * TAGS.length)]
    try {
      const r = await axios.get(`https://api.waifu.im/search?is_nsfw=true&included_tags=${tag}`, { timeout: 15000 })
      const url = r.data?.images?.[0]?.url
      if (!url) throw new Error('Image nahi mili')
      const img = await axios.get(url, { responseType: 'arraybuffer', timeout: 20000 })
      await sock.sendMessage(from, {
        image: Buffer.from(img.data),
        caption: `🔞 *Abdul MD HD NSFW*\n▸ Tag: *${tag.toUpperCase()}*\n_Available: ${TAGS.join(', ')}_`
      }, { quoted: msg })
    } catch (e) {
      return reply('❌ HD NSFW image load karne mein masla aa gaya, dobara koshish karein.')
    }
  }
}
