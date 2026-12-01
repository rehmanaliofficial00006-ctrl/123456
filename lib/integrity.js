// cr: Abdul MD
// =====================================================================
//  lib/integrity.js — penjaga auto join: memastikan lib/autojoin.js nahi tabdeel kiya gaya
//
//  Memakai SHA-256 (line ending dinormalkan, jadi aman se CRLF Windows/git).
//  Agar nahi cocok -> bot berhenti ke sath paigham jelas.
//
//  Note jujur: ye pagar, nahi hai brankas. JavaScript jo dibagikan terbuka tetap sakta hai diedit shakhs jo
//  chahte hain repot delete kar raha pengecekan ye. Ke liye perlindungan zyada kuat, obfuscate file (mis. javascript-obfuscator).
//
//  Developer: Abdul MD
// =====================================================================
'use strict'

const fs = require('fs')
const path = require('path')
const crypto = require('crypto')

const TARGET = path.join(__dirname, 'autojoin.js')
const EXPECTED = 'ea0a290e2f62325c88c13562229731107c587b0821a903e8b8c2224261a93d81'

const hashOf = () => crypto.createHash('sha256').update(fs.readFileSync(TARGET, 'utf8').replace(/\r\n?/g, '\n')).digest('hex')

function check() {
  let ok = false
  try {
    ok = hashOf() === EXPECTED
  } catch {}
  if (!ok) {
    console.log('\n[LOCK] lib/autojoin.js telah diubah / hilang. Auto join Saluran & Grup resmi dikunci dan tidak boleh diubah.')
    console.log('[LOCK] Pulihkan file aslinya lalu jalankan ulang bot.\n')
    process.exit(1)
  }
  return true
}

if (require.main === module) {
  if (process.argv.includes('--update')) {
    const self = fs.readFileSync(__filename, 'utf8').replace(/const EXPECTED = '[0-9a-f_A-Z]+'/, `const EXPECTED = '${hashOf()}'`)
    fs.writeFileSync(__filename, self)
    console.log('hash autojoin diperbarui:', hashOf())
  } else console.log(hashOf() === EXPECTED ? 'autojoin utuh' : 'autojoin BERUBAH')
}

module.exports = { check, hashOf }
