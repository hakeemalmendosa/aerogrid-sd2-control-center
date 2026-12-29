export interface AcronymDefinition {
  code: string;
  full: string;
  detail: string;
}

export const ACRONYMS: Record<string, AcronymDefinition> = {
  ACFN: {
    code: 'ACFN',
    full: 'Accounting & Finance',
    detail: 'Owns prototype budgeting, itemized BOM, COSO internal controls, ±5% variance detection, CPFH, and 3-year DCF feasibility.',
  },
  AE: {
    code: 'AE',
    full: 'Aerospace Engineering',
    detail: 'Owns the Concept 2 NACA-Duct Camera Pod (≤ 1.80 kg), aerodynamic drag reduction, and KFUPM wind-tunnel bench validation.',
  },
  ISE: {
    code: 'ISE',
    full: 'Industrial & Systems Engineering',
    detail: 'Owns the 5S Battery Swap Station (1.8 m² ≤ 2.0 m²), ergonomic swap jig, operator workflow, and Arena/MILP scheduling.',
  },
  ISOM: {
    code: 'ISOM',
    full: 'Information Systems & Operations Management',
    detail: 'Owns the Third Normal Form (3NF) cloud dashboard, Role-Based Access Control (RBAC), and telemetry sync pipeline (IS3 < 5.0 s).',
  },
  COSO: {
    code: 'COSO',
    full: 'Committee of Sponsoring Organizations (Internal Control Framework)',
    detail: 'Governance framework enforcing Segregation of Duties: 100% mandatory dual approval on all Purchase Orders > SAR 1,000.',
  },
  CPFH: {
    code: 'CPFH',
    full: 'Cost Per Flight Hour',
    detail: 'Variable operating cost per flight hour (IS1 target ≤ SAR 45/hr; Concept 2 baseline = SAR 43/hr).',
  },
  BOM: {
    code: 'BOM',
    full: 'Bill of Materials',
    detail: 'Itemized schedule of physical components, quantities, unit costs (SAR), supplier quotes, and COSO approval tiers.',
  },
  '3NF': {
    code: '3NF',
    full: 'Third Normal Form',
    detail: 'Relational database normalization standard eliminating transitive dependencies and update anomalies in the ISOM telemetry schema.',
  },
  RBAC: {
    code: 'RBAC',
    full: 'Role-Based Access Control',
    detail: 'Security access model separating ACFN Controller, Project Lead / Faculty Advisor, and ISOM Operator permissions.',
  },
  '5S': {
    code: '5S',
    full: 'Sort, Set in Order, Shine, Standardize, Sustain',
    detail: 'Lean workplace organization methodology structuring the 1.8 m² battery swap bench and shadow-board layout.',
  },
  QFD: {
    code: 'QFD',
    full: 'Quality Function Deployment',
    detail: 'Structured matrix translating stakeholder needs into prioritized engineering specs (filtered 21 → 15 specs capturing 95.4% importance).',
  },
  DCF: {
    code: 'DCF',
    full: 'Discounted Cash Flow',
    detail: 'Valuation method discounting projected 3-year net operating cash flows at a 10% Weighted Average Cost of Capital (WACC).',
  },
  NPV: {
    code: 'NPV',
    full: 'Net Present Value',
    detail: 'Present value of future operating cash inflows minus initial CapEx (Base Case = +SAR 32,432).',
  },
  IRR: {
    code: 'IRR',
    full: 'Internal Rate of Return',
    detail: 'Discount rate that yields NPV = 0 (Base Case = 61.9%, exceeding the 10% hurdle rate by > 6×).',
  },
  WACC: {
    code: 'WACC',
    full: 'Weighted Average Cost of Capital',
    detail: 'Benchmark annual discount / hurdle rate used in the 3-year pro-forma DCF model (10.0%).',
  },
  PO: {
    code: 'PO',
    full: 'Purchase Order',
    detail: 'Formal procurement authorization document subject to COSO dual-approval gating whenever amount > SAR 1,000.',
  },
  NACA: {
    code: 'NACA',
    full: 'National Advisory Committee for Aeronautics (Submerged Air Intake)',
    detail: 'Low-drag flush passive air intake geometry used on the Concept 2 camera pod for thermal cooling without airflow separation.',
  },
  SLA: {
    code: 'SLA',
    full: 'Stereolithography (Resin 3D Printing)',
    detail: 'High-precision smooth-surface photopolymer fabrication used for wind-tunnel aerodynamic testing of the Concept 2 pod.',
  },
  PETG: {
    code: 'PETG',
    full: 'Polyethylene Terephthalate Glycol',
    detail: 'Impact- and heat-resistant engineering thermoplastic filament used for structural mounting ribs and swap-jig fixtures.',
  },
  LiPo: {
    code: 'LiPo',
    full: 'Lithium-Polymer High-Discharge Battery',
    detail: 'High-C rechargeable lab benchmark battery pack stored and charged inside a fire-safe LiPo containment bay.',
  },
  IS1: {
    code: 'IS1',
    full: 'Integrated System Spec 1 — Operating CPFH ≤ SAR 45/hr',
    detail: 'Cross-departmental unit economics metric; Concept 2 achieves SAR 43/hr.',
  },
  IS2: {
    code: 'IS2',
    full: 'Integrated System Spec 2 — Endurance Gain ≥ +18% per SAR 1,000',
    detail: 'Aerodynamic-to-cost efficiency metric; Concept 2 achieves +22% per SAR 1,000.',
  },
  IS3: {
    code: 'IS3',
    full: 'Integrated System Spec 3 — End-to-End Telemetry Sync < 5.0 s',
    detail: 'Data handoff latency from ISOM 3NF pipeline into ACFN ledger; Concept 2 achieves 3.2 s.',
  },
};

