import type { Scenario } from ".";

export const heatwave: Scenario = {
  id: "heatwave",
  title: "Saya: a heatwave health-alert and response system for Mehranpur",
  system: "Saya",
  audience: "the City Health Directorate",
  isOfficialSample: false,
  summary: "Deaths tripled during a five-day heatwave, yet the alert had gone out two days earlier.",
  intro: [
    "Mehranpur is a fictional coastal city of 11 million people. In June 2026 a five-day heatwave coincided with long power cuts. Burials in the city's main graveyards were about three times the normal figure, but hospitals recorded only 212 heat deaths. A heat alert had been issued two days before the peak. A review could not agree on why it did so little. The candidates are a threshold based on air temperature that ignored humidity, an alert that reached officials but never left their inboxes, residents who understood it but could not stop working, or ambulances and cooling centres sent to the wrong districts.",
    "The City Health Directorate has hired your team to design and build Saya before next summer, 7 months from now. The system must predict dangerous heat by neighbourhood, warn people, direct ambulances and cooling centres, and count the harm honestly.",
  ],
  sections: [
    {
      heading: "What exists today",
      points: [
        "Three official weather stations, all near the airport and the coast. Dense inland settlements can feel far hotter, but nobody has measured by how much.",
        "Forty low-cost temperature sensors left over from a university project. About half still report, and none has been calibrated since installation.",
        "Hospital emergency registers. Two of nine public hospitals are digital; the others use paper, and staff record heatstroke under several different names.",
        "Power-cut schedules from the electricity company, published as images on social media and often wrong.",
        "A health IT unit of 5 staff. Two ambulance services run separate dispatch systems and do not share positions.",
      ],
    },
    {
      heading: "The people involved",
      points: [
        "About half of residents live in informal settlements with metal or concrete roofs and irregular water.",
        "Labourers, street vendors and delivery riders lose a day's income if they stop working. Elderly people living alone and women in closed, unventilated rooms are rarely seen by outreach teams.",
        "Urdu, Sindhi, Pashto and Balochi are spoken, and many residents read none of them comfortably.",
        "In 2026 a viral voice note claimed that cooling centres were checking identity cards to evict migrants. Attendance collapsed the next day.",
        "Some factory owners and construction contractors lobby against heat alerts because an alert could oblige them to stop work.",
      ],
    },
    {
      heading: "What the stakeholders want (they disagree)",
      points: [
        "City Health Directorate: 72 hours of notice for each neighbourhood, and no more than 2 unnecessary alerts per summer.",
        "Hospitals: early figures on expected patients, without extra data entry for emergency staff.",
        "Ambulance services: priority routes and locations, but neither wants to show its positions to the other.",
        "Electricity company: no public statement linking its power cuts to deaths.",
        "Labour groups and NGOs: open neighbourhood-level data and enforceable rest hours.",
        "Residents: advice they can afford to follow, and cooling centres that are near, safe for women and ask no questions.",
      ],
    },
    {
      heading: "Constraints",
      points: [
        "Capital budget PKR 70 million; running budget PKR 12 million a year.",
        "Patient records and the locations of vulnerable people must be protected under national data-protection rules.",
        "New equipment must survive heat, dust and salt air, use little power and have a disposal plan.",
        "The system must keep working, in some form, through power cuts of up to 14 hours and when mobile towers run out of backup power.",
      ],
    },
  ],
  markerNotes: [
    "C1.a: sensing, data collection, heat-risk forecasting, decision, dissemination, ambulance and cooling-centre response, harm counting.",
    "C1.b: data-flow diagram, alert state machine, neighbourhood heat-risk or exposure-vulnerability model, facility location or routing graph.",
    "C1.c: heat index or wet-bulb temperature, missed-event vs false-alert trade-off, excess-mortality estimation, uncertainty between sparse stations, sensor error.",
    "C1.e: 72 hours and at most 2 unnecessary alerts become target recall, precision and lead time.",
    "C2.a: fewer deaths and harm across the whole warning-to-response chain, not \"build a weather app\".",
    "C2.b: the weak effect of the 2026 alert. Evidence such as humidity records, message logs, worker interviews, dispatch logs, burial records by district.",
    "C2.c: notice vs unnecessary alerts, open data vs privacy, worker safety vs lost income or production, hospital data needs vs staff workload, transparency vs the electricity company's wishes.",
    "C2.d: weaker voices are labourers, elderly people alone, women indoors and migrants. Adverse influences are employer lobbying, rumours and the electricity company's pressure.",
    "C2.e: heat-health action plans used in other cities, with sources.",
    "C3.c: lead time, false-alert rate, people reached, ambulance response time, excess deaths, availability, cost.",
    "C3.d: failure-mode analysis, human authorisation, protection against fake voice notes, what happens if an alert is missed.",
    "C3.e: voice messages, local languages, women's access to cooling centres, income loss, migrants' trust, fairness between districts, audit trail when alerts are delayed under pressure.",
    "C3.f: low-power equipment, e-waste, health data protection.",
    "C3.g: PKR 70 m capital, PKR 12 m a year, 7 months, 5 staff.",
    "C4.a: calibrated low-cost sensors, satellite land-surface temperature, spatial interpolation, time-series or count models, IVR or cell broadcast, GIS, dispatch integration, offline-first data entry.",
    "C4.c: satellite surface temperature is not air temperature, uncalibrated sensors drift, few labelled deaths, broadcast needs powered towers.",
    "C4.d: recalibrating the old sensors, reading paper registers, inconsistent diagnosis names, sharing ambulance positions without exposing them to a rival.",
    "C4.e: replaying June 2026, co-locating sensors with official stations, drills, a pilot in a few neighbourhoods.",
  ],
};
