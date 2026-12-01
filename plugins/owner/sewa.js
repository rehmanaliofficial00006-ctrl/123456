// cr: Abdul MD
// Sewa bot per group + mode tidur bot + total user
const kit = require("../../lib/kit.js")
const { panel } = require("../../lib/uitext.js")
const S = require("../../lib/adapter/sewa.js")

const bad = (m) => Object.assign(new Error('arg'), { userMessage: m })
const fmtDate = (t) => new Date(t).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Jakarta' })
async function targetGroup(c) {
  const link = (c.args.find((a) => /chat\.whatsapp\.com\//.test(a)) || '').match(/chat\.whatsapp\.com\/([\w-]+)/)?.[1]
  if (link) { const info = await c.sock.groupGetInviteInfo(link); return { jid: info.id, name: info.subject } }
  const id = c.args.find((a) => /@g\.us$/.test(a)); if (id) return { jid: id, name: '' }
  if (c.isGroup) { const md = await c.sock.groupMetadata(c.from); return { jid: c.from, name: md.subject } }
  throw bad('Tulis link grup / ID grup, atau jalankan di dalam grup.')
}
const dayArg = (c) => { const n = parseInt(c.args.find((a) => /^\d{1,4}$/.test(a))); if (!n || n < 1) throw bad(`Tulis jumlah din. Misaal: ${c.prefix}${c.command} 30`); return n }

const specs = {
  sewa: { desc: 'Owner: sewakan bot ke group selama N din (di group, ya sertakan link/ID group)', usage: '<din> [link group]', example: '30', owner: true, args: true, run: async (c) => {
    const d = dayArg(c); const t = await targetGroup(c); const g = S.add(t.jid, d, t.name)
    return panel('SEWA BOT', [{ head: '🏷️ *GRUP*', lines: [t.name || t.jid, `Ditambah : ${d} hari`, `Berakhir : ${fmtDate(g.until)}`, `Sisa : ${S.days(S.left(g))} hari`] }])
  } },
  perpanjangsewa: { desc: 'Owner: perpanjang masa sewa group', usage: '<din> [link group]', example: '30', owner: true, args: true, run: async (c) => {
    const d = dayArg(c); const t = await targetGroup(c); if (!S.st.data.groups[t.jid]) throw bad('Grup ini belum pernah disewa. Pakai .sewa')
    const g = S.add(t.jid, d, t.name); return `✅ Sewa diperpanjang ${d} din.\nBerakhir: ${fmtDate(g.until)} (sisa ${S.days(S.left(g))} din)`
  } },
  delsewa: { desc: 'Owner: delete karein sewa suatu group', usage: '[link group]', owner: true, optional: true, run: async (c) => { const t = await targetGroup(c); delete S.st.data.groups[t.jid]; S.st.save(); return '🗑️ Data sewa grup dihapus.' } },
  listsewa: { desc: 'Owner: list sab group jo menyewa bot', owner: true, run: async () => {
    const all = Object.entries(S.st.data.groups).sort((a, b) => a[1].until - b[1].until)
    if (!all.length) return 'Belum ada grup yang menyewa.'
    return panel('DAFTAR SEWA', [{ head: `🏷️ *${all.length} Group*`, lines: all.map(([j, g]) => `${S.left(g) > 0 ? '🟢' : '🔴'} ${g.name || j} — ${S.left(g) > 0 ? `${S.days(S.left(g))} hari lagi` : 'kedaluwarsa'}`) }], { tip: `Mode bahir niklein automatic: ${S.st.data.mode ? 'ON' : 'OFF'} (.sewamode on/off)` })
  } },
  ceksewa: { desc: 'Check karein sisa masa sewa bot di group ye', group: true, run: async (c) => {
    const g = S.st.data.groups[c.from]; if (!g) return '📭 Grup ini tidak tercatat menyewa bot.'
    return S.left(g) > 0 ? `🟢 Sewa on sampai *${fmtDate(g.until)}*\nSisa ${S.days(S.left(g))} din.` : `🔴 Masa sewa berakhir ${fmtDate(g.until)}.`
  } },
  sewamode: { desc: 'Owner: bot automatic bahir niklein se group jo sewanya khatam (on/off)', usage: 'on|off', owner: true, optional: true, run: async (c) => {
    const v = (c.args[0] || '').toLowerCase(); if (!['on', 'off'].includes(v)) return `Mode bahir niklein automatic: *${S.st.data.mode ? 'ON' : 'OFF'}*\n${c.prefix}sewamode on / off`
    S.st.data.mode = v === 'on'; S.st.save(); return `✅ Mode sewa ${v === 'on' ? 'diaktifkan: grup yang sewanya habis akan ditinggalkan bot' : 'dimatikan'}.`
  } },
  sleepmode: { desc: 'Owner: bot "tidur" di jam tertentu (hanya owner dilayani). Contoh: on 22:00 06:00', usage: 'on <se> <sampai> | off', owner: true, optional: true, run: async (c) => {
    const s = S.st.data.sleep; const v = (c.args[0] || '').toLowerCase()
    if (v === 'off') { s.on = false; S.st.save(); return '☀️ Mode tidur dimatikan.' }
    if (v === 'on') {
      const ok = (t) => /^([01]?\d|2[0-3]):[0-5]\d$/.test(t || '')
      if (c.args[1] && (!ok(c.args[1]) || !ok(c.args[2]))) throw bad('Format jam HH:MM, contoh: .sleepmode on 22:00 06:00')
      if (c.args[1]) { s.from = c.args[1]; s.to = c.args[2] }
      s.on = true; S.st.save(); return `🌙 Mode tidur on ${s.from}–${s.to} WIB. Di ghanta wo bot sirf melayani owner.`
    }
    return `🌙 Mode tidur: *${s.on ? 'ON' : 'OFF'}* (${s.from}–${s.to} WIB)\n${c.prefix}sleepmode on 22:00 06:00 • ${c.prefix}sleepmode off`
  } },
  totaluser: { desc: 'Jumlah user terdaftar & total command bot', run: async (c) => {
    const n = Object.keys(JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'database', 'users.json'), 'utf8') || '{}')).length
    return panel('STATISTIK BOT', [{ head: '📊 *DATA*', lines: [`User terdaftar : ${n.toLocaleString('id-ID')}`, `Total command : ${(c.plugins || []).reduce((a, p) => a + (Array.isArray(p.command) ? p.command.length : 1), 0)}`, `Group menyewa : ${Object.keys(S.st.data.groups).length}`] }])
  } }
}
module.exports = kit.multi({ name: 'haimiya-sewa', category: 'owner', emoji: '🏷️', desc: 'Sewa bot per group, mode tidur, aadad-o-shumar user', specs, alias: { addsewa: 'sewa', extendsewa: 'perpanjangsewa', sleep: 'sleepmode', pengguna: 'totaluser', jumlahdatabase: 'totaluser' } })
