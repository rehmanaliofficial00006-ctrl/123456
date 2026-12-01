// cr: Abdul MD
// ───────── lib/games/ludo.js ─────────
// Ludo 2-4 pemain, 4 bidak per pemain. Zaroorat hai number 6 ke liye bahir niklein se kandang.
// Jalur 52 kotak. progres bidak: 0=kandang, 1..51=jalur, 52..56=jalan dakhil hon, 57=khatam.
// Dadu 6 / menangkap lawan / bidak sampai tujuan = sakta hai giliran izafi.

import { store, tag, send, addCoin, coinOf, fmt, rnd, num } from './common.js'

const COLORS = ['🔴', '🟢', '🟡', '🔵']
const SLOT = [0, 2, 1, 3] // posisi awal tiap kursi (2 pemain duduk berseberangan)
const DONE = 57
const abs = (seat, prog) => (SLOT[seat] * 13 + prog - 1) % 52
const safe = (a) => a % 13 === 0 || a % 13 === 8
const data = () => { const s = store('ludo'); s.games ||= {}; return s }

const legalMoves = (g, seat, roll) => {
    const out = []
    g.players[seat].t.forEach((p, i) => {
        if (p === DONE) return
        if (p === 0) { if (roll === 6) out.push(i) } else if (p + roll <= DONE) out.push(i)
    })
    return out
}

const render = (g) => {
    const lines = g.players.map((pl, seat) => {
        const t = pl.t.map(p => p === 0 ? '🏠' : p === DONE ? '✅' : p > 51 ? `🏁${p - 51}` : `#${abs(seat, p)}`).join('  ')
        return `${COLORS[seat]} ${tag(pl.id)}${g.started && g.turn === seat ? ' 👈' : ''}\n   [1] [2] [3] [4]\n   ${t}`
    })
    return lines.join('\n') + `\n\n#n = number kotak jalur (0-51) • 🏁 = jalan dakhil hon • ✅ = sampai`
}

