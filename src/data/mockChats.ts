import { ChatThread, Citation } from '../types';

export const CITATION_LIBRARY: Record<string, Citation> = {
  'FINRA-2210': {
    id: 'cit_finra_2210',
    label: 'FINRA Rule 2210 §4',
    sourceName: 'FINRA Rule 2210 — Communications with the Public (Simulated Reference)',
    sectionRef: '2210(d)(1)(A)–(B) · Content Standards',
    excerpt:
      'All member communications must be based on principles of fair dealing and good faith, must be fair and balanced, and must provide a sound basis for evaluating the facts. No member may predict or project performance, imply that past performance will recur, or make any exaggerated or unwarranted claim.',
    docLinkLabel: 'Open Blackridge IMA Flagged Section',
    linkedDocId: 'doc_ima_blackridge',
  },
  'SEC-17a-4': {
    id: 'cit_sec_17a4',
    label: 'SEC Rule 17a-4',
    sourceName: '17 CFR § 240.17a-4 — Records Preservation (Simulated Reference)',
    sectionRef: '17a-4(b)(4) & 17a-4(f) · Electronic WORM Storage',
    excerpt:
      'Broker-dealers and dual-registered wealth advisors must preserve originals of all communications received and copies of all communications sent for a period of not less than 3 to 6 years in non-rewriteable, non-erasable (WORM) or audit-trail compliant electronic format.',
    docLinkLabel: 'Inspect SEC 17a-4 WORM Manifest',
    linkedDocId: 'doc_worm_attestation',
  },
  'SEC-MARKETING': {
    id: 'cit_sec_marketing',
    label: 'SEC Rule 206(4)-1',
    sourceName: 'IAA Marketing Rule 206(4)-1 (Simulated Reference)',
    sectionRef: '§275.206(4)-1(d) · Hypothetical & Net Performance',
    excerpt:
      'An investment adviser may not include any gross performance in an advertisement unless the advertisement also presents net performance with at least equal prominence and calculated over the same time period and methodology.',
    docLinkLabel: 'Inspect Q4 Private Credit Deck',
    linkedDocId: 'doc_q4_pitchbook',
  },
  'PII-GDPR': {
    id: 'cit_pii_001',
    label: 'SEC Reg S-P §248.30',
    sourceName: 'Regulation S-P — Safeguarding Customer Information (Simulated Reference)',
    sectionRef: '17 CFR § 248.30 · Safeguards Rule',
    excerpt:
      'Every registered investment adviser and broker-dealer must adopt written policies and procedures that address administrative, technical, and physical safeguards for the protection of customer TINs, account numbers, and nonpublic personal financial information.',
    docLinkLabel: 'Inspect Tax ID Flag in Blackridge IMA',
    linkedDocId: 'doc_ima_blackridge',
  },
  'REG-BI': {
    id: 'cit_reg_bi',
    label: 'Reg BI §240.15l-1',
    sourceName: 'SEC Regulation Best Interest (Simulated Reference)',
    sectionRef: 'Care Obligation & Concentration Risk',
    excerpt:
      'A broker-dealer or dual-registered advisor must exercise reasonable diligence, care, and skill to understand potential risks, rewards, and costs associated with a concentrated asset recommendation and document suitability.',
    docLinkLabel: 'Open Ashford Dynasty Trust Summary',
    linkedDocId: 'doc_trust_ashford',
  },
};

const now = Date.now();
const hoursAgo = (h: number) => new Date(now - h * 3600 * 1000).toISOString();
const daysAgo = (d: number) => new Date(now - d * 86400 * 1000).toISOString();

