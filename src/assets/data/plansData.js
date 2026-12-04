// Trip plans data for Trip Tune. Frontend only: the AI plan page builds a plan from this file.
// Each plan: one city, a hotel (name matches hotelsData.js), approximate daily budget in USD,
// and up to 4 day templates. theme: history | culture | leisure | adventure.
// spots: names from destinationsData.js, the plan page shows their photos.
// Budgets are rough estimates, not quotes.

const plansData = [
  {
    id: "cairo",
    city: "Cairo & Giza",
    hotel: "Marriott Mena House, Cairo",
    budget: { low: 60, mid: 140, high: 300 },
    days: [
      { theme: "history", title: "Pyramids and Sphinx", morning: "Pyramids of Giza and the Great Sphinx of Giza, go early to avoid heat and crowds.", afternoon: "Grand Egyptian Museum.", evening: "Dinner with a view near the Giza plateau.", spots: ["Pyramids of Giza","Great Sphinx of Giza","Grand Egyptian Museum"] },
      { theme: "history", title: "Old Memphis route", morning: "Saqqara and the Step Pyramid.", afternoon: "Dahshur and Memphis.", evening: "Rest at the hotel.", spots: ["Saqqara","Dahshur","Memphis"] },
      { theme: "culture", title: "Islamic and Coptic Cairo", morning: "Citadel of Saladin and Sultan Hassan Mosque.", afternoon: "Khan El-Khalili bazaar and Al-Muizz Street.", evening: "Tea and street food in the old city.", spots: ["Al-Muizz Street","Sultan Hassan Mosque","Citadel of Saladin","Khan El-Khalili"] },
      { theme: "leisure", title: "Nile and green spaces", morning: "Al-Azhar Park.", afternoon: "Nile Felucca Sailing.", evening: "Cairo Tower view and dinner in Zamalek.", spots: ["Al-Azhar Park","Cairo Tower","Zamalek","Nile Felucca Sailing"] }
    ]
  },
  {
    id: "luxor",
    city: "Luxor",
    hotel: "Sofitel Winter Palace Luxor",
    budget: { low: 50, mid: 130, high: 280 },
    days: [
      { theme: "history", title: "East Bank temples", morning: "Karnak Temple.", afternoon: "Luxor Temple.", evening: "Walk along the Nile corniche.", spots: ["Karnak Temple","Luxor Temple"] },
      { theme: "history", title: "West Bank tombs", morning: "Valley of the Kings, start at opening time.", afternoon: "Temple of Hatshepsut and Colossi of Memnon.", evening: "Sunset on the Nile.", spots: ["Temple of Hatshepsut","Valley of the Kings","Colossi of Memnon"] },
      { theme: "culture", title: "Museums and villages", morning: "Luxor Museum.", afternoon: "Medinet Habu and Ramesseum.", evening: "Local dinner in town.", spots: ["Luxor Museum","Ramesseum","Medinet Habu"] },
      { theme: "leisure", title: "Slow day", morning: "Valley of the Queens.", afternoon: "Pool and spa time at the hotel.", evening: "Felucca ride at sunset.", spots: ["Valley of the Queens"] }
    ]
  },
  {
    id: "aswan",
    city: "Aswan",
    hotel: "Sofitel Legend Old Cataract Aswan",
    budget: { low: 45, mid: 120, high: 260 },
    days: [
      { theme: "history", title: "Philae and the Dam", morning: "Philae Temple.", afternoon: "Aswan High Dam and Unfinished Obelisk.", evening: "Dinner by the Nile.", spots: ["Philae Temple","Unfinished Obelisk","Aswan High Dam"] },
      { theme: "culture", title: "Nubian day", morning: "Nubian Museum.", afternoon: "Nubian village visit by boat.", evening: "Nubian music and dinner.", spots: ["Nubian Museum"] },
      { theme: "history", title: "Abu Simbel", morning: "Early trip to Abu Simbel Temples.", afternoon: "Return to Aswan and rest.", evening: "Light dinner.", spots: ["Abu Simbel Temples"] },
      { theme: "leisure", title: "Nile day", morning: "Felucca around the islands.", afternoon: "Free time at the hotel.", evening: "Sunset view from the terrace." }
    ]
  },
  {
    id: "alexandria",
    city: "Alexandria",
    hotel: "Steigenberger Cecil Hotel Alexandria",
    budget: { low: 45, mid: 110, high: 240 },
    days: [
      { theme: "culture", title: "Library and Corniche", morning: "Bibliotheca Alexandrina.", afternoon: "Alexandria Corniche walk.", evening: "Seafood dinner by the sea.", spots: ["Bibliotheca Alexandrina","Alexandria Corniche"] },
      { theme: "history", title: "Ancient Alexandria", morning: "Pompey's Pillar and Catacombs of Kom El Shoqafa.", afternoon: "Kom el-Dikka.", evening: "Cafe stop downtown.", spots: ["Pompey's Pillar","Catacombs of Kom El Shoqafa","Kom el-Dikka"] },
      { theme: "history", title: "Fort and palace", morning: "Citadel of Qaitbay.", afternoon: "Montaza Palace Gardens.", evening: "Rest by the sea.", spots: ["Citadel of Qaitbay","Montaza Palace Gardens"] },
      { theme: "leisure", title: "Beach day", morning: "Stanley Bridge and a coffee stop.", afternoon: "Beach time.", evening: "Dinner and a walk.", spots: ["Stanley Bridge"] }
    ]
  },
  {
    id: "hurghada",
    city: "Hurghada",
    hotel: "Steigenberger Aqua Magic Hurghada",
    budget: { low: 55, mid: 120, high: 260 },
    days: [
      { theme: "adventure", title: "Islands and snorkeling", morning: "Boat trip to Giftun Islands.", afternoon: "Snorkeling and beach lunch.", evening: "Dinner at the hotel.", spots: ["Giftun Islands"] },
      { theme: "leisure", title: "Beach and pool", morning: "Hotel beach.", afternoon: "Spa and pool.", evening: "Marina walk." },
      { theme: "adventure", title: "Desert evening", morning: "Free morning.", afternoon: "Quad or jeep desert trip.", evening: "Bedouin-style dinner under the stars." },
      { theme: "culture", title: "Day trip", morning: "Drive to El Gouna.", afternoon: "Lagoons and town walk.", evening: "Return and rest.", spots: ["El Gouna"] }
    ]
  },
  {
    id: "sharm",
    city: "Sharm El Sheikh",
    hotel: "Four Seasons Resort Sharm El Sheikh",
    budget: { low: 60, mid: 150, high: 320 },
    days: [
      { theme: "adventure", title: "Ras Mohammed", morning: "Ras Mohammed National Park.", afternoon: "Snorkeling at the reef.", evening: "Dinner in Naama Bay.", spots: ["Naama Bay","Ras Mohammed National Park"] },
      { theme: "leisure", title: "Resort day", morning: "Private beach.", afternoon: "Pool and spa.", evening: "Sunset at Naama Bay.", spots: ["Naama Bay"] },
      { theme: "culture", title: "Mount Sinai", morning: "Night climb to Mount Sinai for sunrise, then rest.", afternoon: "Saint Catherine's Monastery.", evening: "Early night.", spots: ["Saint Catherine's Monastery","Mount Sinai"] },
      { theme: "adventure", title: "Dive or snorkel", morning: "Tiran Island boat trip.", afternoon: "Snorkeling.", evening: "Free evening.", spots: ["Tiran Island"] }
    ]
  }
];

export default plansData;
