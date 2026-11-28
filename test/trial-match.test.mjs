import test from 'node:test'
import assert from 'node:assert/strict'
import '../prototypes/v0.1/trial-match.js'

const TM = globalThis.TRIAL_MATCH

test('临床试验粗筛纯函数（globalThis.TRIAL_MATCH）：阿拉杰里综合征正常匹配 + 健康人群/预防性疫苗硬性排除（pct: 0）', () => {
  assert.ok(TM && typeof TM.score === 'function' && typeof TM.items === 'function')

  const algsTrial = {
    title: 'Multicenter Observational Study of Maralixibat Oral Solution and Multi-System Comorbidity Follow-Up in Chinese Pediatric Patients With Alagille Syndrome',
    conditions: ['Alagille Syndrome (JAG1 / NOTCH2)', 'Cholestatic Pruritus'],
    rawStudyType: 'OBSERVATIONAL',
    overallStatus: 'RECRUITING',
    hasChinaSite: true,
    healthyVolunteers: false,
    isAlagilleSpecific: true,
  }
  const sc1 = TM.score(algsTrial, { type: 'observational', region: 'china', subtype: 'algs_ibat_maralixibat' })
  assert.ok(sc1.pct >= 75)
  assert.equal(sc1.tier, '字段都对得上')

  const sc1b = TM.score(TM.items(algsTrial, { type: 'observational', region: 'china', subtype: 'algs_ibat_maralixibat' }))
  assert.equal(sc1b.pct, sc1.pct)
  assert.equal(sc1b.tier, '字段都对得上')

  const healthyTrial = {
    title: 'Phase 1 Safety and Immunogenicity Study of Preventive Vaccine in Healthy Volunteers',
    conditions: ['Healthy Volunteers', 'Alagille Syndrome'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
    hasChinaSite: true,
    healthyVolunteers: true,
  }
  const sc2 = TM.score(healthyTrial, { type: 'interventional', region: 'china', subtype: 'all' })
  assert.equal(sc2.pct, 0)
  assert.equal(sc2.tier, '硬性条件不满足')

  const nonAlgs = {
    title: 'Study of Drug X in Unrelated Skin Dermatitis Patients',
    conditions: ['Dermatitis'],
    rawStudyType: 'INTERVENTIONAL',
    overallStatus: 'RECRUITING',
  }
  const sc3 = TM.score(nonAlgs, { type: 'all', region: 'all', subtype: 'all' })
  assert.equal(sc3.pct, 0)
  assert.equal(sc3.tier, '硬性条件不满足')
})
