import type { Scenario } from ".";

export const bloodBank: Scenario = {
  id: "blood-bank",
  title: "Khoon Rabta: a blood supply and safety network for Sarwan Division",
  system: "Khoon Rabta",
  audience: "the Provincial Blood Authority",
  isOfficialSample: false,
  summary: "Nine patients fell ill after transfusions in one month while other hospitals threw blood away.",
  intro: [
    "Sarwan is a fictional division of 4.5 million people served by 17 blood banks. In August 2026, nine patients, six of them children with thalassaemia, developed severe infections after transfusions. Three died. In the same month two hospitals ran out of O-negative blood while others discarded 400 expired bags. An inquiry could not agree on the cause of the infections. The candidates are a refrigerator that warmed up during power cuts, a batch of faulty screening kits, bags with swapped labels, or unscreened blood supplied by an illegal private bank.",
    "The Provincial Blood Authority has hired your team to design and build Khoon Rabta within 8 months. The system must track every bag from donor to patient, predict shortages, move blood where it is needed, and stop unsafe blood from being used.",
  ],
  sections: [
    {
      heading: "What exists today",
      points: [
        "Seventeen blood banks: 5 use three different software packages, 12 use paper registers. Bag numbers are not unique across banks.",
        "Refrigerators with dial thermometers that staff read twice a day. Some readings are filled in afterwards.",
        "Three years of usage records, with gaps during strikes and floods.",
        "Donor lists kept by student societies in spreadsheets and WhatsApp groups, including phone numbers and blood groups.",
        "An IT team of 3 staff at the divisional hospital. The provincial hospital system has no API, only a nightly file export that often fails.",
      ],
    },
    {
      heading: "The people involved",
      points: [
        "About 1,900 registered thalassaemia patients need blood every 2 to 4 weeks. Many families travel for hours from villages.",
        "Most blood comes from relatives asked to replace what a patient uses. Voluntary donation is low, and few women donate because of anaemia, custom and lack of private space.",
        "Donors who test positive for hepatitis or HIV fear that the news will reach their family or employer.",
        "Fake urgent appeals on WhatsApp bring crowds to the wrong hospital, and some are run by people who sell blood.",
        "Certain private banks have political protection, and inspectors who report them have been transferred.",
      ],
    },
    {
      heading: "What the stakeholders want (they disagree)",
      points: [
        "Provincial Blood Authority: no unsafe bag released, and less than 4% of blood wasted.",
        "Hospital surgeons: blood released within 20 minutes in an emergency, with no extra forms.",
        "Blood bank managers: to keep their own reserve rather than share stock with other hospitals.",
        "Patient families: to know before travelling whether matching blood is available.",
        "Donor societies: contact with donors through their own groups, and public figures on shortages.",
        "Donors: strict privacy about test results and no repeated calls.",
      ],
    },
    {
      heading: "Constraints",
      points: [
        "Capital budget PKR 55 million; running budget PKR 10 million a year.",
        "Donor identities, test results and patient records must be protected under health and data-protection rules.",
        "Refrigeration and monitoring must survive power cuts of 10 hours. Batteries, sensors and biological waste need safe disposal.",
        "Blood must still be issued safely when the internet, power or the central system is down.",
      ],
    },
  ],
  markerNotes: [
    "C1.a: donor recruitment, collection, screening, storage monitoring, stock tracking, forecasting, allocation and transport, issue to patient, incident reporting.",
    "C1.b: data-flow diagram, blood-bag state machine (collected, screened, quarantined, released, issued, discarded), perishable-inventory model, transport network graph.",
    "C1.c: demand uncertainty by blood group, wastage vs stock-out trade-off, screening sensitivity and window period, temperature-time limits, response-time budget.",
    "C1.e: zero unsafe releases, under 4% waste and 20 minutes become release rules, stock targets and time limits.",
    "C2.a: safe blood reaching the right patient from end to end, not \"build a donor app\".",
    "C2.b: the August 2026 infections. Evidence such as refrigerator and power logs, kit lot numbers, label checks, retained samples, supply records, staff interviews.",
    "C2.c: emergency speed vs safety checks, sharing stock vs local reserves, public figures vs privacy, waste vs shortage, cost vs redundancy.",
    "C2.d: weaker voices are thalassaemia children, village families, women donors and donors with positive tests. Adverse influences are blood sellers, protected private banks and fake appeals.",
    "C2.e: haemovigilance and blood-labelling practice elsewhere, with sources.",
    "C3.a: degraded mode means issuing blood safely with no internet, power or central system.",
    "C3.c: unsafe bags released, waste %, stock-out rate, time to issue, temperature breaches caught, trace time, cost.",
    "C3.d: quarantine by default, two-person release, failure-mode analysis, recall of a batch, verified appeals.",
    "C3.e: voice messages, travel burden, women's privacy, stigma, fair allocation rules, audit trail when inspectors are pressured.",
    "C3.f: health data protection, battery, sensor and biological waste, power use.",
    "C3.g: PKR 55 m capital, PKR 10 m a year, 8 months, 3 staff.",
    "C4.a: barcodes or RFID, temperature loggers, GSM or LoRaWAN, time-series demand forecasting, inventory optimisation, role-based access, offline-first apps, SMS or IVR.",
    "C4.c: forecasts with gaps and rare blood groups, RFID cost, sensors failing in power cuts, screening tests missing early infections.",
    "C4.d: duplicate bag numbers, 12 paper banks, a failing nightly export, back-filled temperature readings.",
    "C4.e: replaying August 2026, mock recalls, comparing loggers with reference thermometers, a pilot in a few banks.",
  ],
};
