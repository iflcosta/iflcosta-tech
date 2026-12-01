// Vercel Serverless Function — IF TECH // RADAR SNIPER (POST /api/sniper-scan)
// Zero external dependencies (Node 20+ native fetch).
// Protected by Supabase Auth JWT (from iflcosta.tech/app) or SNIPER_CRON_SECRET (for 09h30 cron).

const SUPABASE_URL = process.env.SUPABASE_URL || "https://togrnwxazuweuihlaljo.supabase.co";
const SUPABASE_ANON_KEY =
  process.env.SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRvZ3Jud3hhenV3ZXVpaGxhbGpvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkyNDYxMTMsImV4cCI6MjA5NDgyMjExM30.EH7EslfRQRoCbdbKxK0A07DZQ0Ich05KoRD1hddJA34";

const SUPERBID_API = "https://offer-query.superbid.net/offers/";
const AUCTION_COMMISSION_RATE = 0.05;
const DEFAULT_ADMIN_FEE_RATE = 0.05;
const DEFAULT_RISK_BUFFER_RATE = 0.15;
const DEFAULT_TARGET_MARGIN_RATE = 0.30;
const MIN_ALERT_NET_PROFIT_BRL = 350.0;
const PACKAGING_PER_UNIT_BRL = 35.0;

const DEFAULT_IT_KEYWORDS = [
  "notebook",
  "thinkpad",
  "latitude",
  "elitebook",
  "macbook",
  "optiplex",
  "thinkcentre",
  "mini pc",
  "zebra",
  "monitor dell",
];

