"use strict";

const housingZip = document.getElementById("housing-zip");
const housingRollCalls = [
  {
    chamber: "House",
    list: document.getElementById("housing-house-votes"),
    positions: {
      "Herbert C. Conaway, Jr.": "Yea",
      "Bonnie Watson Coleman": "Yea",
      "Jerrold Nadler": "Not voting"
    }
  },
  {
    chamber: "Senate",
    list: document.getElementById("housing-senate-votes"),
    positions: {
      "Cory A. Booker": "Yea",
      "Andy Kim": "Yea",
      "Kirsten E. Gillibrand": "Yea",
      "Charles E. Schumer": "Yea"
    }
  }
];

function renderHousingVotes() {
  const { members } = window.FIELD_GUIDE_DEMO[housingZip.value];
  for (const { chamber, list, positions } of housingRollCalls) {
    const rows = members.filter(member => member.chamber === chamber).map(member => {
      const row = document.createElement("li");
      const name = document.createElement("span");
      name.textContent = `${member.name} (${member.area})`;
      const position = document.createElement("strong");
      position.textContent = positions[member.name] ?? "Vote unavailable";
      row.append(name, position);
      return row;
    });
    list.replaceChildren(...rows);
  }
}

housingZip.addEventListener("change", renderHousingVotes);
renderHousingVotes();