export type Subsystem = 'AE' | 'ISE' | 'ISOM' | 'ACFN';

export interface BomLineItem {
  id: string;
  category: string;
  categoryPoTotal: number;
  itemName: string;
  subsystem: Subsystem;
  qty: number;
  unit: string;
  unitPriceSar: number;
  supplierRef: string;
  cosoTier: 'Dual Approval (> SAR 1,000 PO)' | 'Standard Approval (≤ SAR 1,000 PO)';
}

export const BUDGET_CAP_SAR = 6000;
export const CONTINGENCY_BUFFER_SAR = 1350;
export const COSO_DUAL_THRESHOLD_SAR = 1000;
export const VARIANCE_THRESHOLD_PCT = 5.0;

/**
 * Itemized Concept 2 Bill of Materials (6 categories, 16 concrete line items)
 * Exact sum = SAR 4,650 + SAR 1,350 (22.5% Contingency Buffer) = SAR 6,000 Cap.
 */
export const BOM_ITEMS: BomLineItem[] = [
  // Category 1: SLA/PETG NACA-Duct Camera Pod & Wind-Tunnel Rig = SAR 1,450 (Dual Approval PO > 1,000)
  {
    id: 'BOM-01',
    category: '1. SLA/PETG NACA-Duct Pod & Wind-Tunnel Rig',
    categoryPoTotal: 1450,
    itemName: 'SLA Tough 2000 Resin Print — Streamlined NACA-Duct Shell (2 halves)',
    subsystem: 'AE',
    qty: 1,
    unit: 'set',
    unitPriceSar: 720,
    supplierRef: 'MakerLab Dammam / KFUPM FabLab SLA Quote (KSA)',
    cosoTier: 'Dual Approval (> SAR 1,000 PO)',
  },
  {
    id: 'BOM-02',
    category: '1. SLA/PETG NACA-Duct Pod & Wind-Tunnel Rig',
    categoryPoTotal: 1450,
    itemName: 'PETG Carbon-Reinforced Internal Ribs & Optical Window Frame',
    subsystem: 'AE',
    qty: 2,
    unit: 'spools + print',
    unitPriceSar: 195,
    supplierRef: '3DPrint Arabia (Khobar, KSA)',
    cosoTier: 'Dual Approval (> SAR 1,000 PO)',
  },
  {
    id: 'BOM-03',
    category: '1. SLA/PETG NACA-Duct Pod & Wind-Tunnel Rig',
    categoryPoTotal: 1450,
    itemName: 'Wind-Tunnel Sting Mount Adapter, Acrylic Optical Dome & Surface Finish Kit',
    subsystem: 'AE',
    qty: 1,
    unit: 'kit',
    unitPriceSar: 340,
    supplierRef: 'Al-Futtaim Industrial / SACO KSA',
    cosoTier: 'Dual Approval (> SAR 1,000 PO)',
  },

  // Category 2: High-C Test Batteries & Safe Charging Pack = SAR 1,100 (Dual Approval PO > 1,000)
  {
    id: 'BOM-04',
    category: '2. High-C Test Batteries & Safe Charging Pack',
    categoryPoTotal: 1100,
    itemName: 'Tattu 6S 5200mAh 45C LiPo Lab Benchmark Battery Packs',
    subsystem: 'AE',
    qty: 2,
    unit: 'packs',
    unitPriceSar: 340,
    supplierRef: 'Tattu Official / HobbyKing MENA Quote',
    cosoTier: 'Dual Approval (> SAR 1,000 PO)',
  },
  {
    id: 'BOM-05',
    category: '2. High-C Test Batteries & Safe Charging Pack',
    categoryPoTotal: 1100,
    itemName: 'ISDT Dual-Channel Smart Balance Charger + 24V Bench PSU',
    subsystem: 'ISE',
    qty: 1,
    unit: 'unit',
    unitPriceSar: 290,
    supplierRef: 'RS Components KSA / Mouser Middle East',
    cosoTier: 'Dual Approval (> SAR 1,000 PO)',
  },
  {
    id: 'BOM-06',
    category: '2. High-C Test Batteries & Safe Charging Pack',
    categoryPoTotal: 1100,
    itemName: 'Fire-Rated LiPo Explosion-Proof Safe Charging Bags & XT90 Connectors',
    subsystem: 'ISE',
    qty: 2,
    unit: 'sets',
    unitPriceSar: 65,
    supplierRef: 'SACO Safety / Local Industrial Supplier (Dhahran)',
    cosoTier: 'Dual Approval (> SAR 1,000 PO)',
  },

  // Category 3: 5S Battery Swap Station Workbench & Jig = SAR 750
  {
    id: 'BOM-07',
    category: '3. 5S Swap Station Workbench, Shadow-Board & Jig',
    categoryPoTotal: 750,
    itemName: 'Compact Steel Frame Lab Bench Top (1.5 m × 1.2 m = 1.8 m² ≤ 2.0 m²)',
    subsystem: 'ISE',
    qty: 1,
    unit: 'bench',
    unitPriceSar: 360,
    supplierRef: 'SACO Hardware Khobar (KSA)',
    cosoTier: 'Standard Approval (≤ SAR 1,000 PO)',
  },
  {
    id: 'BOM-08',
    category: '3. 5S Swap Station Workbench, Shadow-Board & Jig',
    categoryPoTotal: 750,
    itemName: 'High-Density EVA 5S Shadow-Board Foam Cutouts & Floor Zone Marking Tape',
    subsystem: 'ISE',
    qty: 1,
    unit: 'kit',
    unitPriceSar: 170,
    supplierRef: 'Jarir Industrial / Khobar Signage Workshop',
    cosoTier: 'Standard Approval (≤ SAR 1,000 PO)',
  },
  {
    id: 'BOM-09',
    category: '3. 5S Swap Station Workbench, Shadow-Board & Jig',
    categoryPoTotal: 750,
    itemName: 'CNC-Cut PETG Quick-Release Battery Alignment Jig & Toggle Clamps',
    subsystem: 'ISE',
    qty: 1,
    unit: 'assembly',
    unitPriceSar: 220,
    supplierRef: 'KFUPM Mechanical Workshop / Local Hardware KSA',
    cosoTier: 'Standard Approval (≤ SAR 1,000 PO)',
  },

  // Category 4: Telemetry Sensors, Power Meter & Bench DAQ = SAR 600
  {
    id: 'BOM-10',
    category: '4. Telemetry Sensors, Power Meter & Bench DAQ',
    categoryPoTotal: 600,
    itemName: 'ESP32-S3 Telemetry Node + INA228 High-Precision Current/Voltage Sensor',
    subsystem: 'ISOM',
    qty: 2,
    unit: 'modules',
    unitPriceSar: 125,
    supplierRef: 'ElectroPeak / DigiKey Middle East',
    cosoTier: 'Standard Approval (≤ SAR 1,000 PO)',
  },
  {
    id: 'BOM-11',
    category: '4. Telemetry Sensors, Power Meter & Bench DAQ',
    categoryPoTotal: 600,
    itemName: 'Digital Thermal Probes (NACA Intake/Exhaust) & Load-Cell Mass Scale',
    subsystem: 'AE',
    qty: 1,
    unit: 'kit',
    unitPriceSar: 190,
    supplierRef: 'Mouser Middle East',
    cosoTier: 'Standard Approval (≤ SAR 1,000 PO)',
  },
  {
    id: 'BOM-12',
    category: '4. Telemetry Sensors, Power Meter & Bench DAQ',
    categoryPoTotal: 600,
    itemName: 'USB-C Bench DAQ Harness, Shielded Cabling & Enclosure',
    subsystem: 'ISOM',
    qty: 1,
    unit: 'set',
    unitPriceSar: 160,
    supplierRef: 'Al-Baha Electronics (Dammam, KSA)',
    cosoTier: 'Standard Approval (≤ SAR 1,000 PO)',
  },

  // Category 5: Camera Mockup, Vibration Mounts & Fasteners = SAR 450
  {
    id: 'BOM-13',
    category: '5. Camera Payload Mockup, Mounts & Fasteners',
    categoryPoTotal: 450,
    itemName: 'Calibrated Mass-Dummy Camera Payload + Vibration Isolation Dampers',
    subsystem: 'AE',
    qty: 1,
    unit: 'assembly',
    unitPriceSar: 280,
    supplierRef: 'RS Components KSA',
    cosoTier: 'Standard Approval (≤ SAR 1,000 PO)',
  },
  {
    id: 'BOM-14',
    category: '5. Camera Payload Mockup, Mounts & Fasteners',
    categoryPoTotal: 450,
    itemName: 'Aluminum Mounting Rails, M3/M4 Stainless Fasteners & Brass Heat-Set Inserts',
    subsystem: 'AE',
    qty: 1,
    unit: 'assortment',
    unitPriceSar: 170,
    supplierRef: 'Dammam Industrial Fasteners (KSA)',
    cosoTier: 'Standard Approval (≤ SAR 1,000 PO)',
  },

  // Category 6: Cloud Sandbox Tooling, Testing Consumables & Audit Labels = SAR 300
  {
    id: 'BOM-15',
    category: '6. Testing Consumables, Audit Labels & Bench Calibration',
    categoryPoTotal: 300,
    itemName: 'Serialized Asset Barcode / QR Labels for COSO Inventory & 5S Tracking',
    subsystem: 'ACFN',
    qty: 2,
    unit: 'rolls',
    unitPriceSar: 75,
    supplierRef: 'Jarir Bookstore KSA',
    cosoTier: 'Standard Approval (≤ SAR 1,000 PO)',
  },
  {
    id: 'BOM-16',
    category: '6. Testing Consumables, Audit Labels & Bench Calibration',
    categoryPoTotal: 300,
    itemName: 'Wind-Tunnel Smoke/Tuft Flow Visualization Tape, Sandpaper & Safety PPE',
    subsystem: 'AE',
    qty: 1,
    unit: 'kit',
    unitPriceSar: 150,
    supplierRef: 'SACO Khobar (KSA)',
    cosoTier: 'Standard Approval (≤ SAR 1,000 PO)',
  },
];

