import { useMemo, useState } from 'react';
import { Download, Image as ImageIcon, Check } from 'lucide-react';
import type { ThemeMode } from '../App';

/**
 * Publication-grade labeled SVG string (Light print-ready reference exported for slides & scripts/export-deliverables.mjs).
 * Closes Dr. Omran Alomran's and Dr. Saleh Alwahaishi's arrow-labeling critiques.
 */
export const SUMMARY_FIGURE_SVG_MARKUP = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720" role="img" aria-labelledby="ag-fig-title ag-fig-desc">
  <title id="ag-fig-title">AeroGrid Team M120 — Lab-Validated Hybrid Prototype System Architecture</title>
  <desc id="ag-fig-desc">End-to-end architecture showing Lab Inputs flowing across Aerospace Engineering (AE), Industrial and Systems Engineering (ISE), Information Systems and Operations Management (ISOM), and Accounting and Finance (ACFN) to deliver Integrated System Outputs IS1, IS2, and IS3 with every connecting arrow labeled by flow type, unit, and interface.</desc>
  <defs>
    <marker id="arrow-green" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#006b3f"/>
    </marker>
    <marker id="arrow-slate" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155"/>
    </marker>
    <marker id="arrow-blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0369a1"/>
    </marker>
    <marker id="arrow-amber" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#b45309"/>
    </marker>
    <filter id="card-shadow" x="-4%" y="-4%" width="108%" height="112%">
      <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#0f172a" flood-opacity="0.08"/>
    </filter>
  </defs>

  <rect width="1280" height="720" fill="#f8fafc" rx="14"/>
  <rect x="14" y="14" width="1252" height="692" fill="none" stroke="#cbd5e1" stroke-width="1.5" rx="10"/>

  <rect x="14" y="14" width="1252" height="66" fill="#0f172a" rx="10"/>
  <rect x="14" y="64" width="1252" height="16" fill="#0f172a"/>
  <text x="38" y="44" font-family="Inter, Arial, sans-serif" font-size="20" font-weight="700" fill="#ffffff">AeroGrid (Team M120, KFUPM) — System Architecture &amp; Cross-Departmental Interfaces</text>
  <text x="38" y="66" font-family="Inter, Arial, sans-serif" font-size="12.5" fill="#94a3b8">Lab-Validated Hybrid Prototype • Strictly Wind-Tunnel &amp; Bench Validation (No Outdoor Flights / No Municipal Claims / No Computer Vision)</text>
  <rect x="975" y="29" width="268" height="32" rx="16" fill="#006b3f"/>
  <text x="1109" y="49" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#ffffff">Simulated / Lab Benchmark Data Only</text>

  <text x="135" y="110" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#475569" letter-spacing="1.2">1. LAB INPUTS &amp; CONSTRAINTS</text>
  <text x="640" y="110" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#475569" letter-spacing="1.2">2. FOUR INTEGRATED DEPARTMENTAL SUBSYSTEMS (CONCEPT 2 — 4.52 / 5.00)</text>
  <text x="1145" y="110" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#475569" letter-spacing="1.2">3. VERIFIED OUTPUTS</text>

  <g filter="url(#card-shadow)">
    <rect x="36" y="130" width="198" height="120" rx="10" fill="#ffffff" stroke="#0369a1" stroke-width="2"/>
    <rect x="36" y="130" width="198" height="28" rx="10" fill="#e0f2fe"/>
    <text x="135" y="149" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#075985">Wind-Tunnel &amp; Aero Inputs</text>
    <text x="50" y="177" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#1e293b">• Airspeed Sweep (m/s)</text>
    <text x="50" y="196" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#1e293b">• Payload Mass Cap ≤ 1.80 kg</text>
    <text x="50" y="215" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#1e293b">• SLA/PETG Pod Geometry</text>
    <text x="50" y="234" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#1e293b">• Thermal Bench Load (W)</text>
  </g>

  <g filter="url(#card-shadow)">
    <rect x="36" y="295" width="198" height="120" rx="10" fill="#ffffff" stroke="#b45309" stroke-width="2"/>
    <rect x="36" y="295" width="198" height="28" rx="10" fill="#fef3c7"/>
    <text x="135" y="314" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#92400e">Bench Operations &amp; 5S Inputs</text>
    <text x="50" y="342" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#1e293b">• High-C 6S LiPo Packs (Wh)</text>
    <text x="50" y="361" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#1e293b">• Floor Space Cap ≤ 2.0 m²</text>
    <text x="50" y="380" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#1e293b">• Max 2 Operators Protocol</text>
    <text x="50" y="399" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#1e293b">• Fire-Safe Charging Rules</text>
  </g>

  <g filter="url(#card-shadow)">
    <rect x="36" y="460" width="198" height="125" rx="10" fill="#ffffff" stroke="#006b3f" stroke-width="2"/>
    <rect x="36" y="460" width="198" height="28" rx="10" fill="#dcfce7"/>
    <text x="135" y="479" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700" fill="#065f46">Financial &amp; COSO Constraints</text>
    <text x="50" y="507" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#1e293b">• Budget Cap C1: SAR 6,000</text>
    <text x="50" y="526" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#1e293b">• Dual Approval &gt; SAR 1,000</text>
    <text x="50" y="545" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#1e293b">• Variance Limit S1: ±5.0%</text>
    <text x="50" y="564" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#1e293b">• Tariff 125 SAR/hr, WACC 10%</text>
  </g>

  <g filter="url(#card-shadow)">
    <rect x="348" y="130" width="265" height="165" rx="12" fill="#ffffff" stroke="#0284c7" stroke-width="2.2"/>
    <rect x="348" y="130" width="265" height="34" rx="12" fill="#0284c7"/>
    <text x="480" y="152" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700" fill="#ffffff">AE — Wind-Tunnel Camera Pod</text>
    <text x="364" y="185" font-family="Inter, Arial, sans-serif" font-size="11.5" font-weight="600" fill="#0f172a">Aerospace Engineering (Concept 2)</text>
    <text x="364" y="205" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#334155">• Streamlined NACA-Duct SLA/PETG Pod</text>
    <text x="364" y="224" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#334155">• Passive Cooling Vents (ΔT ≤ 12 °C)</text>
    <text x="364" y="243" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#334155">• Measured Mass: 1.74 kg (≤ 1.80 kg)</text>
    <text x="364" y="262" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#334155">• Pod BOM PO: SAR 1,450 (Dual Sign-Off)</text>
    <text x="364" y="282" font-family="IBM Plex Mono, monospace" font-size="10.5" font-weight="600" fill="#0369a1">Driver: Battery Wear = SAR 12/hr</text>
  </g>

  <g filter="url(#card-shadow)">
    <rect x="348" y="385" width="265" height="165" rx="12" fill="#ffffff" stroke="#d97706" stroke-width="2.2"/>
    <rect x="348" y="385" width="265" height="34" rx="12" fill="#d97706"/>
    <text x="480" y="407" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700" fill="#ffffff">ISE — 5S Battery Swap Station</text>
    <text x="364" y="440" font-family="Inter, Arial, sans-serif" font-size="11.5" font-weight="600" fill="#0f172a">Industrial &amp; Systems Engineering</text>
    <text x="364" y="460" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#334155">• 1.8 m² Shadow-Board Bench (≤ 2.0 m²)</text>
    <text x="364" y="479" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#334155">• Quick-Release Jig (42 s Bench Swap)</text>
    <text x="364" y="498" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#334155">• Fire-Safe LiPo Charging Containment</text>
    <text x="364" y="517" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#334155">• Ergonomic 2-Operator Work Zones</text>
    <text x="364" y="537" font-family="IBM Plex Mono, monospace" font-size="10.5" font-weight="600" fill="#b45309">Driver: Operator Labor = SAR 18/hr</text>
  </g>

  <g filter="url(#card-shadow)">
    <rect x="705" y="130" width="265" height="165" rx="12" fill="#ffffff" stroke="#475569" stroke-width="2.2"/>
    <rect x="705" y="130" width="265" height="34" rx="12" fill="#334155"/>
    <text x="837" y="152" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700" fill="#ffffff">ISOM — 3NF Cloud Dashboard</text>
    <text x="721" y="185" font-family="Inter, Arial, sans-serif" font-size="11.5" font-weight="600" fill="#0f172a">Information Systems &amp; Operations Mgmt</text>
    <text x="721" y="205" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#334155">• Third Normal Form (3NF) Telemetry DB</text>
    <text x="721" y="224" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#334155">• Role-Based Access Control (RBAC)</text>
    <text x="721" y="243" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#334155">• ESP32 / INA228 Bench DAQ Ingestion</text>
    <text x="721" y="262" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#334155">• Contract Export: JSON / CSV v1.0.0</text>
    <text x="721" y="282" font-family="IBM Plex Mono, monospace" font-size="10.5" font-weight="600" fill="#334155">Driver: Cloud Hosting = SAR 5/hr</text>
  </g>

  <g filter="url(#card-shadow)">
    <rect x="705" y="385" width="265" height="190" rx="12" fill="#ffffff" stroke="#006b3f" stroke-width="2.6"/>
    <rect x="705" y="385" width="265" height="34" rx="12" fill="#006b3f"/>
    <text x="837" y="407" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700" fill="#ffffff">ACFN — COSO &amp; CPFH Engine</text>
    <text x="721" y="440" font-family="Inter, Arial, sans-serif" font-size="11.5" font-weight="600" fill="#065f46">Accounting &amp; Finance Governance Hub</text>
    <text x="721" y="460" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#334155">• Itemized BOM: SAR 4,650 + 1,350 Buffer</text>
    <text x="721" y="479" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#334155">• Hard COSO Dual Gate (&gt; SAR 1,000 PO)</text>
    <text x="721" y="498" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#334155">• ±5% Variance Engine (≥ 95% / 50-Test)</text>
    <text x="721" y="517" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#334155">• 3-Yr DCF: NPV +32,432 | IRR 61.9%</text>
    <text x="721" y="536" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#334155">• Immutable Timestamped Audit Trail</text>
    <text x="721" y="560" font-family="IBM Plex Mono, monospace" font-size="10.5" font-weight="600" fill="#006b3f">Maint. Reserve: SAR 8/hr | Total: 43/hr</text>
  </g>

  <g filter="url(#card-shadow)">
    <rect x="1045" y="130" width="202" height="126" rx="10" fill="#ecfdf5" stroke="#006b3f" stroke-width="2"/>
    <text x="1146" y="156" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700" fill="#065f46">IS1: Operating CPFH</text>
    <text x="1146" y="191" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="24" font-weight="700" fill="#006b3f">SAR 43 / hr</text>
    <text x="1146" y="214" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#065f46">Target: ≤ SAR 45 / hr (PASS)</text>
    <text x="1146" y="236" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="10.5" fill="#475569">18 ISE + 12 AE + 8 Maint + 5 ISOM</text>
  </g>

  <g filter="url(#card-shadow)">
    <rect x="1045" y="286" width="202" height="126" rx="10" fill="#f0f9ff" stroke="#0284c7" stroke-width="2"/>
    <text x="1146" y="312" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700" fill="#075985">IS2: Endurance Gain</text>
    <text x="1146" y="347" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="24" font-weight="700" fill="#0369a1">+22% / 1k SAR</text>
    <text x="1146" y="370" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#075985">Target: ≥ +18% (PASS)</text>
    <text x="1146" y="392" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="10.5" fill="#475569">Concept 2 NACA Pod Lab Benchmark</text>
  </g>

  <g filter="url(#card-shadow)">
    <rect x="1045" y="442" width="202" height="133" rx="10" fill="#f8fafc" stroke="#334155" stroke-width="2"/>
    <text x="1146" y="468" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700" fill="#0f172a">IS3: End-to-End Sync</text>
    <text x="1146" y="503" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="24" font-weight="700" fill="#0f172a">3.2 s</text>
    <text x="1146" y="526" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11.5" fill="#065f46">Target: &lt; 5.0 s (PASS)</text>
    <text x="1146" y="548" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="10.5" fill="#475569">CM 65.6% • Base NPV +SAR 32,432</text>
    <text x="1146" y="564" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="10.5" fill="#475569">Base IRR 61.9% • COSO 100%</text>
  </g>

  <line x1="234" y1="190" x2="346" y2="190" stroke="#0369a1" stroke-width="2" marker-end="url(#arrow-blue)"/>
  <rect x="242" y="164" width="96" height="22" rx="4" fill="#e0f2fe"/>
  <text x="290" y="179" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#075985">Drag &amp; Mass (kg)</text>

  <path d="M 234 360 L 290 360 L 290 455 L 346 455" fill="none" stroke="#b45309" stroke-width="2" marker-end="url(#arrow-amber)"/>
  <rect x="239" y="396" width="102" height="22" rx="4" fill="#fef3c7"/>
  <text x="290" y="411" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="9.5" font-weight="600" fill="#92400e">LiPo &amp; 5S SOP (m²)</text>

  <path d="M 234 555 L 295 555 L 295 628 L 837 628 L 837 577" fill="none" stroke="#006b3f" stroke-width="2" marker-end="url(#arrow-green)"/>
  <rect x="445" y="615" width="262" height="22" rx="4" fill="#dcfce7" stroke="#86efac"/>
  <text x="576" y="630" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="10" font-weight="600" fill="#065f46">Policy Rules: Cap SAR 6,000 | COSO &gt; 1,000 | ±5% S1</text>

  <line x1="442" y1="295" x2="442" y2="383" stroke="#0369a1" stroke-width="2" marker-end="url(#arrow-blue)"/>
  <rect x="348" y="324" width="134" height="26" rx="4" fill="#e0f2fe" stroke="#bae6fd"/>
  <text x="415" y="335" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="9" font-weight="700" fill="#075985">Physical Pod &amp; Pack</text>
  <text x="415" y="346" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="8.5" fill="#0369a1">Depleted LiPo / Mount Rail</text>

  <line x1="518" y1="385" x2="518" y2="297" stroke="#b45309" stroke-width="2" marker-end="url(#arrow-amber)"/>
  <rect x="490" y="324" width="132" height="26" rx="4" fill="#fef3c7" stroke="#fde68a"/>
  <text x="556" y="335" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="9" font-weight="700" fill="#92400e">Swapped 6S Pack</text>
  <text x="556" y="346" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="8.5" fill="#b45309">Quick-Release Jig (42 s)</text>

  <line x1="613" y1="196" x2="703" y2="196" stroke="#334155" stroke-width="2" marker-end="url(#arrow-slate)"/>
  <rect x="617" y="164" width="82" height="28" rx="4" fill="#f1f5f9" stroke="#cbd5e1"/>
  <text x="658" y="176" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="8.5" font-weight="700" fill="#0f172a">DAQ Stream</text>
  <text x="658" y="187" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="8" fill="#475569">Wh, °C, kg (USB)</text>

  <path d="M 613 430 L 658 430 L 658 258 L 703 258" fill="none" stroke="#b45309" stroke-width="2" marker-end="url(#arrow-amber)"/>
  <rect x="619" y="318" width="80" height="36" rx="4" fill="#fef3c7" stroke="#fde68a"/>
  <text x="659" y="331" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="8.5" font-weight="700" fill="#92400e">Swap Logs</text>
  <text x="659" y="342" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="8" fill="#b45309">sec, ops, 5S</text>
  <text x="659" y="351" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="7.5" fill="#b45309">(CSV / API)</text>

  <line x1="808" y1="295" x2="808" y2="383" stroke="#006b3f" stroke-width="2.4" marker-end="url(#arrow-green)"/>
  <rect x="706" y="322" width="132" height="36" rx="4" fill="#dcfce7" stroke="#86efac"/>
  <text x="772" y="335" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="9" font-weight="700" fill="#065f46">JSON/CSV Contract</text>
  <text x="772" y="346" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="8.2" fill="#065f46">Flight hrs, Wh, Swap s</text>
  <text x="772" y="355" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="7.8" fill="#006b3f">Sync &lt; 5.0 s (IS3)</text>

  <line x1="878" y1="385" x2="878" y2="297" stroke="#334155" stroke-width="2" stroke-dasharray="5,3" marker-end="url(#arrow-slate)"/>
  <rect x="846" y="322" width="124" height="36" rx="4" fill="#f1f5f9" stroke="#cbd5e1"/>
  <text x="908" y="335" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="9" font-weight="700" fill="#0f172a">COSO &amp; ±5% Flags</text>
  <text x="908" y="346" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="8.2" fill="#475569">RBAC Audit Status</text>
  <text x="908" y="355" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="8" fill="#475569">(JSON Webhook)</text>

  <line x1="705" y1="510" x2="615" y2="510" stroke="#006b3f" stroke-width="2" stroke-dasharray="5,3" marker-end="url(#arrow-green)"/>
  <rect x="617" y="480" width="84" height="26" rx="4" fill="#dcfce7" stroke="#86efac"/>
  <text x="659" y="491" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="8.2" font-weight="700" fill="#065f46">PO Release</text>
  <text x="659" y="502" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="8" fill="#065f46">SAR / Dual Gate</text>

  <path d="M 970 190 L 1043 190" fill="none" stroke="#006b3f" stroke-width="2.2" marker-end="url(#arrow-green)"/>
  <rect x="973" y="164" width="66" height="22" rx="4" fill="#dcfce7"/>
  <text x="1006" y="179" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="9" font-weight="700" fill="#065f46">SAR / hr</text>

  <path d="M 970 250 L 1008 250 L 1008 349 L 1043 349" fill="none" stroke="#0284c7" stroke-width="2.2" marker-end="url(#arrow-blue)"/>
  <rect x="972" y="294" width="69" height="22" rx="4" fill="#e0f2fe"/>
  <text x="1006" y="309" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="9" font-weight="700" fill="#075985">% / 1k SAR</text>

  <path d="M 970 508 L 1043 508" fill="none" stroke="#334155" stroke-width="2.2" marker-end="url(#arrow-slate)"/>
  <rect x="973" y="482" width="66" height="22" rx="4" fill="#f1f5f9"/>
  <text x="1006" y="497" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="9" font-weight="700" fill="#0f172a">ms / NPV</text>

  <rect x="36" y="654" width="1210" height="38" rx="8" fill="#ffffff" stroke="#e2e8f0"/>
  <text x="54" y="677" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="700" fill="#334155">LEGEND:</text>
  <line x1="115" y1="673" x2="148" y2="673" stroke="#006b3f" stroke-width="2.4"/>
  <text x="155" y="677" font-family="Inter, Arial, sans-serif" font-size="10.5" fill="#334155">Financial / Integration Contract Flow</text>
  <line x1="365" y1="673" x2="398" y2="673" stroke="#0369a1" stroke-width="2.2"/>
  <text x="405" y="677" font-family="Inter, Arial, sans-serif" font-size="10.5" fill="#334155">Aerodynamic / Physical Hardware Flow</text>
  <line x1="628" y1="673" x2="661" y2="673" stroke="#b45309" stroke-width="2.2"/>
  <text x="668" y="677" font-family="Inter, Arial, sans-serif" font-size="10.5" fill="#334155">5S Battery Swap &amp; Operations Flow</text>
  <line x1="876" y1="673" x2="909" y2="673" stroke="#334155" stroke-width="2" stroke-dasharray="5,3"/>
  <text x="916" y="677" font-family="Inter, Arial, sans-serif" font-size="10.5" fill="#334155">COSO Control &amp; Procurement Feedback</text>
