// cr: Abdul MD
// store/produkcard — satu file: metadata + kode feature (gabungan se engine8/plugins/store/produkcard.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "produkcard",
  "command": [
    "produkcard",
    "katalogcard",
    "showproduk"
  ],
  "category": "store",
  "desc": "🛍️ Tampilkan produk sebagai kartu native WhatsApp (productMessage) lengkap dengan tombol beli",
  "usage": ".produkcard <nomor> | .produkcard all",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/store").split('\\').join('/')
module.exports = __hm.plugin("store/produkcard", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/produkcard.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e8.js");
  const config = __hmDef(require("../../lib/ext/config.e8.js"));
  
  const pluginConfig = {
    name: "produkcard",
    alias: ["katalogcard", "showproduk"],
    category: "store",
    description: "🛍️ Dikhayein produk sebagai kartu native WhatsApp (productMessage) lengkap ke sath tombol khareedein",
    usage: ".produkcard <number> | .produkcard all",
    example: ".produkcard 1",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  function formatPrice(n) {
    return "Rp " + n.toLocaleString("id-ID");
  }
  
  async function sendProductCard(sock, jid, quoted, product, index, prefix) {
    const storeUrl = config.website || "https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d";
    const typeLabel = (product.type || "digital") === "digital" ? "🔑 Digital" : "📦 Fisik";
  
    const stockOk =
      product.type === "digital"
        ? product.stockItems?.length > 0 || product.stock === -1
        : product.stock > 0 || product.stock === -1;
  
    const body =
      `${typeLabel}\n` +
      (product.description ? `${product.description}\n\n` : "\n") +
      (stockOk ? "✅ Stok tersedia" : "❌ Stok habis");
  
    const messagePayload = {
      productMessage: {
        title: product.name,
        description: product.description || product.name,
        productId: product.id,
        retailerId: "Abdul MD",
        url: storeUrl,
        priceAmount1000: product.price,
        currencyCode: "IDR",
        body,
        footer: config.bot?.name || "Abdul MD",
        buttons: [
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🛒 Beli Sekarang",
              id: `${prefix}beli ${index}`,
            }),
          },
        ],
      },
    };
  
    if (product.image) {
      messagePayload.productMessage.thumbnail = { url: product.image };
    }
  
    await sock.sendMessage(jid, messagePayload, { quoted });
  }
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const products = db.setting("storeProducts") || [];
  
    if (products.length === 0) {
      return m.reply(
        `🏪 *Produk Abhi nahi Tersedia*\n\nBelum maujood hai produk jo shamil kiya gaya admin 😔`,
      );
    }
  
    const arg = m.args[0]?.toLowerCase();
  
    if (!arg || arg === "all") {
      await m.react("🕐");
      for (let i = 0; i < products.length; i++) {
        try {
          await sendProductCard(sock, m.chat, m, products[i], i + 1, m.prefix);
        } catch (e) {
          console.error(`[ProdukCard] Nakaam bhejein produk #${i + 1}:`, e.message);
        }
        await new Promise((r) => setTimeout(r, 400));
      }
      await m.react("✅");
      return;
    }
  
    const index = parseInt(arg);
    if (isNaN(index) || index < 1 || index > products.length) {
      return m.reply(
        `❌ Number produk ghalat hai.\n\n` +
          `Istemal karein \`${m.prefix}listproduk\` banayein dekhein number produk, lalu:\n` +
          `\`${m.prefix}produkcard <number>\``,
      );
    }
  
    const product = products[index - 1];
    await m.react("🕐");
  
    try {
      await sendProductCard(sock, m.chat, m, product, index, m.prefix);
      await m.react("✅");
    } catch (e) {
      await m.react("❌");
      await m.reply(`❌ Nakaam bhejein kartu produk.\n\nAlasan: ${e.message}`);
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