export const INITIAL_CHAT_THREADS: ChatThread[] = [
  {
    id: 'thr_blackridge_ima',
    title: 'Blackridge IMA Promissory Return Audit',
    pinned: true,
    createdAt: hoursAgo(4),
    updatedAt: hoursAgo(1),
    attachedContextDocIds: ['doc_ima_blackridge'],
    messages: [
      {
        id: 'msg_1',
        role: 'user',
        content:
          'Review `Blackridge_Family_Office_IMA_2026.pdf` for FINRA 2210 violations and unmasked client PII before we route it for partner signature.',
        timestamp: hoursAgo(3.5),
      },
      {
        id: 'msg_2',
        role: 'assistant',
        content: `### Simulated Compliance Assessment: Blackridge Family Office IMA

I identified **two material compliance findings** that block execution until remediated:

1. **Prohibited Guaranteed Yield Claim (Critical)** — Section 4 states the Global Macro Sleeve is *"projected to deliver a guaranteed 11.5% annualized net yield regardless of Treasury rate volatility."* Promissory return guarantees violate [FINRA Rule 2210 §4] content standards.
2. **Unmasked Taxpayer & Settlement Identifiers (High)** — Section 7 exposes raw TIN (\`84-2910482\`) and settlement routing/account numbers in plain body text, creating a safeguard exposure under [SEC Reg S-P §248.30].

| Section | Rule Code | Severity | Recommended Redline |
| --- | --- | --- | --- |
| Section 4, Para 1 | \`FINRA-2210\` | Critical | Replace "guaranteed 11.5%" with "target return objective; principal not guaranteed" |
| Section 7, Line 1 | \`PII-001\` | High | Tokenize TIN & account numbers; move to encrypted Schedule C |
| Section 11 | \`SEC-17a-4\` | Compliant | Retain existing 6-year WORM archival clause [SEC Rule 17a-4] |

\`\`\`json
{
  "documentId": "doc_ima_blackridge",
  "releaseGate": "BLOCKED",
  "requiredSignoff": ["Chief Compliance Officer", "Tax Counsel"]
}
\`\`\`

*Note: This is a simulated compliance review prototype and does not constitute formal legal advice.*`,
        timestamp: hoursAgo(3.4),
        citations: [CITATION_LIBRARY['FINRA-2210'], CITATION_LIBRARY['PII-GDPR'], CITATION_LIBRARY['SEC-17a-4']],
        feedback: 'up',
      },
      {
        id: 'msg_3',
        role: 'user',
        content: 'Draft compliant replacement wording for Section 4 that preserves the target allocation context.',
        timestamp: hoursAgo(1.2),
      },
      {
        id: 'msg_4',
        role: 'assistant',
        content: `Below is compliant alternative language aligned with [FINRA Rule 2210 §4] and institutional fiduciary standards:

- **Proposed Section 4 Language:** *"Advisory fee is assessed quarterly at 65 bps on Assets Under Management above $25,000,000. The Global Macro Sleeve pursues a long-term return objective of 11.5% annualized net of fees; however, returns are not guaranteed, and performance remains subject to interest rate volatility, credit spreads, and potential loss of principal."*
- **Required Exhibit Addition:** Attach the standard **Risk Factor Disclosure Annex** before distributing to the Blackridge investment committee.`,
        timestamp: hoursAgo(1.0),
        citations: [CITATION_LIBRARY['FINRA-2210']],
        feedback: null,
      },
    ],
  },
  {
    id: 'thr_private_credit_deck',
    title: 'Q4 Private Credit Pitchbook Net-of-Fee Check',
    pinned: false,
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
    attachedContextDocIds: ['doc_q4_pitchbook'],
    messages: [
      {
        id: 'msg_5',
        role: 'user',
        content: 'Identify potential disclosure violations in `Q4_Private_Credit_Deck_Draft.md`.',
        timestamp: daysAgo(1),
      },
      {
        id: 'msg_6',
        role: 'assistant',
        content: `### Disclosure Review: Q4 Private Credit Deck Draft

Two high-priority items require revision prior to Qualified Purchaser circulation:

- **Misleading Safety Claim:** Calling the strategy *"risk-free income generation"* contradicts first-lien credit default and illiquidity risks under [FINRA Rule 2210 §4].
- **Gross-Only Hypothetical Backtest:** Slide 6 omits net-of-fee calculations and redemption gating provisions. Under [SEC Rule 206(4)-1], hypothetical backtested performance requires equal prominence for **net performance** and explicit methodology assumptions.

| Slide / Section | Finding | Required Action |
| --- | --- | --- |
| Executive Highlights | Uses phrase "risk-free" | Remove absolute safety claim; add credit & liquidity risk bullets |
| Hypothetical Backtest | Gross-of-fee only | Add net IRR column deducting 1.25% management + 15% carry |`,
        timestamp: daysAgo(1),
        citations: [CITATION_LIBRARY['FINRA-2210'], CITATION_LIBRARY['SEC-MARKETING']],
        feedback: null,
      },
    ],
  },
  {
    id: 'thr_ashford_concentration',
    title: 'Ashford Trust Concentrated Equity Waiver',
    pinned: false,
    createdAt: daysAgo(3),
    updatedAt: daysAgo(3),
    attachedContextDocIds: ['doc_trust_ashford'],
    messages: [
      {
        id: 'msg_7',
        role: 'user',
        content: 'Does the 44% Apex Semiconductor holding in Ashford Dynasty Trust trigger a Reg BI or fiduciary exception?',
        timestamp: daysAgo(3),
      },
      {
        id: 'msg_8',
        role: 'assistant',
        content: `Yes. Maintaining a **44% single-issuer equity concentration** exceeds Meridian's internal 25% fiduciary diversification threshold (\`RISK-002\`).

To remain compliant with [Reg BI §240.15l-1] Care Obligations:
- Obtain a signed **Concentrated Position Retention Directive (Exhibit C)** from the trust protector.
- Document quarterly volatility stress-test results and collar/hedging alternatives declined by the client.`,
        timestamp: daysAgo(3),
        citations: [CITATION_LIBRARY['REG-BI']],
        feedback: 'up',
      },
    ],
  },
  {
    id: 'thr_worm_retention',
    title: 'SEC 17a-4 WORM Retention Audit Prep',
    pinned: false,
    createdAt: daysAgo(5),
    updatedAt: daysAgo(5),
    attachedContextDocIds: ['doc_worm_attestation'],
    messages: [
      {
        id: 'msg_9',
        role: 'user',
        content: 'Summarize our WORM archive compliance posture from the latest manifest.',
        timestamp: daysAgo(5),
      },
      {
        id: 'msg_10',
        role: 'assistant',
        content: `The November 2026 WORM manifest confirms **827,028 immutable records** across trade confirmations and client communications are locked under \`COMPLIANCE_WORM_LOCK\` with **6-year retention** and AES-256-GCM encryption, satisfying [SEC Rule 17a-4].`,
        timestamp: daysAgo(5),
        citations: [CITATION_LIBRARY['SEC-17a-4']],
        feedback: null,
      },
    ],
  },
];

