// cr: Abdul MD
// Hook sewa: check karein kedaluwarsa berkala (bahir niklein automatic agar sewamode ON) + mode tidur
const S = require("../../lib/adapter/sewa.js")
let timer = null

async function sweep(sock) {
  const now = Date.now()
  for (const [jid, g] of Object.entries(S.st.data.groups)) {
    const left = g.until - now
    if (left <= 0) {
      if (S.st.data.mode && !g.left) {
        g.left = true; S.st.save()
        await sock.sendMessage(jid, { text: '⏰ Masa sewa bot di group ye telah *berakhir*. Shukriya ho chuka memakai layanan! Hubungi owner ke liye memperpanjang.' }).catch(() => {})
        await new Promise((r) => setTimeout(r, 1500))
        await sock.groupLeave(jid).catch(() => {})
      }
    } else if (left < 3 * 86400000 && !g.warned) {
      g.warned = true; S.st.save()
      await sock.sendMessage(jid, { text: `⏳ Masa sewa bot di group ye tinggal *${S.days(left)} din*. Hubungi owner ke liye perpanjang.` }).catch(() => {})
    }
  }
}
module.exports = {
  name: 'haimiya-sewa-hook',
  hook: true,
  init: (sock) => { clearInterval(timer); timer = setInterval(() => sweep(sock).catch(() => {}), 30 * 60 * 1000); if (timer.unref) timer.unref(); setTimeout(() => sweep(sock).catch(() => {}), 20000) },
  passive: async ({ body, prefix, isOwner }) => !isOwner && S.sleeping() && body.startsWith(prefix)
}
