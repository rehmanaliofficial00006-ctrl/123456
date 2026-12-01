// cr: Abdul MD
// Katalog toko: category aur produk.

import { saveDB } from '../core/system.js'
import { storeDB, activeOrdersOf, cfg } from './merchant.js'

// ───────── category ─────────
export const CATS = {
    script: { emoji: '🍓', name: 'Script Bot', desc: 'Script bot WhatsApp siap istemal karein' },
    web:    { emoji: '🍅', name: 'Source Code Website', desc: 'Source code website siap deploy' },
    jasa:   { emoji: '🍋', name: 'Jasa Custom', desc: 'Pembuatan & perbaikan sesuai request' },
    lain:   { emoji: '✨', name: 'Lainnya', desc: 'Produk lain' }
}

export const catKey = (pr) => (CATS[pr?.cat] ? pr.cat : 'lain')
export const catOf = (pr) => CATS[catKey(pr)]

/** Cara produk dikirim ke pembeli setelah lunas. */
export function deliveryLabel(pr) {
    if (Array.isArray(pr?.stock)) return '⚡ Otomatis (dari stok)'
    if (pr?.file || pr?.url || pr?.deliver) return '⚡ Otomatis (langsung dikirim)'
    return '👤 Diproses owner'
}

// ───────── produk contoh ─────────
// Qeemat sirf contoh awal, tabdeel karein ke sath .editproduk. Isi pengiriman automatic diatur ke sath .setkirim.
export const DEFAULT_PRODUCTS = [
    { code: 'sc-haimiya', cat: 'script', name: 'Script Bot Haimiya', price: 150000, desc: 'Script bot WhatsApp multi device, feature lengkap (RPG, download, sticker, AI, group, store).' },
    { code: 'sc-selfbot', cat: 'script', name: 'Script Selfbot WhatsApp', price: 75000, desc: 'Script selfbot ringan ke liye akun pribadi.' },
    { code: 'sc-rpg', cat: 'script', name: 'Script Bot RPG', price: 100000, desc: 'Script bot fokus feature RPG, ekonomi, aur clan.' },
    { code: 'web-api', cat: 'web', name: 'Source Website REST API', price: 100000, desc: 'Source code website dokumentasi REST API (login, docs endpoint, profil, changelog).' },
    { code: 'web-toko', cat: 'web', name: 'Source Website Toko Digital', price: 85000, desc: 'Source code website toko produk digital ke sath katalog aur checkout.' },
    { code: 'web-porto', cat: 'web', name: 'Source Website Portofolio', price: 50000, desc: 'Source code website portofolio satu halaman, responsif.' },
    { code: 'jasa-bot', cat: 'jasa', name: 'Jasa Pembuatan Bot', price: 200000, desc: 'Bot WhatsApp sesuai kebutuhanmu. Detail dibahas lewat chat baad order.' },
    { code: 'jasa-web', cat: 'jasa', name: 'Jasa Pembuatan Website', price: 250000, desc: 'Website sesuai kebutuhanmu. Detail dibahas lewat chat baad order.' },
    { code: 'jasa-recode', cat: 'jasa', name: 'Jasa Recode & Fix Script', price: 50000, desc: 'Perbaikan error, penyesuaian feature, ya pindah base script.' }
]

/** Tambahkan produk contoh yang belum ada. Mengembalikan jumlah yang ditambahkan. */
export function seedProducts() {
    const d = storeDB()
    // Agar katalog ho chuka diatur lewat config.js (global.storeProducts), config itulah sumber produknya:
    // produk contoh nahi shamil kiya gaya dobara supaya produk jo ho chuka delete kiya gaya se config nahi muncul wapis.
    if (hasConfigProducts()) {
        d.seeded = true
        applyConfigProducts(true)
        return 0
    }
    let n = 0
    for (const def of DEFAULT_PRODUCTS) {
        if (d.products[def.code]) continue
        d.products[def.code] = { stock: null, ...def, src: 'seed', createdAt: Date.now() }
        n++
    }
    d.seeded = true
    if (n) saveDB(global.kdb)
    applyConfigProducts(true)
    return n
}

/** Isi katalog contoh otomatis satu kali, hanya kalau katalog masih kosong. Lalu terapkan global.storeProducts dari config.js. */
export function autoSeed() {
    const d = storeDB()
    if (!d.seeded && !Object.keys(d.products).length) seedProducts()
    else d.seeded = true
    applyConfigProducts()
}

