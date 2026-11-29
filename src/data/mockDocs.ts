import { VdrDocument, VdrFolder, DocPermissionMatrix, AuditEvent } from '../types';

export const DEFAULT_PERMISSIONS: DocPermissionMatrix = {
  Admin: { view: true, edit: true, share: true },
  'Compliance Officer': { view: true, edit: true, share: true },
  Advisor: { view: true, edit: false, share: false },
  Auditor: { view: true, edit: false, share: false },
};

export const INITIAL_FOLDERS: VdrFolder[] = [
  { id: 'fld_root_agreements', name: 'Client Agreements', parentId: null, createdAt: '2026-10-04T09:00:00Z' },
  { id: 'fld_sub_ima', name: 'Investment Management Agreements', parentId: 'fld_root_agreements', createdAt: '2026-10-05T10:30:00Z' },
  { id: 'fld_sub_trusts', name: 'Trust & Fiduciary Deeds', parentId: 'fld_root_agreements', createdAt: '2026-10-08T11:15:00Z' },
  { id: 'fld_root_filings', name: 'Regulatory Filings', parentId: null, createdAt: '2026-10-12T14:20:00Z' },
  { id: 'fld_sub_sec', name: 'SEC Form ADV & 17a-4', parentId: 'fld_root_filings', createdAt: '2026-10-14T16:00:00Z' },
  { id: 'fld_root_marketing', name: 'Marketing & Disclosures', parentId: null, createdAt: '2026-10-18T08:45:00Z' },
  { id: 'fld_root_portfolios', name: 'Private Wealth Portfolios', parentId: null, createdAt: '2026-10-21T13:10:00Z' },
  { id: 'fld_root_surveillance', name: 'Audit & Surveillance', parentId: null, createdAt: '2026-10-24T15:30:00Z' },
];