const BENCHMARKS = [
  { model_key: "thinkpad_t480_i5_8", category: "notebook", display_name: "Lenovo ThinkPad T480 (i5 8ª)", resale_conservative: 1150, aliases: ["thinkpad t480", "lenovo t480", "t480"] },
  { model_key: "thinkpad_t490_i5_8", category: "notebook", display_name: "Lenovo ThinkPad T490 (i5 8ª)", resale_conservative: 1300, aliases: ["thinkpad t490", "lenovo t490", "t490"] },
  { model_key: "thinkpad_t14_g1_i5_10", category: "notebook", display_name: "Lenovo ThinkPad T14 Gen 1 (i5 10ª)", resale_conservative: 1650, aliases: ["thinkpad t14 gen 1", "thinkpad t14 g1", "t14 10", "t14 i5 10"] },
  { model_key: "thinkpad_t14_g2_i5_11", category: "notebook", display_name: "Lenovo ThinkPad T14 Gen 2 (i5 11ª)", resale_conservative: 1950, aliases: ["thinkpad t14 gen 2", "thinkpad t14 g2", "t14 11", "t14 i5 11", "thinkpad t14"] },
  { model_key: "thinkpad_l14_i5_11", category: "notebook", display_name: "Lenovo ThinkPad L14 (i5 10ª/11ª)", resale_conservative: 1550, aliases: ["thinkpad l14", "lenovo l14", "l14"] },
  { model_key: "thinkpad_e14_i5", category: "notebook", display_name: "Lenovo ThinkPad E14 (i5/Ryzen 5)", resale_conservative: 1600, aliases: ["thinkpad e14", "lenovo e14"] },
  { model_key: "dell_latitude_5400_i5_8", category: "notebook", display_name: "Dell Latitude 5400 (i5 8ª)", resale_conservative: 1100, aliases: ["latitude 5400", "dell 5400", "5400"] },
  { model_key: "dell_latitude_5410_i5_10", category: "notebook", display_name: "Dell Latitude 5410 (i5 10ª)", resale_conservative: 1450, aliases: ["latitude 5410", "dell 5410", "5410"] },
  { model_key: "dell_latitude_5420_i5_11", category: "notebook", display_name: "Dell Latitude 5420 (i5 11ª)", resale_conservative: 1800, aliases: ["latitude 5420", "dell 5420", "5420"] },
  { model_key: "dell_latitude_5430_i5_12", category: "notebook", display_name: "Dell Latitude 5430 (i5 12ª)", resale_conservative: 2200, aliases: ["latitude 5430", "dell 5430", "5430"] },
  { model_key: "dell_latitude_7420_i5_11", category: "notebook", display_name: "Dell Latitude 7420 (i5/i7 11ª)", resale_conservative: 2050, aliases: ["latitude 7420", "dell 7420", "7420"] },
  { model_key: "dell_latitude_3420_i5_11", category: "notebook", display_name: "Dell Latitude 3420 (i5 11ª)", resale_conservative: 1500, aliases: ["latitude 3420", "dell 3420", "3420"] },
  { model_key: "dell_vostro_3400_3510_i5", category: "notebook", display_name: "Dell Vostro/Inspiron 3400/3501/3510 (i5)", resale_conservative: 1350, aliases: ["vostro 3400", "vostro 3510", "vostro 3520", "inspiron 3501", "inspiron 3511", "dell 3501", "dell 3510", "dell 3511", "3501/3510", "3501/3511"] },
  { model_key: "dell_inspiron_3583_i5", category: "notebook", display_name: "Dell Inspiron 3583 (i5 8ª)", resale_conservative: 1100, aliases: ["inspiron 3583", "dell 3583", "3583 i5"] },
  { model_key: "dell_latitude_5480_old", category: "notebook", display_name: "Dell Latitude 5480/3480 (6ª/7ª Ger)", resale_conservative: 700, aliases: ["latitude 5480", "dell 5480", "latitude 3480", "dell 3480"] },
  { model_key: "hp_probook_440_g8_i5_11", category: "notebook", display_name: "HP ProBook 440 G8 (i5 11ª)", resale_conservative: 1700, aliases: ["probook 440 g8", "hp 440 g8", "440 g8"] },
  { model_key: "hp_elitebook_840_g8_i5_11", category: "notebook", display_name: "HP EliteBook 840 G8 (i5 11ª)", resale_conservative: 1950, aliases: ["elitebook 840 g8", "hp 840 g8", "840 g8"] },
  { model_key: "macbook_air_m1", category: "notebook", display_name: "Apple MacBook Air M1", resale_conservative: 3400, aliases: ["macbook air m1", "macbook m1", "a2337"] },
  { model_key: "macbook_air_m2", category: "notebook", display_name: "Apple MacBook Air M2", resale_conservative: 4400, aliases: ["macbook air m2", "macbook m2", "a2681"] },
  { model_key: "minipc_thinkcentre_m720q_i5", category: "mini_pc", display_name: "Lenovo ThinkCentre M720q/M70q Tiny", resale_conservative: 850, aliases: ["thinkcentre m720q", "m720q", "m70q", "lenovo tiny"] },
  { model_key: "minipc_optiplex_3080_micro_i5", category: "mini_pc", display_name: "Dell OptiPlex 3080/3090 Micro", resale_conservative: 1000, aliases: ["optiplex 3080 micro", "optiplex 3090 micro", "optiplex 3070 micro", "optiplex micro"] },
  { model_key: "dell_optiplex_micro_generic", category: "mini_pc", display_name: "Dell OptiPlex Corporativo", resale_conservative: 800, aliases: ["optiplex 3060", "optiplex 3070", "optiplex 5070", "optiplex 5080", "optiplex 7070", "optiplex 7080"] },
  { model_key: "minipc_hp_prodesk_600_g5_mini", category: "mini_pc", display_name: "HP ProDesk 600 G5/G6 Mini", resale_conservative: 900, aliases: ["prodesk 600 g5", "prodesk 600 g6", "prodesk 400 g6", "elitedesk 800 g5"] },
  { model_key: "monitor_dell_p2422h", category: "monitor", display_name: "Monitor Dell 24\" IPS Full HD", resale_conservative: 550, aliases: ["dell p2422h", "dell p2419h", "p2422h", "p2419h", "p2417h"] },
  { model_key: "gpu_rtx_3060_12gb", category: "gpu", display_name: "NVIDIA RTX 3060 12GB", resale_conservative: 1350, aliases: ["rtx 3060 12gb", "3060 12gb"] },
  { model_key: "notebook_corporativo_i5_generico", category: "notebook", display_name: "Notebook i5 Corporativo (Estimativa)", resale_conservative: 900, aliases: ["notebook dell i5", "notebook lenovo i5", "notebook hp i5", "notebook acer i5", "notebook samsung i5", "notebook asus i5"] },
  { model_key: "notebook_corporativo_i7_generico", category: "notebook", display_name: "Notebook i7 Corporativo / EliteBook Workstation", resale_conservative: 1350, aliases: ["notebook dell i7", "notebook lenovo i7", "notebook hp i7", "notebook acer i7", "hp core i7 elitebook", "elitebook workstation"] },
  { model_key: "lote_notebook_corporativo_dell_lenovo", category: "notebook", display_name: "Notebook Corporativo Dell / Lenovo (Est. Conservadora)", resale_conservative: 750, aliases: ["notebooks dell", "notebooks lenovo", "notebook acer core i5"] },
  { model_key: "impressora_termica_zebra_gc420t", category: "automacao_b2b", display_name: "Impressora Térmica Zebra GC420t / ZD220", resale_conservative: 650, aliases: ["zebra gc420t", "zebra zd220", "impressora zebra", "elgin l42"] },
];