export interface ConceptCriterion {
  id: string;
  name: string;
  group: 'IS' | 'ACFN' | 'AE' | 'ISE' | 'ISOM';
  weightPct: number; // sums to 100, IS group sums to 45
  ratings: {
    concept1: { score: number; justification: string };
    concept2: { score: number; justification: string };
    concept3: { score: number; justification: string };
  };
}

/**
 * Q3 Concept Scoring Matrix — 8 Criteria, IS = 45% weight
 * Exact Weighted Scores:
 * - Concept 2 (Hybrid NACA-Duct Pod + 5S Swap + 3NF Cloud + COSO): 4.52 / 5.00
 * - Concept 3 (Heavy Modular Pod + Automated Robotic Swap Dock): 3.68 / 5.00
 * - Concept 1 (COTS Baseline Frame + Manual Swap + Flat Sheet): 2.64 / 5.00
 */
export const CONCEPT_CRITERIA: ConceptCriterion[] = [
  {
    id: 'IS1',
    name: 'IS1: Operating Cost Per Flight Hour (≤ SAR 45/hr)',
    group: 'IS',
    weightPct: 16,
    ratings: {
      concept1: {
        score: 3,
        justification: 'Estimated SAR 48/hr due to unfaired drag energy penalty and manual labor overhead; misses ≤ SAR 45/hr target.',
      },
      concept2: {
        score: 5,
        justification: 'Achieves SAR 43/hr (Labor 18 + Battery 12 + Maint 8 + Cloud 5), beating the ≤ SAR 45/hr target with SAR 2/hr margin.',
      },
      concept3: {
        score: 4,
        justification: 'Estimated SAR 45/hr; automated dock lowers operator labor slightly but increases mechanical maintenance reserve.',
      },
    },
  },
  {
    id: 'IS2',
    name: 'IS2: Endurance Gain per SAR 1,000 (≥ +18%)',
    group: 'IS',
    weightPct: 15,
    ratings: {
      concept1: {
        score: 2,
        justification: 'Only +8% gain; blocky COTS housing produces high bluff-body drag in wind-tunnel bench sweeps.',
      },
      concept2: {
        score: 5,
        justification: 'Delivers +22% endurance gain per SAR 1,000 via streamlined SLA/PETG NACA-duct housing (exceeds ≥ +18% target).',
      },
      concept3: {
        score: 4,
        justification: 'Delivers +19% endurance gain; strong aerodynamics diluted by higher hardware fabrication spend.',
      },
    },
  },
  {
    id: 'IS3',
    name: 'IS3: End-to-End Telemetry Sync Latency (< 5.0 s)',
    group: 'IS',
    weightPct: 14,
    ratings: {
      concept1: {
        score: 2,
        justification: 'Manual CSV export/upload averages > 12 s; fails < 5.0 s integrated sync requirement.',
      },
      concept2: {
        score: 4,
        justification: 'Automated JSON/CSV contract ingests in 3.2 s lab benchmark (< 5.0 s target) with 1.8 s safety margin.',
      },
      concept3: {
        score: 4,
        justification: '3.5 s sync latency; extra PLC dock handshaking adds minor polling overhead.',
      },
    },
  },
  {
    id: 'C1',
    name: 'C1: Prototype Budget Cap Compliance (≤ SAR 6,000)',
    group: 'ACFN',
    weightPct: 12,
    ratings: {
      concept1: {
        score: 5,
        justification: 'Lowest upfront spend (~SAR 2,900), leaving wide margin, though failing technical IS1/IS2/IS3 targets.',
      },
      concept2: {
        score: 4,
        justification: 'Itemized BOM of SAR 4,650 (77.5% of cap) preserves a disciplined SAR 1,350 (22.5%) contingency buffer.',
      },
      concept3: {
        score: 2,
        justification: 'Robotic actuators and composite shell push estimated BOM > SAR 6,400, risking C1 cap breach.',
      },
    },
  },
  {
    id: 'S1_S2',
    name: 'S1/S2: COSO Dual Approval & ±5% Variance Auditability',
    group: 'ACFN',
    weightPct: 11,
    ratings: {
      concept1: {
        score: 2,
        justification: 'Ad-hoc spreadsheet tracking lacks preventive > SAR 1,000 hard blocks and immutable audit trails.',
      },
      concept2: {
        score: 5,
        justification: '100% preventive COSO dual-approval enforcement (> SAR 1,000) and ≥ 95% verified ±5% variance detection.',
      },
      concept3: {
        score: 4,
        justification: 'Supports COSO ledger controls, though frequent specialized spare parts complicate standard cost baselines.',
      },
    },
  },
  {
    id: 'AE_MASS',
    name: 'AE: Wind-Tunnel Drag Profile & Pod Mass (≤ 1.80 kg)',
    group: 'AE',
    weightPct: 12,
    ratings: {
      concept1: {
        score: 3,
        justification: 'Light (~1.55 kg) but unfaired brackets create vortex shedding and poor thermal ventilation.',
      },
      concept2: {
        score: 4,
        justification: '1.74 kg (≤ 1.80 kg limit) with flush NACA passive intake/exhaust cooling and repeatable SLA wind-tunnel finish.',
      },
      concept3: {
        score: 5,
        justification: 'Aerospace carbon-composite shell gives lowest drag coefficient, though costly to fabricate within student budget.',
      },
    },
  },
  {
    id: 'ISE_5S',
    name: 'ISE: 5S Battery Swap Ergonomics & Footprint (≤ 2.0 m²)',
    group: 'ISE',
    weightPct: 10,
    ratings: {
      concept1: {
        score: 2,
        justification: 'Unstandardized tabletop swap creates misplaced tools, high cycle-time variance, and poor LiPo containment.',
      },
      concept2: {
        score: 5,
        justification: '1.8 m² compact 5S shadow-board bench with quick-release jig, LiPo safe bay, and clear 2-operator ergonomic zones.',
      },
      concept3: {
        score: 2,
        justification: 'Automated dock housing exceeds 2.4 m² (> 2.0 m² limit) and adds single-point-of-failure jam risk.',
      },
    },
  },
  {
    id: 'ISOM_3NF',
    name: 'ISOM: 3NF Cloud Schema & RBAC Readiness',
    group: 'ISOM',
    weightPct: 10,
    ratings: {
      concept1: {
        score: 2,
        justification: 'Flat unnormalized sheets suffer update anomalies and lack role-based access separation.',
      },
      concept2: {
        score: 4,
        justification: 'Clean 3NF relational model with RBAC roles and zero-cost static JSON/CSV integration contract.',
      },
      concept3: {
        score: 4,
        justification: 'Clean 3NF schema, but requires proprietary PLC middleware drivers increasing integration risk.',
      },
    },
  },
];