export const INITIAL_DOCUMENTS: VdrDocument[] = [
  {
    id: 'doc_ima_blackridge',
    folderId: 'fld_sub_ima',
    name: 'Blackridge_Family_Office_IMA_2026.pdf',
    type: 'pdf',
    sizeBytes: 2480120,
    updatedAt: '2026-11-29T08:15:00Z',
    uploadedBy: 'Sarah Chen',
    securityTag: 'Restricted',
    complianceStatus: 'Flagged',
    checksum: 'sha256:8c94b21f...e04d',
    mimeType: 'application/pdf',
    content: `DISCRETIONARY INVESTMENT MANAGEMENT AGREEMENT
Account Reference: MWP-BR-2026-084
Effective Date: November 15, 2026
Custodian: Meridian Institutional Clearing LLC

SECTION 1. APPOINTMENT & FIDUCIARY STANDARD
Client hereby appoints Meridian Wealth Partners LLC as discretionary investment adviser under Section 206 of the Investment Advisers Act of 1940. Adviser shall act in accordance with Regulation Best Interest and written Investment Policy Statement parameters.

SECTION 4. FEE SCHEDULE & PERFORMANCE REPRESENTATION
Advisory fee is assessed quarterly at 65 bps on Assets Under Management above $25,000,000. Our Global Macro Sleeve is projected to deliver a guaranteed 11.5% annualized net yield regardless of Treasury rate volatility.

SECTION 7. CLIENT TAX IDENTIFIER & BANKING INSTRUCTIONS
Beneficial Owner TIN: 84-2910482 | Primary Routing: 021000021 | Settlement Account: 9940281744.

SECTION 11. BOOKS, RECORDS & ARCHIVAL RETENTION
All trade confirmations, client communications, and suitability determinations are preserved in WORM-compliant immutable storage for no less than six (6) years under SEC Rule 17a-4 and FINRA Rule 4511.`,
    flaggedSections: [
      {
        id: 'flg_1',
        ruleId: 'FINRA-2210',
        excerpt: 'projected to deliver a guaranteed 11.5% annualized net yield regardless of Treasury rate volatility',
        severity: 'Critical',
        explanation: 'Prohibited promissory or guaranteed return claim without balanced risk disclosure under FINRA Rule 2210(d)(1)(B).',
        lineRef: 'Section 4, Para 1',
      },
      {
        id: 'flg_2',
        ruleId: 'PII-001',
        excerpt: 'Beneficial Owner TIN: 84-2910482 | Settlement Account: 9940281744',
        severity: 'High',
        explanation: 'Unmasked Tax Identifier and settlement account numbers detected outside encrypted vault annex.',
        lineRef: 'Section 7, Line 1',
      },
    ],
    permissions: {
      Admin: { view: true, edit: true, share: true },
      'Compliance Officer': { view: true, edit: true, share: true },
      Advisor: { view: true, edit: false, share: false },
      Auditor: { view: true, edit: false, share: false },
    },
  },
  {
    id: 'doc_ips_vanderbilt',
    folderId: 'fld_sub_ima',
    name: 'Kestrel_Endowment_IPS_Policy.md',
    type: 'markdown',
    sizeBytes: 48210,
    updatedAt: '2026-11-28T17:40:00Z',
    uploadedBy: 'Marcus Vance',
    securityTag: 'Confidential',
    complianceStatus: 'Compliant',
    checksum: 'sha256:3a17c9d2...77b1',
    mimeType: 'text/markdown',
    content: `# Kestrel Endowment Investment Policy Statement

**Portfolio Mandate:** Capital Preservation & Inflation-Adjusted Endowment Distribution  
**Target Liquidity Horizon:** Perpetual (5.0% Annual Spending Rule)

## Asset Allocation Bands

| Asset Class | Strategic Target | Minimum | Maximum | Benchmark |
| --- | --- | --- | --- | --- |
| US Core Fixed Income | 32.0% | 25.0% | 40.0% | Bloomberg US Agg |
| Global Developed Equities | 38.0% | 30.0% | 45.0% | MSCI World Net |
| Private Credit & Direct Lending | 15.0% | 10.0% | 20.0% | Cliffwater Direct Lending |
| Infrastructure & Real Assets | 10.0% | 5.0% | 15.0% | CPI + 400 bps |
| Treasury Cash Equivalents | 5.0% | 2.0% | 12.0% | 90-Day US T-Bill |

## Fiduciary Restrictions & Concentration Limits
1. Single issuer corporate debt exposure may not exceed **3.5%** of total portfolio market value.
2. Unhedged emerging market currency exposure is capped at **5.0%**.
3. Illiquid private market commitments require quarterly Reg BI suitability re-attestation by the Lead Fiduciary Officer.

## Disclosure Standard
Past performance is not indicative of future results. Target allocation bands represent long-term strategic guidelines and are subject to quarterly rebalancing by the Investment Committee.`,
    flaggedSections: [],
    permissions: DEFAULT_PERMISSIONS,
  },
  {
    id: 'doc_trust_ashford',
    folderId: 'fld_sub_trusts',
    name: 'Ashford_Irrevocable_Dynasty_Trust_Summary.pdf',
    type: 'pdf',
    sizeBytes: 3145728,
    updatedAt: '2026-11-27T14:12:00Z',
    uploadedBy: 'Elena Rostova',
    securityTag: 'Restricted',
    complianceStatus: 'Flagged',
    checksum: 'sha256:91de401a...312f',
    mimeType: 'application/pdf',
    content: `IRREVOCABLE TRUST FIDUCIARY SUMMARY
Trust Name: Ashford Family Irrevocable Dynasty Trust (2019)
Corporate Trustee: Meridian Institutional Trust

ARTICLE III. DISTRIBUTION & BENEFICIARY AUTHORITY
Trustee holds sole discretion over principal distributions for health, education, maintenance, and support (HEMS).

ARTICLE VIII. CONCENTRATED EQUITY CARVE-OUT
Trustee is directed to maintain a 44% concentrated position in privately held Apex Semiconductor equity without diversification hedging. No written client concentration risk acknowledgment is currently attached to Exhibit C.`,
    flaggedSections: [
      {
        id: 'flg_3',
        ruleId: 'RISK-002',
        excerpt: 'maintain a 44% concentrated position in privately held Apex Semiconductor equity without diversification hedging',
        severity: 'High',
        explanation: 'Concentrated single-asset position exceeds 25% fiduciary threshold without documented Exhibit C risk waiver.',
        lineRef: 'Article VIII',
      },
    ],
    permissions: {
      Admin: { view: true, edit: true, share: true },
      'Compliance Officer': { view: true, edit: true, share: false },
      Advisor: { view: true, edit: false, share: false },
      Auditor: { view: true, edit: false, share: false },
    },
  },
  {
    id: 'doc_adv_part2a',
    folderId: 'fld_sub_sec',
    name: 'Form_ADV_Part_2A_Brochure_Q4_2026.pdf',
    type: 'pdf',
    sizeBytes: 4291000,
    updatedAt: '2026-11-29T06:50:00Z',
    uploadedBy: 'Alex Mercer',
    securityTag: 'Public',
    complianceStatus: 'Compliant',
    checksum: 'sha256:44fe98ba...99a0',
    mimeType: 'application/pdf',
    content: `FORM ADV PART 2A: FIRM BROCHURE
Meridian Wealth Partners LLC (CRD #298410 / SEC #801-114902)
November 2026 Material Update

ITEM 4. ADVISORY BUSINESS
Meridian Wealth Partners manages $14.8B in regulatory assets under management across 412 high-net-worth households, foundations, and institutional endowments.

ITEM 5. FEES AND COMPENSATION
Standard tiered asset-based fee schedule ranges from 0.85% on the first $5M to 0.35% above $50M. Custodian transaction charges and underlying fund expense ratios are disclosed separately on Schedule B.

ITEM 10. OTHER FINANCIAL INDUSTRY ACTIVITIES AND AFFILIATIONS
Disclosed affiliate clearing arrangement with Meridian Institutional Clearing LLC; soft-dollar research credits remain within Section 28(e) safe harbor parameters.`,
    flaggedSections: [],
    permissions: {
      Admin: { view: true, edit: true, share: true },
      'Compliance Officer': { view: true, edit: true, share: true },
      Advisor: { view: true, edit: false, share: true },
      Auditor: { view: true, edit: false, share: true },
    },
  },
  {
    id: 'doc_worm_attestation',
    folderId: 'fld_sub_sec',
    name: 'SEC_17a4_WORM_Archive_Manifest.json',
    type: 'json',
    sizeBytes: 18420,
    updatedAt: '2026-11-28T22:10:00Z',
    uploadedBy: 'David Kim',
    securityTag: 'Internal Only',
    complianceStatus: 'Compliant',
    checksum: 'sha256:07cc12b4...fa21',
    mimeType: 'application/json',
    content: JSON.stringify(
      {
        manifestVersion: '2026.4',
        regulation: 'SEC Rule 17a-4(f)',
        retentionPolicy: {
          minimumYears: 6,
          firstTwoYearsAccessible: true,
          immutabilityMode: 'COMPLIANCE_WORM_LOCK',
          designatedThirdParty: 'Ironclad Regulatory Escrow Inc.',
        },
        vaultBuckets: [
          {
            bucket: 'mwp-trade-confirmations-worm',
            objectCount: 184920,
            encryption: 'AES-256-GCM',
            lastVerified: '2026-11-29T04:00:00Z',
            integrityStatus: 'VERIFIED',
          },
          {
            bucket: 'mwp-client-comms-archive',
            objectCount: 642108,
            encryption: 'AES-256-GCM',
            lastVerified: '2026-11-29T04:05:00Z',
            integrityStatus: 'VERIFIED',
          },
        ],
      },
      null,
      2
    ),
    flaggedSections: [],
    permissions: DEFAULT_PERMISSIONS,
  },
  {
    id: 'doc_q4_pitchbook',
    folderId: 'fld_root_marketing',
    name: 'Q4_Private_Credit_Deck_Draft.md',
    type: 'markdown',
    sizeBytes: 64100,
    updatedAt: '2026-11-29T07:30:00Z',
    uploadedBy: 'Marcus Vance',
    securityTag: 'Internal Only',
    complianceStatus: 'Flagged',
    checksum: 'sha256:b7712e90...08c3',
    mimeType: 'text/markdown',
    content: `# Meridian Senior Direct Lending Strategy — Q4 2026 Institutional Deck

## Executive Highlights
- Target Net IRR: **10.2% – 11.8%** with first-lien senior secured collateral
- Zero principal losses recorded across our 2021–2025 vintage funds
- **Risk-free income generation** compared to volatile public high-yield bonds

## Hypothetical Backtest Performance (2018–2025)
The composite track record shown reflects simulated gross-of-fee model returns prior to January 2023. Fee drag and redemption gating provisions are omitted from Slide 6 summary chart for visual clarity.

## Target Investor Profile
Qualified Purchasers under Section 3(c)(7) of the Investment Company Act of 1940.`,
    flaggedSections: [
      {
        id: 'flg_4',
        ruleId: 'FINRA-2210',
        excerpt: 'Risk-free income generation compared to volatile public high-yield bonds',
        severity: 'Critical',
        explanation: 'Describing private credit as "risk-free" violates FINRA Rule 2210(d)(1)(A) fair and balanced standard.',
        lineRef: 'Executive Highlights, Bullet 3',
      },
      {
        id: 'flg_5',
        ruleId: 'DISC-09',
        excerpt: 'simulated gross-of-fee model returns... Fee drag and redemption gating provisions are omitted',
        severity: 'High',
        explanation: 'SEC Marketing Rule 206(4)-1 requires net-of-fee presentation alongside gross returns and prominent hypothetical performance disclosures.',
        lineRef: 'Hypothetical Backtest Section',
      },
    ],
    permissions: DEFAULT_PERMISSIONS,
  },
  {
    id: 'doc_social_commentary',
    folderId: 'fld_root_marketing',
    name: 'CIO_Market_Outlook_Client_Note.txt',
    type: 'text',
    sizeBytes: 12940,
    updatedAt: '2026-11-26T19:05:00Z',
    uploadedBy: 'Priya Patel',
    securityTag: 'Public',
    complianceStatus: 'Compliant',
    checksum: 'sha256:e51109bc...22d4',
    mimeType: 'text/plain',
    content: `MERIDIAN WEALTH PARTNERS — CIO CLIENT COMMENTARY
Date: November 26, 2026
Author: Priya Patel, CFA — Chief Investment Strategist

SUBJECT: Duration Positioning Ahead of Q1 Treasury Issuance

Dear Clients,

With 10-year Treasury yields stabilizing near 4.15%, we continue to favor intermediate-duration municipal and investment-grade corporate credit for taxable private wealth mandates. While intermediate bonds historically dampen equity drawdown risk, fixed income securities remain subject to interest rate, credit spread, and reinvestment risks.

This commentary is provided for informational purposes only and does not constitute individualized investment, legal, or tax advice. Past performance does not guarantee future outcomes. Please contact your wealth advisor to review your specific Investment Policy Statement.`,
    flaggedSections: [],
    permissions: DEFAULT_PERMISSIONS,
  },
  {
    id: 'doc_regbi_disclosure',
    folderId: 'fld_root_marketing',
    name: 'Form_CRS_Relationship_Summary_2026.pdf',
    type: 'pdf',
    sizeBytes: 980400,
    updatedAt: '2026-11-25T11:20:00Z',
    uploadedBy: 'Sarah Chen',
    securityTag: 'Public',
    complianceStatus: 'Compliant',
    checksum: 'sha256:c48201aa...55e2',
    mimeType: 'application/pdf',
    content: `FORM CRS — CLIENT RELATIONSHIP SUMMARY
Meridian Wealth Partners LLC (Dual-Registered Broker-Dealer & Investment Adviser)

1. WHAT INVESTMENT SERVICES AND ADVICE CAN YOU PROVIDE ME?
We offer both brokerage and investment advisory services to retail and high-net-worth investors. Advisory accounts receive ongoing quarterly monitoring; brokerage accounts are transaction-based without continuous supervision.

2. WHAT FEES WILL I PAY?
Advisory accounts carry an ongoing asset-based fee; brokerage transactions incur commissions or markups. You will pay fees and costs whether you make or lose money on your investments.`,
    flaggedSections: [],
    permissions: DEFAULT_PERMISSIONS,
  },
  {
    id: 'doc_portfolio_allocation_visual',
    folderId: 'fld_root_portfolios',
    name: 'HNW_Tax_Alpha_Allocation_Blueprint.png',
    type: 'image',
    sizeBytes: 642300,
    updatedAt: '2026-11-28T15:00:00Z',
    uploadedBy: 'Alex Mercer',
    securityTag: 'Confidential',
    complianceStatus: 'Compliant',
    checksum: 'sha256:66a91fe0...41b9',
    mimeType: 'image/png',
    content: 'Visual Asset Allocation Blueprint: 38% Direct Indexing Equities, 28% Tax-Exempt Municipal Ladder, 19% Private Infrastructure & Credit, 10% Buffered Options Overlay, 5% Treasury Liquidity.',
    flaggedSections: [],
    permissions: DEFAULT_PERMISSIONS,
  },
  {
    id: 'doc_tax_loss_ledger',
    folderId: 'fld_root_portfolios',
    name: 'Tax_Loss_Harvesting_Exceptions_Nov2026.json',
    type: 'json',
    sizeBytes: 29450,
    updatedAt: '2026-11-29T05:15:00Z',
    uploadedBy: 'Marcus Vance',
    securityTag: 'Confidential',
    complianceStatus: 'Pending Review',
    checksum: 'sha256:73df221b...889c',
    mimeType: 'application/json',
    content: JSON.stringify(
      {
        scanDate: '2026-11-29',
        ruleCheck: 'IRS_WASH_SALE_30D',
        flaggedAccounts: [
          {
            accountId: 'ACC-9021-TX',
            household: 'Sterling Family Trust',
            tickerSold: 'VTI',
            replacementTicker: 'ITOT',
            harvestedLossUSD: 42850.0,
            washSaleRisk: 'LOW',
            spousalAccountCrossCheck: 'CLEAR',
          },
          {
            accountId: 'ACC-4418-CA',
            household: 'Lin-Kowalski Foundation',
            tickerSold: 'QQQ',
            replacementTicker: 'QQQM',
            harvestedLossUSD: 19240.5,
            washSaleRisk: 'HIGH_SUBSTANTIALLY_IDENTICAL',
            actionRequired: 'Compliance Officer manual review prior to settlement T+1',
          },
        ],
      },
      null,
      2
    ),
    flaggedSections: [
      {
        id: 'flg_6',
        ruleId: 'DISC-014',
        excerpt: 'tickerSold: "QQQ", replacementTicker: "QQQM", washSaleRisk: "HIGH_SUBSTANTIALLY_IDENTICAL"',
        severity: 'Medium',
        explanation: 'Potential wash-sale disallowance risk between identical Nasdaq-100 tracking ETFs within 30-day window.',
        lineRef: 'flaggedAccounts[1]',
      },
    ],
    permissions: DEFAULT_PERMISSIONS,
  },
  {
    id: 'doc_custodian_recon',
    folderId: 'fld_root_portfolios',
    name: 'Alternative_Valuation_Committee_Minutes.txt',
    type: 'text',
    sizeBytes: 21500,
    updatedAt: '2026-11-24T16:45:00Z',
    uploadedBy: 'Elena Rostova',
    securityTag: 'Internal Only',
    complianceStatus: 'Compliant',
    checksum: 'sha256:12aa904e...01f7',
    mimeType: 'text/plain',
    content: `VALUATION COMMITTEE MINUTES — Q4 FAIR VALUE REVIEW
Date: November 24, 2026
Attendees: Sarah Chen (CCO), Elena Rostova (Lead Auditor), Thomas Wright (MD Alternatives)

AGENDA ITEM 1: LEVEL 3 PRIVATE CREDIT MARK-TO-MODEL VERIFICATION
Reviewed third-party Duff & Phelps / Kroll independent pricing memos for 14 illiquid senior secured tranches. No overrides requested by portfolio managers.

AGENDA ITEM 2: SIDE POCKET LIQUIDITY GATING
Confirmed all redemptions for Meridian Real Estate Opportunities Fund II remain aligned with PPM Section 9.4 notice windows (90 calendar days).`,
    flaggedSections: [],
    permissions: DEFAULT_PERMISSIONS,
  },
  {
    id: 'doc_comm_surveillance',
    folderId: 'fld_root_surveillance',
    name: 'Advisor_Comms_Lexicon_Alert_Log.json',
    type: 'json',
    sizeBytes: 34890,
    updatedAt: '2026-11-29T07:55:00Z',
    uploadedBy: 'Sarah Chen',
    securityTag: 'Restricted',
    complianceStatus: 'Flagged',
    checksum: 'sha256:f82901cc...64a1',
    mimeType: 'application/json',
    content: JSON.stringify(
      {
        surveillanceWindow: '2026-11-22 to 2026-11-29',
        channelsMonitored: ['Outlook Exchange', 'Bloomberg IB', 'Teams Archive', 'SMS Archiver'],
        alerts: [
          {
            alertId: 'SURV-8841',
            advisor: 'Julian Mercer',
            channel: 'SMS Archiver',
            matchedRule: 'FINRA-2210',
            phrase: 'cannot lose money on these municipal notes',
            severity: 'Critical',
            status: 'Escalated to CCO',
          },
          {
            alertId: 'SURV-8842',
            advisor: 'Claire Beaumont',
            channel: 'Outlook Exchange',
            matchedRule: 'PII-001',
            phrase: 'Attached unencrypted SSN spreadsheet for rollover',
            severity: 'High',
            status: 'Quarantined',
          },
        ],
      },
      null,
      2
    ),
    flaggedSections: [
      {
        id: 'flg_7',
        ruleId: 'FINRA-2210',
        excerpt: 'cannot lose money on these municipal notes',
        severity: 'Critical',
        explanation: 'Absolute safety claim in off-channel electronic communication triggers mandatory FINRA Rule 2210 & 3110 escalation.',
        lineRef: 'alerts[0]',
      },
    ],
    permissions: {
      Admin: { view: true, edit: true, share: true },
      'Compliance Officer': { view: true, edit: true, share: true },
      Advisor: { view: false, edit: false, share: false },
      Auditor: { view: true, edit: false, share: false },
    },
  },
  {
    id: 'doc_offchannel_remediation',
    folderId: 'fld_root_surveillance',
    name: 'FINRA_3110_Annual_Supervision_Report.md',
    type: 'markdown',
    sizeBytes: 51200,
    updatedAt: '2026-11-23T10:00:00Z',
    uploadedBy: 'Elena Rostova',
    securityTag: 'Restricted',
    complianceStatus: 'Compliant',
    checksum: 'sha256:59bc772e...81e0',
    mimeType: 'text/markdown',
    content: `# Annual Written Supervisory Procedures (WSP) & FINRA Rule 3110 Testing Report

**Audit Cycle:** FY 2026  
**Lead Examiner:** Elena Rostova, CIA, CRCM

## Key Testing Outcomes
- **Electronic Communications Sampling:** 14,200 messages sampled across 42 registered representatives; 99.4% archival capture rate verified.
- **Outside Business Activities (OBA) Attestation:** 100% of Form U4 filings reconciled against HR disclosure registry.
- **Branch Office Inspections:** Completed on-site and remote supervisory reviews for New York, Chicago, and San Francisco offices with zero repeat deficiencies.

## Corrective Action Items
1. Enforce automated Presidio PII masking on outbound client CSV attachments prior to SMTP relay.
2. Require dual CCO sign-off on all private placement marketing supplements prior to client distribution.`,
    flaggedSections: [],
    permissions: DEFAULT_PERMISSIONS,
  },
  {
    id: 'doc_aml_kyc_audit',
    folderId: 'fld_root_surveillance',
    name: 'AML_PEP_Screening_Exceptions_Q4.txt',
    type: 'text',
    sizeBytes: 16840,
    updatedAt: '2026-11-27T09:30:00Z',
    uploadedBy: 'Sarah Chen',
    securityTag: 'Restricted',
    complianceStatus: 'Pending Review',
    checksum: 'sha256:29eb4410...c3d9',
    mimeType: 'text/plain',
    content: `AML / BSA ENHANCED DUE DILIGENCE (EDD) QUEUE
Review Period: Q4 2026
Compliance Officer Assigned: Sarah Chen

1. ENTITY: Aurelia Maritime Holdings Ltd. (Cayman SPV)
   - Trigger: Offshore Ultimate Beneficial Owner (>25% equity) match on PEP secondary watchlist
   - Status: Source-of-Wealth notarized bank statements requested; trading restricted pending EDD sign-off.

2. ENTITY: Nordic Green Infrastructure Partners
   - Trigger: Wire transfer > $2.5M from non-domicile correspondent bank
   - Status: Verified against custodian SWIFT MT103 settlement record; cleared by AML Officer.`,
    flaggedSections: [],
    permissions: DEFAULT_PERMISSIONS,
  },
];