const GREEN_ZONE_CITIES = {
  "braganca paulista": 25, atibaia: 45, extrema: 45, piracaia: 45, joanopolis: 50,
  "nazare paulista": 55, jarinu: 55, itatiba: 60, amparo: 60, pedreira: 65,
  socorro: 65, "serra negra": 70, mairipora: 70, louveira: 75, vinhedo: 80,
  valinhos: 85, jundiai: 80, "varzea paulista": 80, camanducaia: 85, cambui: 90,
  campinas: 100, paulinia: 105, indaiatuba: 110, sumare: 110, hortolandia: 110,
  guarulhos: 110, "mogi mirim": 110, "mogi guacu": 115, "pouso alegre": 120,
  "sao paulo": 130, osasco: 140, barueri: 145, "santana de parnaiba": 145,
  "santo andre": 150, "sao bernardo do campo": 150, "sao caetano do sul": 145,
  diadema: 150, "taboao da serra": 150, cotia: 155,
};

const REPAIR_RULES = [
  ["sem_armazenamento", 240, [/sem\s+(hd|ssd|nvme|disco|armazenamento)/i, /s\/\s*(hd|ssd|nvme)/i, /n[aã]o\s+acompanha\s+(hd|ssd)/i]],
  ["sem_fonte", 95, [/sem\s+(fonte|carregador|cabo\s+de\s+for[cç]a)/i, /s\/\s*(fonte|carregador)/i, /n[aã]o\s+acompanha\s+(fonte|carregador)/i]],
  ["sem_ram", 220, [/sem\s+(mem[oó]ria|ram)/i, /s\/\s*(mem[oó]ria|ram)/i]],
  ["bateria_viciada", 180, [/bateria\s+(viciada|ruim|inchada|n[aã]o\s+segura|descarregada|danificada)/i, /sem\s+bateria/i]],
  ["teclado_defeito", 140, [/teclado\s+(defeito|danificado|falhando|faltando)/i, /teclas?\s+(faltando|quebrada|solta)/i]],
  ["tela_defeito", 450, [/tela\s+(trincada|quebrada|manchada|listrada|danificada|defeito)/i, /display\s+(quebrado|trincado|danificado)/i]],
];

const RED_FLAG_RULES = [
  ["APENAS_PJ", "Edital restrito a CNPJ / Pessoa Jurídica", true, [/(apenas|somente|exclusiv[oa]\s+para)\s+(pj|cnpj|pessoa\s+jur[ií]dica)/i, /n[aã]o\s+aceita\s+(pf|cpf|pessoa\s+f[ií]sica)/i]],
  ["BLOQUEIO_ICLOUD_MDM", "Risco de bloqueio iCloud / MDM / BIOS / Conta Google", true, [/icloud/i, /\bmdm\b/i, /conta\s+google/i, /bloqueio\s+de\s+(bios|ativa[cç][aã]o|empresa)/i, /bios\s+(com\s+senha|travada|bloqueada)/i, /computrace/i]],
  ["SUCATA_IRRECUPERAVEL", "Classificado como sucata / sem aproveitamento / sem placa-mãe", true, [/(?<!caracterizar\s)\bsucata(s)?\b/i, /sem\s+aproveitamento/i, /irrecuper[aá]vel/i, /sem\s+placa[\s-]?m[aã]e/i]],
  ["RECEITA_FEDERAL_PF", "Receita Federal: arrematação via CPF proíbe revenda comercial", true, [/receita\s+federal/i, /e-?cac/i]],
  ["TELA_QUEBRADA", "Menção a tela/display danificado", false, [/tela\s+(trincada|quebrada|danificada)/i, /display\s+(quebrado|trincado)/i]],
  ["HARDWARE_ANTIGO", "Hardware antigo (1ª–7ª ger / Celeron / Pentium / DDR3)", false, [/\b(celeron|pentium|atom|core\s*2\s*duo|core\s*2\s*quad|dual\s*core)\b/i, /\bddr3\b/i, /\b(5742|5470|5480|3480|e5440|e5450|e5470|e6410|e6430|640\s*g1|650\s*g2|840\s*g3|8540w|t430|t440|t450|t460|t470)\b/i, /i[357][\s-]?[234567][0-9]{3}[umhq]?\b/i, /\b[1-7][ªa]\s*ger/i]],
];

