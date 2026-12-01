// cr: Abdul MD
// ───────── lib/games/undercover.js ─────────
// Undercover (3-12 pemain). Sab pemain sakta hai kata lewat DM. Warga sakta hai kata A,
// undercover sakta hai kata B (mirip). Bergiliran beri 1 petunjuk, lalu voting siapa undercover.
// Warga jeet gaye agar sab undercover tersingkir; undercover jeet gaye agar tersisa ≤ 2 pemain.

import { store, tag, send, sendTo, addCoin, num, shuffle, pickRandom } from './common.js'

const REWARD = 150
const data = () => { const s = store('undercover'); s.games ||= {}; return s }

export const WORDS = [
    ['Kopi', 'Teh'], ['Bakso', 'Mie Ayam'], ['Motor', 'Sepeda'], ['Sepatu', 'Sandal'], ['Pantai', 'Kolam Renang'],
    ['Dokter', 'Perawat'], ['Guru', 'Dosen'], ['Nasi Goreng', 'Mie Goreng'], ['WhatsApp', 'Telegram'], ['Mobil', 'Bus'],
    ['Kucing', 'Harimau'], ['Pisang', 'Mangga'], ['Hujan', 'Embun'], ['Sungai', 'Danau'], ['Gitar', 'Ukulele'],
    ['Pesawat', 'Helikopter'], ['Sekolah', 'Kampus'], ['Susu', 'Yogurt'], ['Es Krim', 'Es Batu'], ['Kursi', 'Sofa'],
    ['Handphone', 'Tablet'], ['Rendang', 'Semur'], ['Batik', 'Songket'], ['Gunung', 'Bukit'], ['Roti', 'Kue'],
    ['Polisi', 'Satpam'], ['Pizza', 'Burger'], ['Sabun', 'Shampoo'], ['Kamera', 'Cermin'], ['Bioskop', 'Teater'],
    ['Ayam', 'Bebek'], ['Jam Tangan', 'Gelang'], ['Laptop', 'Komputer'], ['Payung', 'Jas Hujan'], ['Apel', 'Jeruk']
]

export const roleCount = (n) => (n >= 7 ? 2 : 1)

const alive = (g) => g.players.filter(p => p.alive)
const list = (g) => g.players.map((p, i) => `${i + 1}. ${tag(p.id)}${p.alive ? '' : ' ☠️'}`).join('\n')