export async function ludoRun(A, sub) {
    const { m, sender, reply } = A
    const P = A.prefix || '.'
    if (!m.isGroup) return reply('Command ye sirf sakta hai istemal hota hai di group.')
    const chat = m.chat
    const s = data()
    const g = s.games[chat]
    const say = (t, men) => send(A, t, men || (g ? g.players.map(p => p.id) : []))
    const seatOf = (jid) => g ? g.players.findIndex(p => p.id === jid) : -1
    const refund = () => { if (g.bet) for (const p of g.players) addCoin(p.id, g.bet) }

    if (sub === 'help' || sub === 'info') {
        return say(`🎲 *Ludo*\n\n• ${P}ludo [taruhan] — banayein permainan (opsional taruhan koin per pemain)\n• ${P}ludo-join — bergabung (2-4 pemain)\n• ${P}ludo-start — shuru karein\n• ${P}ludo-roll — kocok dadu waqt giliranmu\n• ${P}ludo-move <1-4> — jalankan bidak number tertentu\n• ${P}ludo-board — dekhein papan\n• ${P}ludo-stop — hentikan (host/admin)\n\nAturan: zaroorat hai *6* ke liye bahir niklein kandang. Dadu 6, menangkap lawan, ya bidak sampai tujuan = giliran izafi. 3x number 6 berturut-turut = giliran hangus. Kotak 0, 8, 13, 21, 26, 34, 39, 47 aman se tangkapan. Bidak zaroori hai pas dakhil hon ke tujuan (57). Pemenang membawa pulang sab taruhan.`, [])
    }

    if (sub === 'create') {
        if (g) return reply(`Ho chuka maujood hai permainan Ludo di group ye. Ketik *${P}ludo-join* ya *${P}ludo-board*.`)
        const bet = Math.max(0, num(A.args[0], 0))
        if (bet && coinOf(sender) < bet) return reply(`Koinmu kurang ke liye taruhan ${fmt(bet)}.`)
        if (bet) addCoin(sender, -bet)
        s.games[chat] = { host: sender, bet, players: [{ id: sender, t: [0, 0, 0, 0] }], started: false, turn: 0, roll: null, sixes: 0 }
        return say(`🎲 *Ludo* banaya gaya oleh ${tag(sender)}${bet ? ` • taruhan ${fmt(bet)} koin/pemain` : ''}\nKetik *${P}ludo-join* ke liye bergabung (maks 4). Shuru karein ke sath *${P}ludo-start*.`, [sender])
    }

    if (!g) return reply(`Abhi nahi maujood hai permainan Ludo. Ketik *${P}ludo* ke liye bana raha.`)
    const me = seatOf(sender)

    switch (sub) {
        case 'join': {
            if (g.started) return reply('Permainan ho chuka berjalan.')
            if (me >= 0) return reply('Aap ho chuka bergabung.')
            if (g.players.length >= 4) return reply('Pemain ho chuka bhara hua (4).')
            if (g.bet) { if (coinOf(sender) < g.bet) return reply(`Koinmu kurang ke liye taruhan ${fmt(g.bet)}.`); addCoin(sender, -g.bet) }
            g.players.push({ id: sender, t: [0, 0, 0, 0] })
            return say(`✅ ${tag(sender)} bergabung sebagai ${COLORS[g.players.length - 1]} (${g.players.length}/4)`)
        }
        case 'start': {
            if (g.started) return reply('Permainan ho chuka dimulai.')
            if (sender !== g.host && !A.isAdmins && !A.isOwner) return reply('Sirf host/admin jo sakta hai memulai.')
            if (g.players.length < 2) return reply('Minimal 2 pemain.')
            g.started = true; g.turn = 0; g.roll = null; g.sixes = 0
            return say(`🎲 Ludo dimulai!\n\n${render(g)}\n\nGiliran ${tag(g.players[0].id)} — ketik *${P}ludo-roll*`)
        }
        case 'board':
            return say(`🎲 *Ludo*${g.bet ? ` • pot ${fmt(g.bet * g.players.length)} koin` : ''}\n\n${render(g)}${g.started ? `\n\nGiliran ${tag(g.players[g.turn].id)}${g.roll ? ` (dadu ${g.roll}, chunein bidak: ${P}ludo-move <number>)` : ''}` : ''}`)
        case 'stop': {
            if (sender !== g.host && !A.isAdmins && !A.isOwner) return reply('Sirf host/admin jo sakta hai menghentikan.')
            refund(); delete s.games[chat]
            return say(`🛑 Ludo dihentikan.${g.bet ? ' Taruhan dikembalikan.' : ''}`)
        }
    }

    if (!g.started) return reply(`Permainan abhi nahi dimulai. Host ketik *${P}ludo-start*.`)
    if (me !== g.turn) return reply(`Abhi giliran ${tag(g.players[g.turn].id)}.`)
    const seat = g.turn
    const nextTurn = () => { g.turn = (g.turn + 1) % g.players.length; g.roll = null; g.sixes = 0 }

    const doMove = async (idx) => {
        const pl = g.players[seat]
        const roll = g.roll
        let note = ''
        let bonus = roll === 6
        pl.t[idx] = pl.t[idx] === 0 ? 1 : pl.t[idx] + roll
        const p = pl.t[idx]
        if (p === DONE) { note += `\n🎉 Bidak ${idx + 1} sampai tujuan!`; bonus = true }
        else if (p <= 51) {
            const a = abs(seat, p)
            if (!safe(a)) {
                g.players.forEach((o, os) => {
                    if (os === seat) return
                    o.t.forEach((q, qi) => {
                        if (q > 0 && q <= 51 && abs(os, q) === a) { o.t[qi] = 0; note += `\n💥 Bidak ${tag(o.id)} ditangkap & wapis ke kandang!`; bonus = true }
                    })
                })
            }
        }
        if (pl.t.every(x => x === DONE)) {
            const pot = g.bet * g.players.length
            if (pot) addCoin(pl.id, pot)
            delete s.games[chat]
            return say(`🏆 ${tag(pl.id)} (${COLORS[seat]}) Jeet gaye Ludo!${pot ? `\n🎁 Hadiah ${fmt(pot)} koin` : ''}`, [pl.id])
        }
        g.roll = null
        if (bonus && g.sixes < 3) {
            return say(`🎲 ${tag(pl.id)} jalan ${roll} (bidak ${idx + 1}).${note}\n➕ Giliran izafi! Ketik *${P}ludo-roll*`)
        }
        nextTurn()
        return say(`🎲 ${tag(pl.id)} jalan ${roll} (bidak ${idx + 1}).${note}\n\n${render(g)}\n\nGiliran ${tag(g.players[g.turn].id)} — *${P}ludo-roll*`)
    }

    if (sub === 'roll') {
        if (g.roll) return reply(`Aap ho chuka melempar dadu (${g.roll}). Chunein bidak: *${P}ludo-move <1-4>*`)
        const roll = rnd(1, 6)
        g.roll = roll
        g.sixes = roll === 6 ? g.sixes + 1 : 0
        if (g.sixes >= 3) {
            nextTurn()
            return say(`🎲 ${tag(sender)} sakta hai 6 tiga kali berturut-turut — giliran hangus!\nGiliran ${tag(g.players[g.turn].id)} — *${P}ludo-roll*`)
        }
        const opts = legalMoves(g, seat, roll)
        if (!opts.length) {
            nextTurn()
            return say(`🎲 ${tag(sender)} sakta hai *${roll}* — nahi maujood hai bidak jo sakta hai jalan.\nGiliran ${tag(g.players[g.turn].id)} — *${P}ludo-roll*`)
        }
        if (opts.length === 1) { await say(`🎲 ${tag(sender)} sakta hai *${roll}*. Sirf 1 langkah mungkin, automatic dijalankan.`); return doMove(opts[0]) }
        return say(`🎲 ${tag(sender)} sakta hai *${roll}*! Chunein bidak: ${opts.map(i => i + 1).join(', ')}\nKetik *${P}ludo-move <number>*`)
    }

    if (sub === 'move') {
        if (!g.roll) return reply(`Lempar dadu dulu: *${P}ludo-roll*`)
        const idx = num(A.args[0]) - 1
        if (!legalMoves(g, seat, g.roll).includes(idx)) return reply(`Bidak wo nahi sakta hai jalan. Pilihan: ${legalMoves(g, seat, g.roll).map(i => i + 1).join(', ')}`)
        return doMove(idx)
    }

    return reply(`Command nahi dikenal. Ketik *${P}ludo-help*.`)
}