const NOISE_KEYWORDS = [
  "mesa para computador", "mesa p/ computador", "mesa de computador", "escrivaninha",
  "cadeira", "suporte para notebook", "mochila", "bolsa para notebook", "maleta",
  "impressora", "toner", "cartucho", "nobreak", "estabilizador", "cabo de fibra",
  "armario", "estante", "balcao", "rack servidor vazio", "servidor dell",
  "servidor hp", "servidor ibm", "switch cisco", "swicth cisco", "firewall",
  "veiculo", "caminhao", "automovel",
];

function norm(text) {
  return String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function stripHtml(raw) {
  const s = typeof raw === "object" && raw !== null ? raw.offerDescription || "" : String(raw || "");
  return s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function detectQuantity(text) {
  const n = norm(text);
  const pats = [
    /\(\s*(?:aprox\.?\s*)?0?([1-9][0-9]?)\s*(?:pc|pcs|un|unid(?:ades?)?)\s*\)/,
    /\b(?:lote\s*(?:com|de)?\s*)?0?([1-9][0-9]?)\s*(?:x\b|unid(?:ades?)?\b|notebooks?\b|laptops?\b|computadores?\b|desktops?\b|mini\s*pcs?\b|monitores?\b|maquinas?\b|pecas?\b)/,
    /\bqtd\.?\s*[:=]?\s*0?([1-9][0-9]?)\b/,
    /\b([1-9][0-9]?)\s*x\s*(?:dell|lenovo|thinkpad|latitude|hp|probook|elitebook|optiplex|thinkcentre)\b/,
  ];
  for (const p of pats) {
    const m = n.match(p);
    if (m) {
      const q = parseInt(m[1], 10);
      if (q >= 1 && q <= 50) return q;
    }
  }
  return 1;
}

function classifyZone(cityState, allowsShipping = false) {
  const n = norm(cityState);
  for (const [city, cost] of Object.entries(GREEN_ZONE_CITIES)) {
    if (n.includes(city)) return { zone: "verde", cost };
  }
  const ufMatch = n.match(/(?:[-/,\s]|^)(sp|mg|rj|pr|sc|rs|ba|pe|ce|df|go|es|am|pa|mt|ms|ma|pi|rn|pb|al|se|to|ro|ac|ap|rr)\b$/);
  const uf = ufMatch ? ufMatch[1] : "";
  if (uf === "sp" || uf === "mg" || n.includes("sao paulo") || n.includes("minas gerais")) {
    return { zone: "amarela", cost: 190 };
  }
  return allowsShipping ? { zone: "amarela", cost: 240 } : { zone: "vermelha", cost: 0 };
}

function matchBenchmark(text) {
  const n = norm(text);
  let best = null;
  let bestDigits = -1;
  let bestLen = 0;
  for (const bm of BENCHMARKS) {
    for (const alias of bm.aliases) {
      const an = norm(alias);
      if (!an) continue;
      const esc = an.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const rx = new RegExp(`(?<![a-z0-9])${esc}(?![a-z0-9])`, "i");
      const hasDigits = /\d/.test(an) ? 1 : 0;
      if (rx.test(n) && (hasDigits > bestDigits || (hasDigits === bestDigits && an.length > bestLen))) {
        best = bm;
        bestDigits = hasDigits;
        bestLen = an.length;
      }
    }
  }
  return best;
}

function isNoise(title) {
  const n = norm(title);
  if (NOISE_KEYWORDS.some((k) => n.includes(k))) {
    const strongHw = ["notebook", "thinkpad", "latitude", "macbook", "optiplex", "thinkcentre", "rtx", "gtx"];
    if (!strongHw.some((hw) => n.includes(hw))) return true;
    if (["mesa para", "mesa de", "suporte para", "mochila", "bolsa para", "maleta"].some((x) => n.includes(x))) return true;
  }
  return false;
}

function shopeePriceForTargetNet(targetNet) {
  if (targetNet <= 0) return 0;
  const bands = [
    [200, Infinity, 0.14, 26],
    [100, 199.99, 0.14, 20],
    [80, 99.99, 0.14, 16],
    [0, 79.99, 0.20, 4],
  ];
  for (const [low, high, pct, fixed] of bands) {
    const price = (targetNet + fixed) / (1 - pct);
    if (price >= low && price <= high) return Math.round(price * 100) / 100;
  }
  return Math.round(((targetNet + 26) / 0.86) * 100) / 100;
}

function parseHoursLeft(endDateStr) {
  if (!endDateStr) return null;
  const iso = String(endDateStr).slice(0, 19).replace(" ", "T") + "-03:00";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return null;
  return Math.round(((dt.getTime() - Date.now()) / 3600000) * 10) / 10;
}

function formatBrl(v) {
  return "R$ " + Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function evaluateOffer(raw, opts = {}) {
  const fullText = `${raw.title} ${raw.description}`;
  const qty = detectQuantity(fullText);
  const { zone, cost: pickupCost } = classifyZone(raw.city_state, Boolean(opts.allows_shipping));
  const combinedNorm = norm(`superbid ${raw.store_name} ${fullText}`);

  const redFlags = [];
  for (const [code, message, blocking, patterns] of RED_FLAG_RULES) {
    if (patterns.some((p) => p.test(combinedNorm))) {
      redFlags.push({ code, message, blocking });
    }
  }
  if (!raw.allows_cpf_hint && !redFlags.some((r) => r.code === "APENAS_PJ")) {
    redFlags.push({ code: "APENAS_PJ", message: "Leilão marcado como restrito a PJ na Superbid", blocking: true });
  }

  const matched = matchBenchmark(fullText);
  const unitResale = matched ? matched.resale_conservative : 0;
  const estResaleTotal = Math.round(unitResale * qty * 100) / 100;

  let unitRepairs = 0;
  const detectedRepairs = {};
  for (const [key, unitCost, patterns] of REPAIR_RULES) {
    if (patterns.some((p) => p.test(combinedNorm))) {
      detectedRepairs[key] = Math.round(unitCost * qty * 100) / 100;
      unitRepairs += unitCost;
    }
  }
  const packaging = Math.round(PACKAGING_PER_UNIT_BRL * qty * 100) / 100;
  detectedRepairs.insumos_embalagem = packaging;
  const estRepairCost = Math.round((unitRepairs * qty + packaging) * 100) / 100;

  const adminRate = Number(opts.admin_fee_rate ?? DEFAULT_ADMIN_FEE_RATE);
  const riskBuffer = DEFAULT_RISK_BUFFER_RATE;
  const targetMargin = DEFAULT_TARGET_MARGIN_RATE;
  const riskAdjRev = estResaleTotal * (1 - riskBuffer);
  const mult = 1 + AUCTION_COMMISSION_RATE + adminRate;

  const maxTotalCost = Math.min(riskAdjRev / (1 + targetMargin), riskAdjRev - MIN_ALERT_NET_PROFIT_BRL);
  const maxSafeBid = Math.max(0, Math.round(((maxTotalCost - estRepairCost - pickupCost) / mult) * 100) / 100);
  const totalCostCurrent = Math.round((raw.current_bid * mult + estRepairCost + pickupCost) * 100) / 100;
  const estNetProfit = Math.round((riskAdjRev - totalCostCurrent) * 100) / 100;
  const estRoi = totalCostCurrent > 0 ? Math.round((estNetProfit / totalCostCurrent) * 1000) / 10 : 0;

  const blockingFlags = redFlags.filter((f) => f.blocking);
  let verdict = "OBSERVAR";
  let reason = "";
  if (blockingFlags.length) {
    verdict = "DESCARTAR_RED_FLAG";
    reason = blockingFlags.map((f) => f.message).join("; ");
  } else if (zone === "vermelha") {
    verdict = "DESCARTAR_ZONA";
    reason = `Retirada fora do eixo SP/MG (${raw.city_state}).`;
  } else if (estResaleTotal <= 0) {
    verdict = "OBSERVAR";
    reason = "Modelo misto ou não mapeado no benchmark (avaliar fotos/edital).";
  } else if (maxSafeBid <= 0 || raw.current_bid > maxSafeBid * 1.15) {
    verdict = "DESCARTAR_MARGEM";
    reason = `Lance atual (${formatBrl(raw.current_bid)}) acima do teto seguro (${formatBrl(maxSafeBid)}).`;
  } else if (raw.current_bid <= maxSafeBid && estNetProfit >= MIN_ALERT_NET_PROFIT_BRL) {
    verdict = "OPORTUNIDADE";
    reason = `Abaixo do teto seguro (${formatBrl(maxSafeBid)}) • Lucro est. ${formatBrl(estNetProfit)} (ROI ${estRoi}%).`;
  } else {
    verdict = "OBSERVAR";
    reason = `Próximo do teto seguro (${formatBrl(maxSafeBid)}).`;
  }

  let score = 0;
  if (verdict === "OPORTUNIDADE" || verdict === "OBSERVAR") {
    score += verdict === "OPORTUNIDADE" ? 50 : 20;
    score += Math.min(20, Math.max(0, estRoi / 3));
    if (zone === "verde") score += 15;
    else if (zone === "amarela") score += 6;
    if (raw.total_bids === 0) score += 8;
    else if (raw.total_bids <= 3) score += 4;
    if (raw.hours_left !== null && raw.hours_left > 0 && raw.hours_left <= 24) score += 7;
    else if (raw.hours_left !== null && raw.hours_left > 24 && raw.hours_left <= 72) score += 4;
    for (const rf of redFlags) {
      if (rf.code === "HARDWARE_ANTIGO") score -= 22;
      if (rf.code === "TELA_QUEBRADA") score -= 15;
    }
    if (qty > 15) score -= 25;
    score = Math.round(Math.max(0, Math.min(100, score)) * 10) / 10;
  }

  return {
    id: `superbid-${raw.offer_id}`,
    source: `superbid:${raw.store_name}`,
    url: raw.url,
    title: raw.title,
    raw_description: raw.description.slice(0, 1200),
    city_state: raw.city_state,
    pickup_zone: zone,
    allows_cpf: !redFlags.some((f) => f.code === "APENAS_PJ" || f.code === "RECEITA_FEDERAL_PF"),
    allows_shipping: false,
    quantity: qty,
    matched_model_key: matched ? matched.model_key : null,
    matched_display_name: matched ? matched.display_name : null,
    red_flags: redFlags,
    extracted_specs: {
      store_name: raw.store_name,
      total_bids: raw.total_bids,
      visits: raw.visits,
      hours_left: raw.hours_left,
      sniper_score: score,
      est_roi_percent: estRoi,
      verdict_reason: reason,
      detected_repairs: detectedRepairs,
      shopee_unit_price: unitResale > 0 ? shopeePriceForTargetNet(unitResale) : 0,
      olx_unit_price: unitResale,
    },
    current_bid: raw.current_bid,
    max_safe_bid: maxSafeBid,
    est_resale_total: estResaleTotal,
    est_repair_cost: estRepairCost,
    est_pickup_cost: pickupCost,
    est_net_profit: estNetProfit,
    verdict,
    status: "watching",
    closes_at: raw.end_date,
    sniper_score: score,
    total_bids: raw.total_bids,
    hours_left: raw.hours_left,
  };
}

async function verifyRequestAuth(req) {
  const cronSecret = process.env.SNIPER_CRON_SECRET || "";
  const reqCron = req.headers["x-cron-secret"] || "";
  if (cronSecret && reqCron && reqCron === cronSecret) {
    return { authorized: true, mode: "cron" };
  }

  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return { authorized: false, reason: "Token JWT do Supabase ausente." };
  }
  const jwt = authHeader.slice(7).trim();
  if (!jwt) return { authorized: false, reason: "Token vazio." };

  const resp = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: {
      Authorization: `Bearer ${jwt}`,
      apikey: SUPABASE_ANON_KEY,
    },
  });
  if (!resp.ok) {
    return { authorized: false, reason: "Sessão Supabase inválida ou expirada." };
  }
  const user = await resp.json();
  return { authorized: true, mode: "user", email: user.email || "" };
}