export function generateSimulatedComplianceReply(
  prompt: string,
  attachedNames: string[]
): { content: string; citations: Citation[] } {
  const lower = prompt.toLowerCase();
  const contextLine =
    attachedNames.length > 0
      ? `\n\n**Attached Context Analyzed:** ${attachedNames.map((n) => `\`${n}\``).join(', ')}`
      : '';

  if (
    lower.includes('finra') ||
    lower.includes('2210') ||
    lower.includes('marketing') ||
    lower.includes('disclosure') ||
    lower.includes('guaranteed') ||
    lower.includes('violation')
  ) {
    return {
      content: `### Simulated FINRA 2210 & Violation Detection Analysis${contextLine}

Based on our simulated compliance rulebook, communications and agreements must satisfy three core regulatory checks:

1. **Prohibited Guaranteed Return Clauses:** Remove any absolute or promissory phrasing (*"guaranteed"*, *"risk-free"*, *"assured yield"*) per [FINRA Rule 2210 §4].
2. **Net-of-Fee Performance Prominence:** Any gross return illustration must display net-of-fee figures side-by-side over identical horizons under [SEC Rule 206(4)-1].
3. **Immutable Supervisory Sign-Off:** Archive final approved collateral and reviewer timestamps in WORM storage under [SEC Rule 17a-4].