export interface QfdSpec {
  rank: number;
  code: string;
  specName: string;
  department: Subsystem | 'IS';
  targetValue: string;
  importancePct: number; // All 21 sum to 100.0; top 15 KEEP sum to 95.4; bottom 6 DROP sum to 4.6
  status: 'KEEP' | 'DROP';
  rationale: string;
}

/**
 * Readable QFD Pareto Explorer — 21 → 15 Specs = 95.4% Importance
 */
export const QFD_SPECS: QfdSpec[] = [
  { rank: 1, code: 'IS1', specName: 'Operating Cost Per Flight Hour (CPFH)', department: 'IS', targetValue: '≤ SAR 45/hr (Base: 43)', importancePct: 10.2, status: 'KEEP', rationale: 'Core unit-economics KPI linking all 4 departments.' },
  { rank: 2, code: 'C1', specName: 'Prototype Total Budget Cap Compliance', department: 'ACFN', targetValue: '≤ SAR 6,000 (BOM: 4,650)', importancePct: 9.4, status: 'KEEP', rationale: 'Hard financial constraint with 22.5% contingency buffer.' },
  { rank: 3, code: 'IS2', specName: 'Aerodynamic Endurance Gain per SAR 1,000', department: 'IS', targetValue: '≥ +18% (Concept 2: +22%)', importancePct: 8.8, status: 'KEEP', rationale: 'Primary value-for-money aerodynamic engineering driver.' },
  { rank: 4, code: 'S2', specName: 'COSO Dual-Approval Enforcement (> SAR 1,000)', department: 'ACFN', targetValue: '100% hard block', importancePct: 8.1, status: 'KEEP', rationale: 'Mandatory preventive internal control against unauthorized spend.' },
  { rank: 5, code: 'IS3', specName: 'End-to-End Telemetry-to-Ledger Sync Latency', department: 'IS', targetValue: '< 5.0 s (Concept 2: 3.2 s)', importancePct: 7.6, status: 'KEEP', rationale: 'Guarantees near-real-time ISOM → ACFN financial visibility.' },
  { rank: 6, code: 'AE1', specName: 'Camera Pod Total Mass Limit', department: 'AE', targetValue: '≤ 1.80 kg (Actual: 1.74 kg)', importancePct: 7.2, status: 'KEEP', rationale: 'Preserves payload flight envelope during wind-tunnel testing.' },
  { rank: 7, code: 'S1', specName: 'Automated ±5% Cost Variance Detection Accuracy', department: 'ACFN', targetValue: '≥ 95% across 50 entries', importancePct: 6.8, status: 'KEEP', rationale: 'Detects cost overruns and split-PO anomalies early.' },
  { rank: 8, code: 'ISE1', specName: '5S Battery Swap Station Footprint', department: 'ISE', targetValue: '≤ 2.0 m² (Actual: 1.8 m²)', importancePct: 6.3, status: 'KEEP', rationale: 'Fits KFUPM bench lab space while supporting 2 operators.' },
  { rank: 9, code: 'S4', specName: '3-Year Pro-Forma Net Present Value (NPV @ 10%)', department: 'ACFN', targetValue: '> SAR 0 (Base: +32,432)', importancePct: 5.9, status: 'KEEP', rationale: 'Demonstrates long-term economic viability under benchmark tariff.' },
  { rank: 10, code: 'ISOM1', specName: 'Third Normal Form (3NF) Schema Integrity', department: 'ISOM', targetValue: '0 transitive anomalies', importancePct: 5.4, status: 'KEEP', rationale: 'Prevents redundant telemetry records and cost double-counting.' },
  { rank: 11, code: 'AE2', specName: 'NACA-Duct Passive Thermal Dissipation', department: 'AE', targetValue: 'ΔT ≤ 12 °C at bench load', importancePct: 4.9, status: 'KEEP', rationale: 'Protects camera electronics without powered cooling fans.' },
  { rank: 12, code: 'ISE2', specName: 'Standardized Battery Swap Cycle Time', department: 'ISE', targetValue: '≤ 60 s (Bench: 42 s)', importancePct: 4.4, status: 'KEEP', rationale: 'Minimizes turnaround downtime via quick-release jig.' },
  { rank: 13, code: 'S5', specName: 'Internal Rate of Return (IRR) & ±20% Sensitivity', department: 'ACFN', targetValue: 'IRR > 10% (Base: 61.9%)', importancePct: 3.9, status: 'KEEP', rationale: 'Proves positive NPV even under -20% downside stress.' },
  { rank: 14, code: 'ISOM2', specName: 'Role-Based Access Control (RBAC) Segregation', department: 'ISOM', targetValue: '3 distinct roles enforced', importancePct: 3.5, status: 'KEEP', rationale: 'Technical enforcement layer supporting COSO governance.' },
  { rank: 15, code: 'ISE3', specName: 'LiPo Fire-Safe Charging Containment Compliance', department: 'ISE', targetValue: '100% fire-rated bay usage', importancePct: 3.0, status: 'KEEP', rationale: 'Non-negotiable lab safety standard for High-C LiPo cells.' },
  // Bottom 6 Dropped Specs = 4.6% total importance
  { rank: 16, code: 'D1', specName: 'Custom Multi-Color Exterior Pod Decals', department: 'AE', targetValue: 'Cosmetic branding', importancePct: 1.1, status: 'DROP', rationale: 'Low functional impact; dropped to protect budget & mass.' },
  { rank: 17, code: 'D2', specName: 'Automated Voice Alert Speaker on Bench', department: 'ISE', targetValue: 'Audio chime module', importancePct: 0.9, status: 'DROP', rationale: 'Redundant with visual 5S shadow-board & dashboard alerts.' },
  { rank: 18, code: 'D3', specName: 'Native iOS/Android Push App Wrapper', department: 'ISOM', targetValue: 'Mobile store binary', importancePct: 0.8, status: 'DROP', rationale: 'Responsive web app on Cloudflare Pages satisfies desktop & tablet.' },
  { rank: 19, code: 'D4', specName: 'Multi-Currency FX Hedge Module', department: 'ACFN', targetValue: 'Live FX API feed', importancePct: 0.7, status: 'DROP', rationale: 'All prototype and benchmark costs are denominated in SAR (pegged).' },
  { rank: 20, code: 'D5', specName: 'Outdoor Weatherproof IP67 Gasket Seal', department: 'AE', targetValue: 'Rain/dust flight seal', importancePct: 0.6, status: 'DROP', rationale: 'Out of scope — strictly lab wind-tunnel validation only.' },
  { rank: 21, code: 'D6', specName: 'Municipal Fleet Dispatch Route Optimizer', department: 'ISE', targetValue: 'City street routing', importancePct: 0.5, status: 'DROP', rationale: 'Explicitly excluded by faculty red lines (no outdoor/municipal deployment).' },
];