async function fetchSuperbidLots(keywords) {
  const seen = new Set();
  const lots = [];

  // Executa em 2 lotes paralelos curtos para ficar abaixo de ~3s na Vercel
  const chunkSize = 5;
  for (let i = 0; i < keywords.length; i += chunkSize) {
    const chunk = keywords.slice(i, i + chunkSize);
    const results = await Promise.allSettled(
      chunk.map(async (kw) => {
        const url = new URL(SUPERBID_API);
        url.searchParams.set("portalId", "2");
        url.searchParams.set("searchType", "opened");
        url.searchParams.set("keyword", kw);
        url.searchParams.set("orderBy", "endDate:asc");
        url.searchParams.set("pageSize", "80");
        url.searchParams.set("pageNumber", "1");
        const r = await fetch(url.toString(), {
          headers: {
            "User-Agent": "IFTechRadarSniper/1.0 (+https://iflcosta.tech)",
            Accept: "application/json",
          },
        });
        if (!r.ok) return [];
        const data = await r.json();
        return data.offers || [];
      })
    );

    for (const res of results) {
      if (res.status !== "fulfilled") continue;
      for (const offer of res.value) {
        const id = offer && offer.id;
        if (!id || seen.has(id)) continue;
        const st = offer.offerStatus || {};
        if (st.closed || st.sold || st.removed) continue;
        const prod = offer.product || {};
        const shortDesc = String(prod.shortDesc || "").trim();
        if (!shortDesc) continue;

        seen.add(id);
        const loc = prod.location || {};
        const city = String(loc.city || "").trim();
        const state = String(loc.state || "").trim();
        let cityState = city || state || "Não informado";
        if (city && state && !city.includes("-") && !city.includes("/")) {
          cityState = `${city} - ${state}`;
        }
        const detail = offer.offerDetail || {};
        const bid = Number(offer.price ?? detail.currentMinBid ?? detail.initialBidValue ?? 0) || 0;
        const storeName = String((offer.store && offer.store.name) || "Superbid Exchange").trim();
        const permType = offer.auction ? offer.auction.permissionTypeId : 1;

        lots.push({
          offer_id: Number(id),
          store_name: storeName,
          title: shortDesc,
          description: stripHtml(offer.offerDescription),
          city_state: cityState,
          current_bid: bid,
          total_bids: Number(offer.totalBids || 0),
          visits: Number(offer.visits || 0),
          end_date: offer.endDate || null,
          hours_left: parseHoursLeft(offer.endDate),
          url: `https://www.superbid.net/oferta/lote-${id}`,
          allows_cpf_hint: permType !== 2,
        });
      }
    }
  }
  return lots;
}