| Rule Reference | Check Type | Recommended Control |
| --- | --- | --- |
| \`FINRA-2210\` | Promissory Claims | Run substring lexicon scan before PDF export |
| \`DISC-09\` | Fee Transparency | Verify net IRR table footnote accuracy |

*Simulated prototype output — verify all regulatory interpretations with your Chief Compliance Officer.*`,
      citations: [CITATION_LIBRARY['FINRA-2210'], CITATION_LIBRARY['SEC-MARKETING'], CITATION_LIBRARY['SEC-17a-4']],
    };
  }

  if (lower.includes('pii') || lower.includes('ssn') || lower.includes('tin') || lower.includes('privacy')) {
    return {
      content: `### Simulated PII & Reg S-P Safeguard Assessment${contextLine}

Our Presidio pattern check scans for unmasked customer identifiers including SSNs, EIN/TINs, routing codes, and custodian account numbers:

- **Exposure Check:** Any document carrying plain-text TINs or bank settlement numbers must be classified **Restricted** and isolated under [SEC Reg S-P §248.30].
- **Remediation Steps:** Enable **Presidio PII Masking** in the Admin Console and relocate sensitive beneficiary tax schedules into encrypted client annexes.

\`\`\`json
{
  "policy": "PII-001",
  "recommendedClassification": "Restricted",
  "maskingMode": "PRESIDIO_TOKENIZE"
}
\`\`\`

*Simulated prototype output — not formal legal or cybersecurity counsel.*`,
      citations: [CITATION_LIBRARY['PII-GDPR']],
    };
  }

  if (
    lower.includes('agreement') ||
    lower.includes('risk') ||
    lower.includes('summarize') ||
    lower.includes('review') ||
    lower.includes('regulatory')
  ) {
    return {
      content: `### Simulated Agreement & Risk Summary${contextLine}

I evaluated the requested wealth management material against Meridian's active compliance policy tree:

1. **Fiduciary & Suitability Alignment:** Verify client risk tolerance, liquidity horizon, and single-asset concentration (<25%) match the Investment Policy Statement under [Reg BI §240.15l-1].
2. **Promissory Return Language:** Flagged any unhedged return projections lacking standard market-loss disclaimers per [FINRA Rule 2210 §4].
3. **Recordkeeping Readiness:** Ensure executed agreements are hashed and committed to WORM archival storage per [SEC Rule 17a-4].

- **Next Recommended Action:** Open the document in the **Virtual Data Room** to inspect highlighted clauses or adjust role-based sharing permissions.

*Simulated prototype output — clearly labeled for evaluation purposes only.*`,
      citations: [CITATION_LIBRARY['REG-BI'], CITATION_LIBRARY['FINRA-2210'], CITATION_LIBRARY['SEC-17a-4']],
    };
  }

  return {
    content: `### Simulated Compliance Workspace Guidance${contextLine}

Here is a structured regulatory breakdown tailored to your inquiry:

- **Supervisory Standard:** Maintain documented pre-approval workflows and clear audit trails across all client communications under [FINRA Rule 2210 §4].
- **Books & Records:** Preserve versioned drafts, approvals, and client acknowledgments for at least 6 years in immutable storage per [SEC Rule 17a-4].
- **Fiduciary Care:** Confirm fee schedules, conflicts of interest, and concentration exceptions are explicitly acknowledged in writing under [Reg BI §240.15l-1].

*Note: Responses in this workspace prototype are simulated and should not be relied upon as verified legal advice.*`,
    citations: [CITATION_LIBRARY['FINRA-2210'], CITATION_LIBRARY['SEC-17a-4'], CITATION_LIBRARY['REG-BI']],
  };
}