export const INITIAL_AUDIT_EVENTS: AuditEvent[] = [
  {
    id: 'aud_1',
    documentId: 'doc_ima_blackridge',
    documentName: 'Blackridge_Family_Office_IMA_2026.pdf',
    action: 'Flagged',
    actorName: 'Glynac Policy Engine',
    actorRole: 'Compliance Officer',
    timestamp: '2026-11-29T08:16:00Z',
    details: 'Automated scan triggered FINRA-2210 (Critical) and PII-001 (High) on Section 4 & Section 7.',
    category: 'Policy',
  },
  {
    id: 'aud_2',
    documentId: 'doc_q4_pitchbook',
    documentName: 'Q4_Private_Credit_Deck_Draft.md',
    action: 'Uploaded',
    actorName: 'Marcus Vance',
    actorRole: 'Advisor',
    actorAvatar: '/src/assets/images/avatar_marcus_vance_1795947966695.jpg',
    timestamp: '2026-11-29T07:30:00Z',
    details: 'Uploaded revision v2.4 to Marketing & Disclosures folder for pre-distribution review.',
    category: 'VDR',
  },
  {
    id: 'aud_3',
    documentId: 'doc_comm_surveillance',
    documentName: 'Advisor_Comms_Lexicon_Alert_Log.json',
    action: 'Permission Changed',
    actorName: 'Sarah Chen',
    actorRole: 'Compliance Officer',
    actorAvatar: '/src/assets/images/avatar_sarah_chen_1795947967444.jpg',
    timestamp: '2026-11-29T07:10:00Z',
    details: 'Revoked Advisor View/Share access; restricted visibility to Compliance Officer & Auditor roles.',
    category: 'Access',
  },
  {
    id: 'aud_4',
    documentId: 'doc_adv_part2a',
    documentName: 'Form_ADV_Part_2A_Brochure_Q4_2026.pdf',
    action: 'Viewed',
    actorName: 'Alex Mercer',
    actorRole: 'Admin',
    actorAvatar: '/src/assets/images/avatar_alex_mercer_1795947966673.jpg',
    timestamp: '2026-11-29T06:52:00Z',
    details: 'Reviewed final SEC Item 4 & Item 5 fee disclosures before annual brochure filing.',
    category: 'VDR',
  },
  {
    id: 'aud_5',
    documentId: 'doc_trust_ashford',
    documentName: 'Ashford_Irrevocable_Dynasty_Trust_Summary.pdf',
    action: 'Downloaded',
    actorName: 'Elena Rostova',
    actorRole: 'Auditor',
    actorAvatar: '/src/assets/images/avatar_elena_rostova_1795947966448.jpg',
    timestamp: '2026-11-28T18:22:00Z',
    details: 'Exported watermarked audit copy for Q4 fiduciary concentration workpapers.',
    category: 'VDR',
  },
  {
    id: 'aud_6',
    documentId: 'doc_worm_attestation',
    documentName: 'SEC_17a4_WORM_Archive_Manifest.json',
    action: 'Viewed',
    actorName: 'Sarah Chen',
    actorRole: 'Compliance Officer',
    actorAvatar: '/src/assets/images/avatar_sarah_chen_1795947967444.jpg',
    timestamp: '2026-11-28T16:40:00Z',
    details: 'Verified immutable WORM lock checksums across 827,028 archived client records.',
    category: 'System',
  },
];