export async function undercoverRun(A, sub) {
    const { m, sender, reply } = A
    const P = A.prefix || '.'
    const s = data()

    if (sub === 'word') {
        const entry = Object.values(s.games).find(gg => gg.started && gg.players.some(p => p.id === sender))
        if (!entry) return reply('Aap nahi ho raha ikut permainan Undercover.')
        const me = entry.players.find(p => p.id === sender)
        return reply(`🕵️ Katamu: *${me.word}*`)
    }
    if (!m.isGroup) return reply('Command ye sirf sakta hai istemal hota hai di group (kecuali undercover-word).')
    const chat = m.chat
    const g = s.games[chat]
    const say = (t, men) => send(A, t, men || (g ? g.players.map(p => p.id) : []))
    const isHost = () => g && (sender === g.host || A.isAdmins || A.isOwner)

    if (sub === 'help') return say(`🕵️ *Undercover*\n\n• ${P}undercover — banayein permainan (3-12 pemain)\n• ${P}undercover-join — bergabung\n• ${P}undercover-start — shuru karein (host)\n• ${P}undercover-hint <kata> — beri petunjuk waqt gilirannya (maks 3 kata)\n• ${P}undercover-vote <number> — voting\n• ${P}undercover-word — bhejein ulang katamu via DM\n• ${P}undercover-status — status & petunjuk\n• ${P}undercover-stop\n\nSemua sakta hai kata lewat DM. Mayoritas sakta hai kata jo sama, tapi maujood hai ${'1-2'} *undercover* ke sath kata jo MIRIP. Beri petunjuk baghair menyebut katamu langsung, lalu vote siapa jo paling mencurigakan. Mat sampai ketahuan agar aap undercover!`, [])

    if (sub === 'create') {
        if (g) return reply(`Ho chuka maujood hai permainan. Ketik *${P}undercover-join*.`)
        s.games[chat] = { host: sender, players: [{ id: sender, alive: true, word: '', under: false }], started: false, phase: 'lobby', round: 1, turn: 0, hints: [], votes: {} }
        return say(`🕵️ *Undercover* banaya gaya oleh ${tag(sender)}\nKetik *${P}undercover-join* (min 3, maks 12), lalu host *${P}undercover-start*.`, [sender])
    }
    if (!g) return reply(`Abhi nahi maujood hai permainan. Ketik *${P}undercover*.`)
    const idx = g.players.findIndex(p => p.id === sender)

    const nextSpeaker = () => {
        for (let i = g.turn; i < g.players.length; i++) if (g.players[i].alive) { g.turn = i; return i }
        return -1
    }
    const startRound = async () => {
        g.phase = 'hint'; g.turn = 0; g.hints = []; g.votes = {}
        const i = nextSpeaker()
        return say(`🔁 *Ronde ${g.round}* — pemain hidup:\n${list(g)}\n\nGiliran memberi petunjuk: ${tag(g.players[i].id)} → *${P}undercover-hint <kata>*`)
    }
    const end = async (winner) => {
        const winners = g.players.filter(p => p.under === (winner === 'under'))
        winners.forEach(p => addCoin(p.id, REWARD))
        delete s.games[chat]
        const [a, b] = g.words
        return say(`🏁 *Undercover khatam!* ${winner === 'under' ? '🕵️ UNDERCOVER menang!' : '🎉 WARGA menang!'}\nKata warga: *${a}* • kata undercover: *${b}*\n\n${g.players.map(p => `${p.under ? '🕵️' : '👤'} ${tag(p.id)} (${p.word})${p.alive ? '' : ' ☠️'}`).join('\n')}\n\n🎁 Pemenang +${REWARD} koin`)
    }
    const resolveVote = async () => {
        const c = {}
        for (const t of Object.values(g.votes)) c[t] = (c[t] || 0) + 1
        const top = Math.max(0, ...Object.values(c))
        const lead = Object.entries(c).filter(([, n]) => n === top).map(([t]) => +t)
        let text = '⚖️ *Hasil voting*\n' + Object.entries(c).map(([t, n]) => `${tag(g.players[t].id)}: ${n}`).join('\n') + '\n\n'
        if (lead.length !== 1) {
            text += 'Seri! Tidak ada yang tersingkir.'
            g.round++
            await say(text)
            return startRound()
        }
        const out = g.players[lead[0]]; out.alive = false
        text += `${tag(out.id)} tersingkir — dia ${out.under ? '🕵️ *UNDERCOVER*' : '👤 *warga*'} (kata: ${out.word}).`
        await say(text)
        if (!g.players.some(p => p.alive && p.under)) return end('civil')
        if (alive(g).length <= 2) return end('under')
        g.round++
        return startRound()
    }

    switch (sub) {
        case 'join': {
            if (g.started) return reply('Permainan ho chuka berjalan.')
            if (idx >= 0) return reply('Aap ho chuka bergabung.')
            if (g.players.length >= 12) return reply('Pemain bhara hua.')
            g.players.push({ id: sender, alive: true, word: '', under: false })
            return say(`✅ ${tag(sender)} bergabung (${g.players.length} pemain)`)
        }
        case 'start': {
            if (g.started) return reply('Ho chuka dimulai.')
            if (!isHost()) return reply('Sirf host/admin jo sakta hai memulai.')
            if (g.players.length < 3) return reply('Minimal 3 pemain.')
            const pair = shuffle([...pickRandom(WORDS)])
            const [civ, und] = pair
            g.words = [civ, und]
            const unders = new Set(shuffle(g.players.map((_, i) => i)).slice(0, roleCount(g.players.length)))
            g.players.forEach((p, i) => { p.under = unders.has(i); p.word = p.under ? und : civ; p.alive = true })
            g.started = true
            const failed = []
            for (const p of g.players) if (!(await sendTo(A, p.id, `🕵️ *Undercover* — katamu: *${p.word}*\nJangan beritahu siapa pun! Beri petunjuk di group waqt gilirannya.`))) failed.push(p.id)
            await say(`🕵️ *Undercover dimulai!* ${g.players.length} pemain, ${unders.size} undercover.\nKata ho chuka bheja gaya lewat chat pribadi.${failed.length ? `\n⚠️ Gagal DM: ${failed.map(tag).join(', ')} — chat bot lalu ketik *${P}undercover-word* di chat pribadi.` : ''}`)
            return startRound()
        }
        case 'status': {
            if (!g.started) return say(`Pemain (${g.players.length}):\n${list(g)}`)
            return say(`Ronde ${g.round} • fase ${g.phase === 'hint' ? 'petunjuk' : 'voting'}\n${list(g)}\n\nPetunjuk:\n${g.hints.map(h => `• ${tag(h.id)}: ${h.text}`).join('\n') || '(abhi nahi maujood hai)'}`)
        }
        case 'hint': {
            if (!g.started || g.phase !== 'hint') return reply('Abhi nahi hai fase petunjuk.')
            const i = nextSpeaker()
            if (idx !== i) return reply(`Abhi giliran ${tag(g.players[i].id)}.`)
            const text = A.args.join(' ').trim()
            if (!text || A.args.length > 3) return reply('Beri petunjuk 1-3 kata.')
            if (text.toLowerCase() === g.players[idx].word.toLowerCase()) return reply('Mat sebut katamu langsung!')
            g.hints.push({ id: sender, text })
            g.turn = i + 1
            const nx = nextSpeaker()
            if (nx === -1) {
                g.phase = 'vote'
                return say(`💬 Petunjuk ronde ${g.round}:\n${g.hints.map(h => `• ${tag(h.id)}: *${h.text}*`).join('\n')}\n\n🗳️ Saatnya voting! *${P}undercover-vote <number>*\n${list(g)}`)
            }
            return say(`✅ ${tag(sender)}: *${text}*\nGiliran ${tag(g.players[nx].id)} → *${P}undercover-hint <kata>*`)
        }
        case 'vote': {
            if (!g.started || g.phase !== 'vote') return reply('Abhi nahi hai fase voting.')
            if (idx < 0 || !g.players[idx].alive) return reply('Aap nahi sakta hai voting.')
            const n = num(A.args[0]) - 1
            if (!(n >= 0 && n < g.players.length) || !g.players[n].alive) return reply(`Number ghalat hai:\n${list(g)}`)
            if (n === idx) return reply('Nahi sakta hai memilih dirimu sendiri.')
            g.votes[idx] = n
            const count = Object.keys(g.votes).length
            await say(`🗳️ ${tag(sender)} ho chuka memilih (${count}/${alive(g).length})`)
            if (count >= alive(g).length) return resolveVote()
            return null
        }
        case 'stop': {
            if (!isHost()) return reply('Sirf host/admin jo sakta hai menghentikan.')
            delete s.games[chat]
            return say('🛑 Undercover dihentikan.')
        }
    }
    return reply(`Command nahi dikenal. Ketik *${P}undercover-help*.`)
}
