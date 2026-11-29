import { ComplianceRule, FeatureFlags } from '../types';

export const INITIAL_RULES: ComplianceRule[] = [
  {
    id: 'rule_finra_2210',
    code: 'FINRA-2210',
    name: 'Promissory Return & Balanced Communications',
    category: 'Marketing & Client Comms',
    severity: 'Critical',
    enabled: true,
    description:
      'Detects guaranteed, risk-free, or promissory return language in client agreements, pitchbooks, and advisor correspondence under FINRA Rule 2210(d).',
    patternHint: 'guaranteed|risk-free|cannot lose|assured yield',
    lastUpdated: '2026-11-20T10:00:00Z',
    triggeredCount: 19,
  },
  {
    id: 'rule_sec_17a4',
    code: 'SEC-17a-4',
    name: 'WORM Books & Records Retention Lock',
    category: 'Archival & Retention',
    severity: 'High',
    enabled: true,
    description:
      'Validates that executed client agreements, trade confirmations, and supervisory reviews carry immutable 6-year WORM metadata.',
    patternHint: 'WORM|retention >= 6 years|17a-4',
    lastUpdated: '2026-11-18T14:30:00Z',
    triggeredCount: 6,
  },
  {
    id: 'rule_disc_09',
    code: 'DISC-09',
    name: 'Net-of-Fee Hypothetical Performance Disclosure',
    category: 'SEC Marketing Rule',
    severity: 'High',
    enabled: true,
    description:
      'Flags gross-of-fee backtests or composite returns lacking adjacent net-of-fee figures and fee-drag disclosures per IAA Rule 206(4)-1.',
    patternHint: 'gross-of-fee|simulated|hypothetical|omitted fee',
    lastUpdated: '2026-11-22T09:15:00Z',
    triggeredCount: 14,
  },
  {
    id: 'rule_pii_001',
    code: 'PII-001',
    name: 'Unmasked TIN, SSN & Settlement Account Guard',
    category: 'Data Privacy (Reg S-P)',
    severity: 'Critical',
    enabled: true,
    description:
      'Scans documents and outbound exports for unmasked Taxpayer IDs, Social Security Numbers, and custodian routing numbers.',
    patternHint: 'TIN:|SSN:|\\d{2}-\\d{7}|Routing:',
    lastUpdated: '2026-11-26T16:40:00Z',
    triggeredCount: 11,
  },
  {
    id: 'rule_risk_002',
    code: 'RISK-002',
    name: 'Single-Issuer Concentration Threshold (>25%)',
    category: 'Fiduciary & Reg BI',
    severity: 'High',
    enabled: true,
    description:
      'Requires documented client concentration waiver (Exhibit C) when any single equity or credit issuer exceeds 25% of portfolio NAV.',
    patternHint: 'concentrated position|without diversification',
    lastUpdated: '2026-11-15T11:20:00Z',
    triggeredCount: 8,
  },
  {
    id: 'rule_disc_014',
    code: 'DISC-014',
    name: '30-Day Wash-Sale Substantially Identical Security Check',
    category: 'Tax Alpha Surveillance',
    severity: 'Medium',
    enabled: true,
    description:
      'Monitors tax-loss harvesting batches across household accounts for substantially identical ETF or equity replacements within 30 calendar days.',
    patternHint: 'HIGH_SUBSTANTIALLY_IDENTICAL|washSaleRisk',
    lastUpdated: '2026-11-27T08:50:00Z',
    triggeredCount: 5,
  },
  {
    id: 'rule_reg_bi_01',
    code: 'REG-BI-01',
    name: 'Form CRS & Rollover Fee Comparison',
    category: 'Fiduciary & Reg BI',
    severity: 'Medium',
    enabled: true,
    description:
      'Verifies Form CRS delivery and documented fee comparison prior to IRA rollover or advisory account conversion.',
    patternHint: 'rollover|Form CRS|401k transfer',
    lastUpdated: '2026-11-12T13:05:00Z',
    triggeredCount: 4,
  },
  {
    id: 'rule_aml_kyc_04',
    code: 'AML-KYC-04',
    name: 'Offshore SPV & PEP Source-of-Wealth Verification',
    category: 'AML / BSA',
    severity: 'Low',
    enabled: false,
    description:
      'Flags offshore special purpose vehicles with >25% beneficial ownership matching secondary PEP screening lists.',
    patternHint: 'Cayman SPV|PEP|Beneficial Owner',
    lastUpdated: '2026-11-10T17:10:00Z',
    triggeredCount: 2,
  },
];

export const INITIAL_FEATURE_FLAGS: FeatureFlags = {
  aiSubstringValidation: true,
  presidioPiiMasking: true,
  precedentLookup: false,
};

export const DASHBOARD_REVIEW_ACTIVITY = [
  { month: 'Jun', reviewed: 410, approved: 382, flagged: 28 },
  { month: 'Jul', reviewed: 468, approved: 438, flagged: 30 },
  { month: 'Aug', reviewed: 512, approved: 484, flagged: 28 },
  { month: 'Sep', reviewed: 589, approved: 551, flagged: 38 },
  { month: 'Oct', reviewed: 642, approved: 609, flagged: 33 },
  { month: 'Nov', reviewed: 718, approved: 685, flagged: 33 },
];

export const DASHBOARD_VIOLATIONS_BY_CAT = [
  { category: 'FINRA 2210', critical: 7, high: 12, medium: 5 },
  { category: 'Reg S-P PII', critical: 4, high: 7, medium: 3 },
  { category: 'SEC Mktg', critical: 2, high: 9, medium: 6 },
  { category: 'Reg BI Risk', critical: 1, high: 6, medium: 8 },
  { category: 'SEC 17a-4', critical: 0, high: 3, medium: 4 },
];

export const DASHBOARD_RULE_DISTRIBUTION = [
  { name: 'FINRA-2210', value: 32, color: '#6366F1' },
  { name: 'DISC-09', value: 24, color: '#3B82F6' },
  { name: 'PII-001', value: 19, color: '#F59E0B' },
  { name: 'RISK-002', value: 15, color: '#EF4444' },
  { name: 'SEC-17a-4', value: 10, color: '#10B981' },
];

export const DASHBOARD_REVIEW_PERFORMANCE = [
  { week: 'W1', avgMinutes: 18.4, slaTarget: 20, throughput: 156 },
  { week: 'W2', avgMinutes: 16.9, slaTarget: 20, throughput: 174 },
  { week: 'W3', avgMinutes: 15.2, slaTarget: 20, throughput: 189 },
  { week: 'W4', avgMinutes: 14.1, slaTarget: 20, throughput: 205 },
  { week: 'W5', avgMinutes: 12.8, slaTarget: 20, throughput: 218 },
  { week: 'W6', avgMinutes: 11.4, slaTarget: 20, throughput: 242 },
];

export const KPI_SPARKLINES = {
  reviewed: [42, 48, 51, 55, 62, 68, 74],
  violations: [38, 34, 36, 31, 29, 27, 23],
  passRate: [91.2, 92.4, 93.1, 93.8, 94.5, 95.1, 95.4],
  reviewTime: [19.2, 18.1, 16.8, 15.4, 14.0, 12.6, 11.4],
};
