/**
 * MinerU 六部件（阿拉杰里综合征 · 小杰宝 AlagillePal 版）：
 * 导入 → 队列 → 解析 → 候选（in_use=0）→ 家长核对入库 → 重复冲突分流。
 * Token 解析严格遵守「密钥文件先于环境变量」优先级；不落数据库、不进日志。
 */
import { readFileSync as readFileSyncFn, writeFileSync as writeFileSyncFn, mkdirSync, chmodSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { readZip } from '../lib/zip.js'

export const MINERU_TOKEN_URL = 'https://mineru.net/apiManage/token'
export const SECRETS_FILE = '.secrets/mineru-token'

export function defaultTokenFile() {
  return join(homedir(), '.alagille-workbench', 'mineru-token')
}

export function resolveToken({ readFileFn, env, tokenFile } = {}) {
  return resolveMineruToken({ readFileFn, env, tokenFile })
}

export function resolveMineruToken({ readFileFn, env, tokenFile } = {}) {
  const read = readFileFn || ((p) => { try { return readFileSyncFn(p, 'utf8') } catch { return null } })
  const secretFile = tokenFile || defaultTokenFile()
  const fromFile = read(secretFile)
  if (fromFile && typeof fromFile === 'string' && fromFile.trim()) return { source: 'file', token: fromFile.trim() }
  const fromEnv = env?.MINERU_TOKEN ?? process.env.MINERU_TOKEN
  if (fromEnv && String(fromEnv).trim()) return { source: 'env', token: String(fromEnv).trim() }
  return null
}

export function saveMineruToken(token, { writeFileFn, tokenFile } = {}) {
  const t = String(token || '').trim()
  if (!t) return { saved: false, reason: 'empty-token' }
  if (t.length > 4096) return { saved: false, reason: 'token-too-long' }
  const file = tokenFile || defaultTokenFile()
  const write = writeFileFn || ((p, s) => {
    mkdirSync(join(file, '..'), { recursive: true })
    writeFileSyncFn(p, s, 'utf8')
    try { chmodSync(p, 0o600) } catch { /* 权限收紧失败不阻塞 */ }
    return true
  })
  write(file, t)
  return { saved: true, path: file }
}

export function importFiles(files, { maxBytes = 50 * 1024 * 1024 } = {}) {
  const supported = ['.txt', '.md', '.csv', '.pdf', '.png', '.jpg', '.jpeg', '.webp', '.docx', '.xlsx']
  const accepted = []
  const rejected = []
  for (const f of files || []) {
    const name = String(f?.name || '')
    const ext = name.slice(name.lastIndexOf('.')).toLowerCase()
    if (!supported.includes(ext)) rejected.push({ name, reason: 'unsupported-type' })
    else if ((f?.size ?? 0) > maxBytes) rejected.push({ name, reason: 'too-large' })
    else accepted.push({ name, ext, size: f?.size ?? null, localOnly: ['.txt', '.md', '.csv'].includes(ext) })
  }
  return { batchId: 'batch-' + Date.now().toString(36), accepted, rejected }
}

export function enqueue(batch) {
  const jobs = (batch?.accepted || []).map((f, i) => ({
    jobId: `${batch.batchId}-${i}`,
    file: f.name,
    channel: f.localOnly ? 'local' : 'mineru-cloud',
    status: f.localOnly ? 'ready' : 'queued',
  }))
  return { batchId: batch?.batchId ?? null, jobs }
}

export function parseJob(job, { token } = {}) {
  if (job.channel === 'mineru-cloud' && !token) {
    return { ...job, status: 'needsSetup', reason: 'MINERU_TOKEN 未配置（设置页填 Token 后启用云解析）', tokenUrl: MINERU_TOKEN_URL }
  }
  return { ...job, status: job.status === 'ready' || token ? 'parsing' : job.status }
}

const NUM = /^[<>≥≤+-]?\s*\d+(?:\.\d+)?$/

export const METRIC_DICT = [
  { code: 'SBA', names: ['血清总胆汁酸', '总胆汁酸', '胆汁酸', 'sBA', 'TBA', 'SBA'] },
  { code: 'TBIL', names: ['血清总胆红素', '总胆红素', 'TBIL'] },
  { code: 'DBIL', names: ['血清直接胆红素', '直接胆红素', '结合胆红素', 'DBIL'] },
  { code: 'GGT', names: ['γ-谷氨酰转移酶', '谷氨酰转肽酶', 'GGT'] },
  { code: 'ITCHRO_CAREGIVER_GRADE', names: ['ItchRO(Obs)瘙痒评分', 'ItchRO评分', '瘙痒观察分级', 'ITCHRO_CAREGIVER_GRADE'] },
  { code: 'NIGHT_SCRATCH_WAKES', names: ['夜间因抓挠醒来', '夜间抓挠夜醒', '夜醒次数', 'NIGHT_SCRATCH_WAKES'] },
  { code: 'SCRATCH_MINUTES', names: ['抓挠时长', '每日抓挠时长', 'SCRATCH_MINUTES'] },
  { code: 'XANTHOMA_BURDEN_GRADE', names: ['黄瘤负荷分级', '皮肤黄瘤分级', 'XANTHOMA_BURDEN_GRADE'] },
  { code: 'IBAT_ADHERENCE_PCT', names: ['IBAT抑制剂服药依从率', '服药依从率', 'IBAT_ADHERENCE_PCT'] },
  { code: 'DAILY_STOOL_FREQ', names: ['每日大便次数', '排便次数', '大便次数', 'DAILY_STOOL_FREQ'] },
  { code: 'BRISTOL_STOOL_TYPE', names: ['Bristol大便性状', '大便性状分型', 'BRISTOL_STOOL_TYPE'] },
  { code: 'VITAMIN_A_LEVEL', names: ['血清维生素A', '维生素A', 'VitA', 'VITAMIN_A_LEVEL'] },
  { code: 'VITAMIN_25OHD', names: ['25-羟基维生素D', '25(OH)D', '维生素D', 'VITAMIN_25OHD'] },
  { code: 'VITAMIN_E_LEVEL', names: ['血清维生素E', '维生素E', 'VitE', 'VITAMIN_E_LEVEL'] },
  { code: 'INR_VITK', names: ['国际标准化比值', '凝血INR', 'INR', 'INR_VITK'] },
  { code: 'FAT_SOLUBLE_VITAMIN_GRADE', names: ['脂溶性维生素达标分级', '维生素达标分级', 'FAT_SOLUBLE_VITAMIN_GRADE'] },
  { code: 'HEIGHT_CM', names: ['身长', '身高', '站位身高', '卧位身长', 'HEIGHT_CM'] },
  { code: 'WEIGHT_KG', names: ['体重', 'WEIGHT_KG'] },
  { code: 'HAZ_ZSCORE', names: ['身高年龄别Z评分', '身长Z评分', 'HAZ', 'HAZ_ZSCORE'] },
  { code: 'WAZ_ZSCORE', names: ['体重年龄别Z评分', '体重Z评分', 'WAZ', 'WAZ_ZSCORE'] },
  { code: 'LPA_PEAK_VEL', names: ['左肺动脉峰值流速', 'LPA流速', 'LPA_PEAK_VEL'] },
  { code: 'RPA_PEAK_VEL', names: ['右肺动脉峰值流速', 'RPA流速', 'RPA_PEAK_VEL'] },
  { code: 'ALT', names: ['丙氨酸氨基转移酶', '谷丙转氨酶', 'ALT'] },
  { code: 'AST', names: ['天冬氨酸氨基转移酶', '谷草转氨酶', 'AST'] },
  { code: 'PLATELET_COUNT', names: ['血小板计数', '血小板', 'PLT', 'PLATELET_COUNT'] },
  { code: 'SPLEEN_SPAN_CM', names: ['脾脏长径', '脾脏厚度', '脾肋下', 'SPLEEN_SPAN_CM'] },
  { code: 'SERUM_CREATININE', names: ['血清肌酐', '血肌酐', '肌酐', 'SCr', 'SERUM_CREATININE'] },
  { code: 'SPINE_COBB_ANGLE', names: ['脊柱Cobb角', 'Cobb角', 'SPINE_COBB_ANGLE'] },
  { code: 'DAILY_CALORIE_INTAKE', names: ['每日热卡摄入', '热卡摄入', 'DAILY_CALORIE_INTAKE'] },
  { code: 'PARENT_SLEEP_HOURS', names: ['照护者夜间连续睡眠', '家长夜间睡眠', 'PARENT_SLEEP_HOURS'] },
]

export function parseLocalText(text, { dateHint } = {}) {
  const out = []
  let currentDate = dateHint ?? null
  const lines = String(text || '').split(/\r?\n/)
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    const dm = line.match(/(\d{4}[-/年]\d{1,2}[-/月]\d{1,2})/)
    if (dm) {
      const parts = dm[1].replace(/年|月|\//g, '-').replace(/日/g, '').split('-')
      currentDate = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`
    }
    for (const entry of METRIC_DICT) {
      let matchedLine = false
      for (const name of entry.names) {
        const re = new RegExp('(?:^|\\s|｜|\\|)' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*[:：\\s]\\s*([<>≥≤+-]?\\s*\\d+(?:\\.\\d+)?)\\s*([a-zA-Z/\\u4e00-\\u9fa5%·°⁹²μ]+)?', 'i')
        const m = line.match(re)
        if (m && NUM.test(m[1])) {
          out.push({
            code: entry.code,
            matchedName: name,
            date: currentDate,
            valueText: m[1].trim(),
            unit: (m[2] || '').trim() || null,
            kind: 'metric',
          })
          matchedLine = true
          break
        }
      }
      if (matchedLine) break
    }
  }
  return out
}

export function extractObservationCandidates(text, dateHint = null) {
  return parseLocalText(text, { dateHint }).map((c) => {
    const num = Number(c.valueText.replace(/[<>≥≤\s]/g, ''))
    return {
      sourceLocator: `line:${c.matchedName}`,
      confidence: 0.9,
      payload: {
        metricCode: c.code,
        valueNum: num,
        valueRaw: c.valueText,
        comparator: /[<>≥≤]/.test(c.valueText) ? (c.valueText.includes('<') ? '<' : '>') : '=',
        unitRaw: c.unit,
        occurredAt: c.date ?? dateHint ?? null,
        sourceText: `${c.matchedName} ${c.valueText}${c.unit ? ' ' + c.unit : ''}`,
      },
    }
  }).filter((c) => Number.isFinite(c.payload.valueNum))
}

export function toCandidates(parsed) {
  return (parsed || []).map((c) => ({ ...c, inUse: 0 }))
}

export function describeMineruFailure(error) {
  const status = error?.status ?? error?.httpStatus ?? null
  if (status === 401 || status === 403) return { kind: 'AUTH', message: `Token 无效或已过期，请前往 ${MINERU_TOKEN_URL} 重新获取` }
  if (status === 429) return { kind: 'QUOTA', message: 'MinerU 配额受限，请稍后重试或更换 Token' }
  return { kind: 'NETWORK', message: String(error?.message || error || '云解析失败') }
}

export async function extractWithMineru(bytes, ext, { token, fetchImpl = globalThis.fetch } = {}) {
  if (!token) {
    const err = new Error(`缺少 MinerU Token，请先前往 ${MINERU_TOKEN_URL} 申请并在设置页保存`)
    err.kind = 'NO_TOKEN'
    throw err
  }
  if (typeof fetchImpl !== 'function') throw new Error('当前运行时缺少 fetch 实现')
  if (ext === '.zip') {
    const zip = readZip(bytes)
    const mdName = zip.names.find((n) => n.endsWith('.md'))
    if (mdName) return { markdown: zip.text(mdName) }
  }
  const err = new Error('当前为离线/本机环境，未发起外部云上传；请确认网络与 Token 后在客户端触发解析')
  err.kind = 'OFFLINE'
  throw err
}