export interface FacultyComment {
  id: string;
  evaluator: 'Taha Nasir' | 'Dr. Suhail Hyder' | 'Dr. Omran Alomran' | 'Dr. Saleh Alwahaishi';
  department: Subsystem;
  critique: string;
  closureAction: string;
  owner: string;
  status: 'Closed in App' | 'Action in SD II';
  proofTab: 'tab1' | 'tab2' | 'tab3' | 'tab4' | 'tab5';
  proofLabel: string;
}

export const FACULTY_COMMENTS: FacultyComment[] = [
  {
    id: 'TN-01',
    evaluator: 'Taha Nasir',
    department: 'ACFN',
    critique: 'Prove COSO dual-approval enforcement (> SAR 1,000) works as a live preventive control rather than a slide claim.',
    closureAction: 'Implemented interactive COSO Dual-Approval Gate blocking > SAR 1,000 POs and > SAR 6,000 cumulative spend until 2 distinct roles sign off, with immutable CSV audit trail.',
    owner: 'ACFN',
    status: 'Closed in App',
    proofTab: 'tab1',
    proofLabel: 'Tab 1 — Live COSO Gate & Blocked PO Demo',
  },
  {
    id: 'TN-02',
    evaluator: 'Taha Nasir',
    department: 'ACFN',
    critique: 'Empirically demonstrate automated ±5% variance detection (S1) achieving ≥ 95% accuracy.',
    closureAction: 'Built deterministic 50-entry verification suite testing normal spends, ±4.9% boundaries, ±5.1% to +25% breaches, and split-PO probes with live Confusion Matrix.',
    owner: 'ACFN',
    status: 'Closed in App',
    proofTab: 'tab1',
    proofLabel: 'Tab 1 — 50-Entry Variance Suite',
  },
  {
    id: 'TN-03',
    evaluator: 'Taha Nasir',
    department: 'ACFN',
    critique: 'Validate 3-year DCF feasibility (S4/S5) under ±20% downside and upside sensitivity.',
    closureAction: 'Built live 3-Year Pro-Forma DCF Lab matching Base NPV (+SAR 32,432), Base IRR (61.9%), Contribution Margin (65.6%), and ±20% Tornado Sensitivity Chart.',
    owner: 'ACFN',
    status: 'Closed in App',
    proofTab: 'tab2',
    proofLabel: 'Tab 2 — 3-Year DCF & Sensitivity Lab',
  },
  {
    id: 'SH-01',
    evaluator: 'Dr. Suhail Hyder',
    department: 'AE',
    critique: 'Maintain strict lab-validated scope: explicitly exclude outdoor public street flights, municipal claims, and CV vehicle detection.',
    closureAction: 'Enforced persistent scope compliance badges across header, 3D viewer, SVG diagram, and reports; all datasets explicitly tagged Simulated / Lab Benchmark Data.',
    owner: 'AE / All',
    status: 'Closed in App',
    proofTab: 'tab4',
    proofLabel: 'Tab 4 — Lab Scope & 3D Viewer Badge',
  },
  {
    id: 'SH-02',
    evaluator: 'Dr. Suhail Hyder',
    department: 'AE',
    critique: 'Connect Concept 2 aerodynamic endurance gain (+22% per SAR 1,000) directly to pod geometry and fabrication cost.',
    closureAction: 'Added interactive 3D Concept 2 NACA-Duct Camera Pod viewer with clickable engineering pins (≤ 1.80 kg) linked directly to the itemized SAR 1,450 BOM category.',
    owner: 'AE + ACFN',
    status: 'Closed in App',
    proofTab: 'tab4',
    proofLabel: 'Tab 4 — 3D NACA-Duct Camera Pod',
  },
  {
    id: 'SH-03',
    evaluator: 'Dr. Suhail Hyder',
    department: 'AE',
    critique: 'Complete physical wind-tunnel drag coefficient (Cd) and thermal dissipation bench trials on the SLA/PETG pod in SD II.',
    closureAction: 'Scheduled KFUPM wind-tunnel bench sweeps in SD II; telemetry schema (podMassKg, enduranceGainPct, batteryEnergyWh) is pre-wired in the Integration Contract.',
    owner: 'AE',
    status: 'Action in SD II',
    proofTab: 'tab2',
    proofLabel: 'Tab 2 — Telemetry Integration Contract',
  },
  {
    id: 'OA-01',
    evaluator: 'Dr. Omran Alomran',
    department: 'ISE',
    critique: 'Eliminate "acronym soup" — spell out technical and financial abbreviations clearly for multidisciplinary reviewers.',
    closureAction: 'Spelled out all acronyms on first mention (CPFH, COSO, BOM, 3NF, RBAC, 5S, QFD, DCF, WACC, NACA) with accessible hover/focus tooltips across every tab.',
    owner: 'All / ACFN',
    status: 'Closed in App',
    proofTab: 'tab1',
    proofLabel: 'Global UI — Interactive Acronym Tooltips',
  },
  {
    id: 'OA-02',
    evaluator: 'Dr. Omran Alomran',
    department: 'ISE',
    critique: 'Cost estimate rated "Developing": replace lump-sum figures with itemized unit prices, quantities, supplier quotes, and contingency justification.',
    closureAction: 'Expanded 6 categories into 16 concrete line items with quantities, unit prices, KSA/global supplier quotes, and COSO tiers summing to SAR 4,650 + justified SAR 1,350 (22.5%) buffer.',
    owner: 'ACFN',
    status: 'Closed in App',
    proofTab: 'tab1',
    proofLabel: 'Tab 1 — Itemized Concept 2 BOM + CSV',
  },
  {
    id: 'OA-03',
    evaluator: 'Dr. Omran Alomran',
    department: 'ISE',
    critique: 'Concept scoring (Q3) lacked justification for individual 1–5 ratings and lacked weight sensitivity analysis.',
    closureAction: 'Added explicit justification tooltips on every rating across all 8 criteria (IS = 45%), live ±10%/±20% weight sliders, and a 1,000-trial Monte Carlo simulator proving Concept 2 (4.52) stays #1.',
    owner: 'ISE + ACFN',
    status: 'Closed in App',
    proofTab: 'tab3',
    proofLabel: 'Tab 3 — Concept Scoring & Monte Carlo',
  },
  {
    id: 'OA-04',
    evaluator: 'Dr. Omran Alomran',
    department: 'ISE',
    critique: 'System architecture Summary Figure had unlabeled connecting arrows obscuring cross-departmental flows.',
    closureAction: 'Built publication-grade SVG Summary Figure with every arrow labeled (flow type, unit, interface) plus 1-click SVG and High-Res PNG (2×) export for SD II slides.',
    owner: 'All',
    status: 'Closed in App',
    proofTab: 'tab4',
    proofLabel: 'Tab 4 — Labeled Summary Figure SVG',
  },
  {
    id: 'OA-05',
    evaluator: 'Dr. Omran Alomran',
    department: 'ISE',
    critique: 'Validate 5S swap station ergonomics, ≤ 2.0 m² footprint, and 2-operator cycle time in physical bench trials.',
    closureAction: 'Built interactive 3D 5S Swap Station mockup (1.8 m², shadow-board, LiPo safe bay, quick-release jig) and wired swapDurationSec into JSON/CSV contract; physical trials run in SD II.',
    owner: 'ISE',
    status: 'Action in SD II',
    proofTab: 'tab4',
    proofLabel: 'Tab 4 — 3D 5S Swap Station Mockup',
  },
  {
    id: 'SA-01',
    evaluator: 'Dr. Saleh Alwahaishi',
    department: 'ISOM',
    critique: 'Cost estimate rated "Developing" — transparently link prototype costs and ISOM cloud hosting to Operating CPFH.',
    closureAction: 'Connected itemized BOM and interactive CPFH breakdown (ISE Labor 18 + AE Battery 12 + Maint. 8 + ISOM Cloud 5 = SAR 43/hr ≤ 45) with real-time sliders.',
    owner: 'ACFN + ISOM',
    status: 'Closed in App',
    proofTab: 'tab2',
    proofLabel: 'Tab 2 — Interactive CPFH Calculator',
  },
  {
    id: 'SA-02',
    evaluator: 'Dr. Saleh Alwahaishi',
    department: 'ISOM',
    critique: 'Slide 6 QFD matrix was crowded and unreadable; clarify how 21 specs narrowed to 15.',
    closureAction: 'Created crisp, sortable Readable QFD Pareto Explorer separating KEEP (15 specs = 95.4%) vs DROP (6 specs = 4.6%) with departmental filtering and Pareto chart.',
    owner: 'ISOM + ISE',
    status: 'Closed in App',
    proofTab: 'tab3',
    proofLabel: 'Tab 3 — Readable QFD Pareto Explorer',
  },
  {
    id: 'SA-03',
    evaluator: 'Dr. Saleh Alwahaishi',
    department: 'ISOM',
    critique: 'Label architecture interfaces clearly and prove end-to-end ISOM → ACFN telemetry sync meets IS3 (< 5.0 s).',
    closureAction: 'Labeled every interface arrow on the Summary Figure SVG and built live JSON/CSV Telemetry Contract ingestion measuring exact latency in ms (< 5,000 ms).',
    owner: 'ISOM + ACFN',
    status: 'Closed in App',
    proofTab: 'tab2',
    proofLabel: 'Tab 2 — ISOM Telemetry Sync Simulator',
  },
  {
    id: 'SA-04',
    evaluator: 'Dr. Saleh Alwahaishi',
    department: 'ISOM',
    critique: 'Complete live 3NF database integration and RBAC endpoint validation with ACFN ledger in SD II.',
    closureAction: 'Frozen JSON/CSV schema v1.0.0 and RBAC role boundaries verified in simulator; live database endpoint hookup completes during SD II integration sprint.',
    owner: 'ISOM',
    status: 'Action in SD II',
    proofTab: 'tab2',
    proofLabel: 'Tab 2 — Frozen JSON/CSV Contract',
  },
];