async function sendTelegramDigest(lots, tokenOverride, chatOverride) {
  const token = String(tokenOverride || process.env.TELEGRAM_BOT_TOKEN || "").trim();
  const chatId = String(chatOverride || process.env.TELEGRAM_CHAT_ID || "").trim();
  if (!token || !chatId) {
    return { ok: false, message: "Telegram não configurado (defina TELEGRAM_BOT_TOKEN e TELEGRAM_CHAT_ID)." };
  }

  const top = lots.filter((l) => l.verdict === "OPORTUNIDADE").slice(0, 5);
  const list = top.length ? top : lots.slice(0, 5);
  const lines = list.length
    ? [
        `🎯 *IF TECH // RADAR SNIPER — TOP ${list.length} LOTES*`,
        "",
        ...list.flatMap((l, idx) => [
          `*${idx + 1}. [${l.verdict} | Score ${l.sniper_score}]* ${l.title.slice(0, 68)}`,
          `📍 ${l.city_state} (${l.pickup_zone.toUpperCase()}) | ⏱ ${l.hours_left !== null ? Math.round(l.hours_left) + "h" : "n/d"} | Lances: ${l.total_bids}`,
          `💰 Atual: *${formatBrl(l.current_bid)}* | 🎯 Teto: *${l.max_safe_bid > 0 ? formatBrl(l.max_safe_bid) : "manual"}*`,
          `🔗 [Abrir Lote](${l.url})`,
          "",
        ]),
        "_Painel completo: https://iflcosta.tech/app_",
      ]
    : ["🔎 *IF TECH // Radar Sniper:* Nenhum lote dentro dos filtros hoje."];

  const resp = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: lines.join("\n"),
      parse_mode: "Markdown",
      disable_web_page_preview: true,
    }),
  });
  return resp.ok
    ? { ok: true, message: "Top 5 enviado no Telegram com sucesso!" }
    : { ok: false, message: `Erro Telegram HTTP ${resp.status}` };
}

