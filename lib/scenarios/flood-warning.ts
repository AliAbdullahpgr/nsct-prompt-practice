import type { Scenario } from ".";

export const floodWarning: Scenario = {
  id: "flood-warning",
  title: "Sailaab Alert: a flood early-warning and evacuation system for Sohanabad District",
  system: "Sailaab Alert",
  audience: "the PDMA",
  isOfficialSample: true,
  summary: "Forty-one people died in a flash flood and the inquiry could not agree why the warning failed.",
  intro: [
    "Sohanabad is a fictional district of 1.8 million people on the right bank of the Indus. In the 2025 monsoon, a flash flood from hill torrents reached 23 villages with less than 40 minutes of warning. Forty-one people died. A government inquiry could not agree on the cause. The candidates are a failed river gauge, a forecasting model that under-predicted rainfall, a warning that sat unforwarded in a WhatsApp group overnight, or villagers ignoring it because three earlier alerts that season were false alarms.",
    "The Provincial Disaster Management Authority (PDMA) has hired your team to design and build Sailaab Alert before the next monsoon, 9 months from now. The system must detect flood risk, forecast it, warn people and coordinate evacuation.",
  ],
  sections: [
    {
      heading: "What exists today",
      points: [
        "14 telemetry river and rain gauges. Six go offline regularly because of power cuts, theft or vandalism.",
        "Weather radar and satellite rainfall estimates from the national meteorological service. The satellite data arrives about 3 hours late.",
        "Upstream barrage and dam releases, reported by phone call or WhatsApp message, not by any data feed.",
        "Ten years of incomplete gauge records, kept in spreadsheets with inconsistent formats.",
        "A district IT cell of 4 staff with basic networking skills. Rescue 1122 runs its own dispatch software, which has no API.",
      ],
    },
    {
      heading: "The people involved",
      points: [
        "About 62% of residents are rural. Saraiki, Sindhi, Balochi and Urdu are spoken. Adult literacy is low, especially among women, and many women do not own a phone.",
        "Feature phones are common. During floods, mobile coverage and power fail for 8 to 12 hours at a time.",
        "Mosque loudspeakers and local notables are trusted sources of information.",
        "In 2025, a fake WhatsApp \"dam burst\" alert caused a panicked night-time evacuation in which several people were hurt.",
        "Some influential landowners pressure officials over which embankments are breached to relieve water. Warning and evacuation decisions affect whose land floods.",
      ],
    },
    {
      heading: "What the stakeholders want (they disagree)",
      points: [
        "PDMA: at least 6 hours of warning for every at-risk village, and no more than 1 false alarm per season.",
        "Deputy Commissioner: one dashboard showing which villages to evacuate, with a clear record of who decided what.",
        "Rescue 1122: boat and team positions fed into their dispatch system.",
        "Telecom operators: any SMS or cell-broadcast alerts must follow telecom regulator rules and be authorised by government.",
        "Development partners and NGOs: open data, inclusion of women and persons with disabilities, and low running costs.",
        "Residents: warnings they understand and trust, and safe routes to shelters that admit their livestock.",
      ],
    },
    {
      heading: "Constraints",
      points: [
        "Capital budget PKR 90 million; running budget PKR 15 million a year.",
        "Location and phone data on residents must be protected under national data-protection rules and the telecom regulator's rules.",
        "Sensor stations must run off-grid and survive floods. Equipment failing in the field must not become e-waste in rivers.",
        "The system must keep working, in some form, when the internet, power and mobile networks are down.",
      ],
    },
  ],
  markerNotes: [
    "C1.a: sensing, communications, data, forecasting, decision, dissemination, evacuation.",
    "C1.b: architecture or data-flow diagram, alert life-cycle state machine, probabilistic flood-risk model, road and shelter network graph.",
    "C1.c: detection vs false-alarm trade-off (ROC, thresholds), lead-time budget, rainfall-runoff behaviour, uncertainty bands, availability and reliability figures.",
    "C1.e: 6 hours and at most 1 false alarm become target recall, precision and lead time.",
    "C2.a: end-to-end warning effectiveness, not \"build an app\".",
    "C2.b: the 2025 failure. Evidence such as gauge logs, model hindcast, message timestamps, community interviews.",
    "C2.c: lead time vs false alarms, open data vs privacy, cost vs redundancy, speed vs authorisation.",
    "C2.d: weaker voices are women, persons with disabilities and residents. Adverse influences are landowner pressure and fake-alert actors.",
    "C2.e: existing early-warning frameworks, other countries' systems.",
    "C3.c: lead time, false-alarm rate, % of population reached, delivery latency, availability, cost within budget.",
    "C3.d: failure-mode analysis, fail-safe behaviour, human authorisation of alerts, alert authentication against spoofing.",
    "C3.e: local languages, low literacy (voice, sirens, mosque announcements), women without phones, disability, trust, livestock, fairness and audit trail for evacuation and embankment decisions.",
    "C3.f: off-grid power, e-waste, data protection, telecom rules.",
    "C3.g: PKR 90 m capital, PKR 15 m a year, 9 months, a 4-person IT cell.",
    "C4.a: LoRaWAN, GSM or satellite telemetry; time-series or hydrological models; nowcasting; cell broadcast or IVR voice calls; GIS; digital signatures; offline-first apps.",
    "C4.c: ML on sparse or missing data, 3-hour satellite latency, cell broadcast needing a working network, machine-translation errors.",
    "C4.d: cleaning the spreadsheet records, integrating with Rescue 1122 without an API, forecasting with gauges missing.",
    "C4.e: hindcasting on past floods, field drills, a pilot in a few villages.",
  ],
  modelAnswer: `I am a Computer Engineering graduate on a team designing "Sailaab Alert", a flood early-warning and evacuation system for Sohanabad District (scenario attached). Act as a senior systems architect and critical reviewer. Our goal is a design we can defend to the PDMA within 9 months, PKR 90m capital and PKR 15m/year, run by a 4-person IT cell.

1. Problem first. The cause of the 2025 failure is unknown. List the plausible causes (gauge outage, forecast under-prediction, broken forwarding chain, alert fatigue) and, for each, the evidence that would confirm or rule it out. Do not design until you have said how the design changes under each cause.

2. Model the system as sub-systems: sensing, telemetry, data cleaning, forecasting, decision/authorisation, dissemination, evacuation. Give a data-flow diagram and an alert state machine (draft -> verified -> authorised -> sent -> acknowledged -> cancelled).

3. Conflicts. Resolve explicitly: 6-hour lead time vs <=1 false alarm per season (show the threshold trade-off as recall vs precision and say which error is worse); open data vs residents' privacy; redundancy vs budget; speed vs government authorisation. Rank: life safety first, then inclusion, then cost.

4. Stakeholders. Map PDMA, DC, Rescue 1122, telcos, NGOs, residents (especially women without phones, disabled people, livestock owners) and landowners. Propose an audit trail so evacuation and embankment decisions cannot be quietly biased.

5. Design two or three alternatives, including one that still warns people with no internet, power or mobile network (e.g. sirens, mosque loudspeakers, radio). Cover alert authentication so a fake "dam burst" message cannot pass as official.

6. For each technology (e.g. LoRaWAN vs GSM vs satellite telemetry, solar power, forecasting models with missing gauges, cell broadcast, IVR voice alerts in Saraiki, Sindhi and Balochi) justify the choice and state its limitations and how we would validate it (hindcast 2022 and 2025 floods, a village pilot, drills).

7. Evaluate each alternative in a table: lead time, false-alarm rate, % of population reached, availability during outages, capex/opex, maintainability by our team, data-protection and telecom compliance, e-waste and energy.

Output: a short problem statement, the models, the comparison table, a recommended design with a phased 9-month plan, and top 5 risks. State every assumption, mark claims you are unsure of, and ask me up to 5 clarifying questions before finalising. Cite sources for any standard or prior system you rely on; do not invent them.`,
};

export const HEC_WEAK_SAMPLE =
  "You are an expert software engineer. Design a flood warning app for Sohanabad district that uses AI and IoT sensors to predict floods and send SMS alerts to people. Use cloud, machine learning and a mobile app. Make it fast, secure and cheap. Give me the full system design.";