// ───────── produk se config.js ─────────
// global.storeProducts = { kode: { name, qeemat, desc, cat, demo, deliver, file, url } }
// url  = link script (GitHub, Drive, MediaFire, link langsung, dll) → diambil automatic, dijadikan ZIP, bheja gaya baad lunas
// file = naam file di lib/store/script/ jo bheja gaya automatic sebagai dokumen baad lunas
// Nilai di config.js jeet gaye atas data tersimpan (termasuk nateeja .editproduk) har bot start / config berubah.
// Sirf field jo diisi jo tabdeel kiya gaya; stok nahi pernah disentuh ke liye produk jo ho chuka maujood hai.
const hasConfigProducts = () => !!global.storeProducts && typeof global.storeProducts === 'object' && Object.keys(global.storeProducts).length > 0
const DEFAULT_CODES = new Set(DEFAULT_PRODUCTS.map(x => x.code))
const CONFIG_FIELDS = ['name', 'price', 'desc', 'cat', 'demo', 'deliver', 'file', 'url']
const CONFIG_MIN_PRICE = 1000
let appliedSig = null

/** Terapkan global.storeProducts ke katalog. Mengembalikan jumlah produk yang diproses. */
export function applyConfigProducts(force = false) {
    const conf = global.storeProducts
    const sig = JSON.stringify(conf || {})
    if (!force && sig === appliedSig) return 0
    appliedSig = sig
    if (!conf || typeof conf !== 'object') return 0

    const d = storeDB()
    let n = 0
    for (const [codeRaw, def] of Object.entries(conf)) {
        const code = String(codeRaw).toLowerCase()
        if (!/^[a-z0-9-]+$/.test(code) || !def || typeof def !== 'object') {
            console.warn(`[STORE] global.storeProducts: kode "${codeRaw}" dilewati (kode zaroori hai huruf kecil/number/-)`)
            continue
        }

        let pr = d.products[code]
        if (!pr) {
            // produk naya lewat config wajib punya naam aur qeemat
            if (!def.name || !(Number(def.price) >= CONFIG_MIN_PRICE)) {
                console.warn(`[STORE] global.storeProducts: produk naya "${code}" butuh name aur qeemat (min ${CONFIG_MIN_PRICE})`)
                continue
            }
            pr = d.products[code] = { code, stock: Array.isArray(def.stock) ? [...def.stock] : null, src: 'config', createdAt: Date.now() }
        }

        if (!def.url && pr.src === 'config') delete pr.url // url delete kiya gaya se config → ikut hilang
        for (const f of CONFIG_FIELDS) {
            const v = def[f]
            if (v === undefined || v === null || v === '') continue
            if (f === 'price') {
                const price = Math.round(Number(v))
                if (!Number.isFinite(price) || price < CONFIG_MIN_PRICE) {
                    console.warn(`[STORE] global.storeProducts: qeemat "${code}" ghalat hai (min ${CONFIG_MIN_PRICE}), dilewati`)
                    continue
                }
                pr.price = price
            } else if (f === 'cat') {
                if (CATS[v]) pr.cat = v
                else console.warn(`[STORE] global.storeProducts: category "${v}" ke liye "${code}" nahi maujood hai (${Object.keys(CATS).join('/')})`)
            } else {
                pr[f] = String(v)
            }
        }
        n++
    }

    // Delete karein produk bawaan/config jo ho chuka nahi maujood hai di config.js (mis. sc-rpg).
    // Produk jo ditambah manual lewat .addproduk nahi disentuh, aur produk ke sath order on ditahan dulu.
    let pruned = 0
    for (const [code, pr] of Object.entries(d.products)) {
        if (Object.prototype.hasOwnProperty.call(conf, code)) continue
        const managed = pr.src === 'config' || pr.src === 'seed' || (pr.src === undefined && DEFAULT_CODES.has(code))
        if (!managed) continue
        // Order 'pending' jo ho chuka lewat limit waqt bayar dianggap basi (poller gateway sakta hai saja nahi jalan,
        // jadi statusnya nahi pernah jadi expired aur produk nahi pernah terhapus). Tandai expired, mat jadi penghalang.
        const c = cfg()
        const limit = (Number(c.ttlMin) + Number(c.graceMin)) * 60_000
        let live = 0
        for (const o of activeOrdersOf(code)) {
            if (o.createdAt && Date.now() - o.createdAt > limit) { o.status = 'expired'; continue }
            live++
        }
        if (live) {
            console.log(`[STORE] produk \"${code}\" ho chuka nahi maujood hai di config.js tapi abhi bhi punya ${live} order on, ditahan dulu`)
            continue
        }
        delete d.products[code]
        pruned++
        console.log(`[STORE] produk "${code}" delete kiya gaya kyunke ho chuka nahi maujood hai di global.storeProducts`)
    }
    if (n || pruned) saveDB(global.kdb)
    return n
}

export const productsOf = (key) => Object.values(storeDB().products).filter(pr => catKey(pr) === key)
