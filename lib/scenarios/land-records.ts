import type { Scenario } from ".";

export const landRecords: Scenario = {
  id: "land-records",
  title: "Zameen Amanat: a shared land-records system for two provinces",
  system: "Zameen Amanat",
  audience: "the Joint Land Commission",
  isOfficialSample: false,
  summary: "1,140 ownership records changed over one weekend, and nobody can say whether it was fraud or a fault.",
  intro: [
    "Two fictional neighbouring provinces, Daryabad and Kohsar, digitised their land records separately. Families, inheritances and fraud cross the border between them, but the records do not. In March 2026, the ownership of 1,140 plots changed in Daryabad's database over one weekend. Nineteen families were evicted before a court froze all transfers. An investigation could not agree on the cause. The candidates are a stolen operator password, a faulty data migration that matched people with similar names, officials who approved transfers for bribes, or old paper disputes that the new system merely exposed.",
    "The Joint Land Commission has hired your team to design and build Zameen Amanat within 12 months. The system must let both provinces record, verify, transfer and search land ownership, detect suspicious changes, and help settle disputes fairly.",
  ],
  sections: [
    {
      heading: "What exists today",
      points: [
        "Daryabad has a central database of 6 million records. Its audit log was switched off for five months in 2025 to save storage.",
        "Kohsar has 31 district databases with different formats. Nine districts still work from handwritten registers, some damaged by water.",
        "Village maps drawn on cloth decades ago. They often disagree with satellite images and with each other.",
        "National identity numbers are attached to about 70% of records. Names are spelled in several ways in Urdu and English.",
        "A technical team of 6 staff across both provinces. The courts track cases in a separate system that only exports PDF files.",
      ],
    },
    {
      heading: "The people involved",
      points: [
        "Most landowners are rural, and many depend on a village record officer or a paid agent to read documents to them.",
        "Women often do not learn that they have inherited land, or are pressed to sign their share away to relatives.",
        "Tenant farmers and some tribal communities have used land for generations with no written title.",
        "Fake ownership certificates with convincing QR codes are already being sold in local markets.",
        "Some politicians, large landowners and housing developers benefit from unclear records and have delayed earlier reforms.",
      ],
    },
    {
      heading: "What the stakeholders want (they disagree)",
      points: [
        "Joint Land Commission: ordinary transfers finished in 2 working days, and no fraudulent transfer completed.",
        "Provincial revenue departments: each wants to keep control of its own data and its own fees.",
        "Courts: a complete history of every plot that can be relied on as evidence.",
        "Banks: instant online checks of ownership before they approve loans.",
        "Civil-society groups: open land data to expose corruption, and proof that women's shares are protected.",
        "Landowners: a simple, cheap process, without strangers being able to look up what they own.",
      ],
    },
    {
      heading: "Constraints",
      points: [
        "Capital budget PKR 160 million; running budget PKR 25 million a year.",
        "Personal and ownership data must be protected under national data-protection rules, and records must meet the rules of evidence in court.",
        "Rural service centres have power for about 10 hours a day and slow, unreliable internet.",
        "Transfers cannot stop for more than 3 days during the move to the new system, and old equipment must be wiped and disposed of safely.",
      ],
    },
  ],
  markerNotes: [
    "C1.a: record capture and digitising, identity matching, maps, registry and transfer workflow, fraud detection, dispute handling, access for courts, banks and citizens.",
    "C1.b: data-flow or architecture diagram, transfer state machine, entity-relationship or ownership-history model, threat model, ownership graph.",
    "C1.c: match precision and recall for names, fraud-detection thresholds, map error margins, consistency and availability trade-offs, recovery time and recovery point figures.",
    "C1.e: 2 working days and zero completed fraudulent transfers become processing-time targets, detection rates and hold rules.",
    "C2.a: trustworthy ownership and fair settlement from end to end, not \"build a database\" or \"use blockchain\".",
    "C2.b: the March 2026 changes. Evidence such as login records, migration scripts, backups, approval patterns, paper deeds, interviews.",
    "C2.c: speed vs fraud checks, open data vs owners' privacy, shared system vs provincial control, complete history vs right to correct, cost vs redundancy.",
    "C2.d: weaker voices are women heirs, tenant farmers, tribal communities and low-literacy owners. Adverse influences are developers, politicians, bribed officials and forgers.",
    "C2.e: land-administration standards and other countries' reforms, with sources.",
    "C3.a: degraded mode means service centres working offline and syncing safely.",
    "C3.c: transfer time, fraud caught, wrong matches, uptime, share of women heirs notified, dispute resolution time, cost.",
    "C3.d: safety here includes wrongful eviction. Look for holds, reversal, separation of duties, human approval, certificate verification against forgery.",
    "C3.e: notices by voice, women's inheritance, untitled users, language, trust, tamper-evident audit trail.",
    "C3.f: data protection, evidence rules, secure wiping and disposal, power use.",
    "C3.g: PKR 160 m capital, PKR 25 m a year, 12 months, 6 staff, at most 3 days without transfers.",
    "C4.a: record linkage, handwriting OCR with human review, GIS, digital signatures, append-only logs, role-based access, anomaly detection, offline-first sync.",
    "C4.c: OCR errors on damaged Urdu handwriting, name matching errors, blockchain not proving that the first entry is true, anomaly models with few confirmed fraud cases.",
    "C4.d: 31 formats, missing audit log, cloth maps, PDF-only court system, records without identity numbers.",
    "C4.e: replaying March 2026, double-checking a sample against paper deeds, penetration testing, a pilot in a few districts.",
  ],
};