</svg>`;

/**
 * Generates an executive high-contrast Dark Mode variant of the Labeled Summary Figure SVG
 * while preserving every single arrow label, metric, and scope disclaimer identically.
 */
function buildDarkSummaryFigureSvg(): string {
  const swaps: Array<[string, string]> = [
    ['fill="#f8fafc"', 'fill="#020617"'],
    ['stroke="#cbd5e1"', 'stroke="#1e293b"'],
    ['fill="#ffffff"', 'fill="#0f172a"'],
    ['stroke="#e2e8f0"', 'stroke="#1e293b"'],
    ['fill="#475569"', 'fill="#94a3b8"'],
    ['fill="#1e293b"', 'fill="#cbd5e1"'],
    ['fill="#334155"', 'fill="#cbd5e1"'],
    ['fill="#0f172a"', 'fill="#f1f5f9"'],
    ['fill="#065f46"', 'fill="#6ee7b7"'],
    ['fill="#075985"', 'fill="#7dd3fc"'],
    ['fill="#92400e"', 'fill="#fcd34d"'],
    ['fill="#0369a1"', 'fill="#38bdf8"'],
    ['fill="#b45309"', 'fill="#fbbf24"'],
    ['fill="#006b3f"', 'fill="#10b981"'],
    ['fill="#e0f2fe"', 'fill="#0c2a3e"'],
    ['fill="#fef3c7"', 'fill="#2e2108"'],
    ['fill="#dcfce7"', 'fill="#063022"'],
    ['fill="#ecfdf5"', 'fill="#06281e"'],
    ['fill="#f0f9ff"', 'fill="#082436"'],
    ['fill="#f1f5f9"', 'fill="#1e293b"'],
    ['stroke="#86efac"', 'stroke="#065f46"'],
    ['stroke="#bae6fd"', 'stroke="#0369a1"'],
    ['stroke="#fde68a"', 'stroke="#92400e"'],
    ['stroke="#334155"', 'stroke="#64748b"'],
    ['stroke="#006b3f"', 'stroke="#10b981"'],
    ['stroke="#0369a1"', 'stroke="#38bdf8"'],
    ['stroke="#b45309"', 'stroke="#f59e0b"'],
  ];

  // Apply header dark band explicitly after palette swap so header & subsystem titles stay razor sharp
  let out = SUMMARY_FIGURE_SVG_MARKUP;
  for (const [from, to] of swaps) {
    out = out.split(from).join(to);
  }
  out = out
    .replace('<rect x="14" y="14" width="1252" height="66" fill="#f1f5f9" rx="10"/>', '<rect x="14" y="14" width="1252" height="66" fill="#0f172a" rx="10"/>')
    .replace('<rect x="14" y="64" width="1252" height="16" fill="#f1f5f9"/>', '<rect x="14" y="64" width="1252" height="16" fill="#0f172a"/>')
    .replace('font-size="20" font-weight="700" fill="#0f172a"', 'font-size="20" font-weight="700" fill="#f8fafc"')
    .replace('font-size="12.5" fill="#94a3b8"', 'font-size="12.5" fill="#cbd5e1"')
    .replace('font-size="12" font-weight="700" fill="#0f172a">Simulated', 'font-size="12" font-weight="700" fill="#022c22">Simulated')
    .replace('rect x="705" y="130" width="265" height="34" rx="12" fill="#cbd5e1"', 'rect x="705" y="130" width="265" height="34" rx="12" fill="#334155"')
    .replace('rect x="705" y="385" width="265" height="34" rx="12" fill="#10b981"', 'rect x="705" y="385" width="265" height="34" rx="12" fill="#047857"')
    .replaceAll('font-size="13" font-weight="700" fill="#0f172a">AE —', 'font-size="13" font-weight="700" fill="#ffffff">AE —')
    .replaceAll('font-size="13" font-weight="700" fill="#0f172a">ISE —', 'font-size="13" font-weight="700" fill="#ffffff">ISE —')
    .replaceAll('font-size="13" font-weight="700" fill="#0f172a">ISOM —', 'font-size="13" font-weight="700" fill="#ffffff">ISOM —')
    .replaceAll('font-size="13" font-weight="700" fill="#0f172a">ACFN —', 'font-size="13" font-weight="700" fill="#ffffff">ACFN —');

  return out;
}

interface SummaryFigureSvgProps {
  theme?: ThemeMode;
}

export function SummaryFigureSvg({ theme = 'dark' }: SummaryFigureSvgProps) {
  const [downloaded, setDownloaded] = useState<'svg' | 'png' | null>(null);
  const activeSvg = useMemo(
    () => (theme === 'dark' ? buildDarkSummaryFigureSvg() : SUMMARY_FIGURE_SVG_MARKUP),
    [theme],
  );

  const handleDownloadSvg = () => {
    const blob = new Blob([activeSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Summary_Figure_Labeled_${theme}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setDownloaded('svg');
    window.setTimeout(() => setDownloaded(null), 2200);
  };

  const handleDownloadPng2x = () => {
    const svgBlob = new Blob([activeSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = 1280 * scale;
      canvas.height = 720 * scale;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = theme === 'dark' ? '#020617' : '#f8fafc';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.scale(scale, scale);
        ctx.drawImage(img, 0, 0, 1280, 720);
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `Summary_Figure_Labeled_${theme}_2x.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setDownloaded('png');
        window.setTimeout(() => setDownloaded(null), 2200);
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div className="ag-card p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
            Publication-Grade Labeled System Architecture (Summary Figure)
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Every connecting arrow is explicitly labeled with flow type, metric unit, and departmental interface. Adapts seamlessly to Dark &amp; Light themes.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            id="btn-download-svg"
            onClick={handleDownloadSvg}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-600"
          >
            {downloaded === 'svg' ? <Check className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
            {downloaded === 'svg' ? 'SVG Downloaded' : 'Download SVG'}
          </button>
          <button
            type="button"
            id="btn-download-png-2x"
            onClick={handleDownloadPng2x}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {downloaded === 'png' ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <ImageIcon className="h-3.5 w-3.5" />}
            {downloaded === 'png' ? 'PNG (2×) Downloaded' : 'Download PNG (2×)'}
          </button>
        </div>
      </div>

      <div
        className="overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-950 [&_svg]:block [&_svg]:h-auto [&_svg]:w-full"
        dangerouslySetInnerHTML={{ __html: activeSvg }}
      />
    </div>
  );
}