async function persistToSupabaseIfServiceKey(lots) {
  const svcKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!svcKey || !lots.length) return false;
  const rows = lots.slice(0, 40).map((l) => ({
    id: l.id,
    source: l.source,
    url: l.url,
    title: l.title,
    raw_description: l.raw_description,
    city_state: l.city_state,
    pickup_zone: l.pickup_zone,
    allows_cpf: l.allows_cpf,
    allows_shipping: l.allows_shipping,
    quantity: l.quantity,
    matched_model_key: l.matched_model_key,
    red_flags: l.red_flags,
    extracted_specs: l.extracted_specs,
    current_bid: l.current_bid,
    max_safe_bid: l.max_safe_bid,
    est_resale_total: l.est_resale_total,
    est_repair_cost: l.est_repair_cost,
    est_pickup_cost: l.est_pickup_cost,
    est_net_profit: l.est_net_profit,
    verdict: l.verdict,
    status: l.status,
    closes_at: l.closes_at ? String(l.closes_at).slice(0, 19).replace(" ", "T") + "-03:00" : null,
    updated_at: new Date().toISOString(),
  }));

  const resp = await fetch(`${SUPABASE_URL}/rest/v1/sniper_auction_lots`, {
    method: "POST",
    headers: {
      apikey: svcKey,
      Authorization: `Bearer ${svcKey}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates",
    },
    body: JSON.stringify(rows),
  });
  return resp.ok;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "GET") {
    return res.status(200).json({ ok: true, service: "IF TECH // Radar Sniper API", engine: "2026-v1" });
  }
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Use POST /api/sniper-scan" });
  }

  try {
    const auth = await verifyRequestAuth(req);
    if (!auth.authorized) {
      return res.status(401).json({ error: auth.reason || "Não autorizado." });
    }

    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    const zoneFilter = String(body.zone || "sp_mg");
    const maxBid = body.max_bid !== undefined && body.max_bid !== "" && Number(body.max_bid) > 0 ? Number(body.max_bid) : null;
    const maxHours = body.max_hours !== undefined && body.max_hours !== "" && Number(body.max_hours) > 0 ? Number(body.max_hours) : null;
    const maxQty = Math.max(1, Math.min(50, Number(body.max_qty || 15)));
    const noOld = body.no_old !== undefined ? Boolean(body.no_old) : true;
    const notify = Boolean(body.notify);
    const customKws = String(body.keywords || "")
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);
    const keywords = customKws.length ? customKws : DEFAULT_IT_KEYWORDS;

    const rawLots = await fetchSuperbidLots(keywords);
    const stats = {
      fetched: rawLots.length,
      noise_filtered: 0,
      zone_filtered: 0,
      budget_filtered: 0,
      expired_or_far: 0,
      blocked_red_flag: 0,
      opportunities: 0,
      watch_candidates: 0,
    };

    const candidates = [];
    for (const raw of rawLots) {
      if (isNoise(raw.title)) { stats.noise_filtered++; continue; }
      if (raw.hours_left !== null && raw.hours_left <= 0) { stats.expired_or_far++; continue; }
      if (maxHours !== null && raw.hours_left !== null && raw.hours_left > maxHours) { stats.expired_or_far++; continue; }
      if (maxBid !== null && raw.current_bid > maxBid) { stats.budget_filtered++; continue; }

      const ev = evaluateOffer(raw);
      if (zoneFilter === "verde" && ev.pickup_zone !== "verde") { stats.zone_filtered++; continue; }
      if (zoneFilter === "sp_mg" && ev.pickup_zone !== "verde" && ev.pickup_zone !== "amarela") { stats.zone_filtered++; continue; }
      if (ev.quantity > maxQty) { stats.budget_filtered++; continue; }
      if (ev.verdict === "DESCARTAR_RED_FLAG") { stats.blocked_red_flag++; continue; }
      if (noOld && ev.red_flags.some((f) => f.code === "HARDWARE_ANTIGO")) { stats.blocked_red_flag++; continue; }

      if (ev.verdict === "OPORTUNIDADE") stats.opportunities++;
      else if (ev.verdict === "OBSERVAR") stats.watch_candidates++;

      if (ev.verdict === "OPORTUNIDADE" || ev.verdict === "OBSERVAR") {
        candidates.push(ev);
      }
    }

    candidates.sort((a, b) => {
      if (a.verdict !== b.verdict) return a.verdict === "OPORTUNIDADE" ? -1 : 1;
      if (b.sniper_score !== a.sniper_score) return b.sniper_score - a.sniper_score;
      return b.est_net_profit - a.est_net_profit;
    });

    const persistedCloud = auth.mode === "cron" ? await persistToSupabaseIfServiceKey(candidates) : false;
    const telegram = notify ? await sendTelegramDigest(candidates, body.telegram_token, body.telegram_chat_id) : null;

    return res.status(200).json({
      ok: true,
      scanned_at: new Date().toISOString(),
      stats,
      lots: candidates,
      persisted_cloud: persistedCloud,
      telegram,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Erro interno na varredura Sniper." });
  }
};
