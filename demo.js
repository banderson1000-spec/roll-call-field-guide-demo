"use strict";

const byId = (id) => document.getElementById(id);
function element(tag, content, className) {
  const node = document.createElement(tag);
  node.textContent = content ?? "";
  if (className) node.className = className;
  return node;
}

function link(label, url) {
  const node = element("a", label);
  node.href = url;
  node.target = "_blank";
  node.rel = "noopener noreferrer";
  return node;
}

function renderExplanation(panel, explanation) {
  const contents = [
    element("h4", "What this vote was about"),
    element("p", explanation.plain_summary, "plain-summary")
  ];
  const tally = explanation.tally ?? {};
  const counts = [
    ["yes", "Yes"], ["no", "No"], ["present", "Present"], ["not_voting", "Not voting"]
  ].filter(([key]) => Number.isInteger(tally[key]))
    .map(([key, label]) => label + " " + tally[key].toLocaleString("en-US"));
  if (counts.length) contents.push(element("p", counts.join(" · "), "vote-tally"));
  if (tally.present > 0) {
    contents.push(element("p", "Members recorded as present cast neither a yes nor a no vote.", "caption"));
  }

  const sources = element("div", "", "vote-sources");
  sources.append(link("See how every member voted ↗", explanation.official_url));
  if (explanation.measure_url) {
    sources.append(link("View the measure on Congress.gov ↗", explanation.measure_url));
  }
  if (explanation.amendment_url) {
    sources.append(link("Read the amendment on Congress.gov ↗", explanation.amendment_url));
  }
  contents.push(sources);

  const details = element("details", "", "vote-source-details");
  details.append(element("summary", "Official wording and background"));
  if (explanation.question) details.append(element("p", "Official question: " + explanation.question));
  if (explanation.description) details.append(element("p", "Official description: " + explanation.description));
  if (explanation.amendment) details.append(element("p", "Amendment: " + explanation.amendment));
  if (explanation.purpose && explanation.purpose !== explanation.description) {
    details.append(element("p", "Official amendment purpose: " + explanation.purpose));
  }
  if (explanation.measure_title && explanation.measure_title !== explanation.description) {
    details.append(element("p", "Official title as introduced: " + explanation.measure_title));
  }
  if (explanation.summary) {
    const { stage, date, excerpt } = explanation.summary;
    details.append(element("h4", "Bill background from the Congressional Research Service"));
    details.append(element("p", [stage, date, "Excerpt"].filter(Boolean).join(" · "), "caption"));
    details.append(...excerpt.map((paragraph) => element("p", paragraph)));
    details.append(link("Read the official bill summaries ↗", explanation.measure_url + "/summaries"));
  } else if (explanation.summary_status) {
    details.append(element("p", explanation.summary_status, "caption"));
  }
  contents.push(details);
  panel.replaceChildren(...contents);
}


function renderMember(member) {
  const voteList = byId("demo-votes");
  const header = element("div", "", "section-head");
  header.append(element("h2", member.name), link("Official member profile ↗", member.source));
  const description = element("p", "Selected recorded votes from the demo snapshot.", "caption");
  const records = member.votes.map((vote) => {
    const article = element("article", "", "record");
    const body = element("div");
    body.append(element("p", vote.date + " · Roll call " + vote.number, "caption"),
      element("h3", vote.title), element("p", "Chamber result: " + vote.outcome, "caption"));
    const details = element("details", "", "explanation");
    details.append(element("summary", "Explain this vote"));
    const panel = element("div", "", "explanation-body");
    renderExplanation(panel, vote.explanation);
    details.append(panel);
    body.append(link("Official roll call ↗", vote.explanation.official_url), details);
    article.append(body, element("strong", vote.position, "position"));
    return article;
  });
  voteList.replaceChildren(header, description, ...records);
}

byId("demo-lookup").addEventListener("submit", (event) => {
  event.preventDefault();
  const selected = window.FIELD_GUIDE_DEMO[byId("demo-postal").value];
  if (!selected) return;
  byId("demo-districts").textContent = selected.districts.length > 1
    ? "This ZIP overlaps " + selected.districts.join(" and ") + ". The demo shows both House districts."
    : "House district: " + selected.districts[0] + ".";
  const buttons = selected.members.map((member) => {
    const button = element("button", "", "member");
    button.type = "button";
    button.append(element("span", member.chamber + " / " + member.area, "eyebrow"), element("strong", member.name));
    button.addEventListener("click", () => {
      for (const item of buttons) item.setAttribute("aria-pressed", String(item === button));
      renderMember(member);
    });
    return button;
  });
  byId("demo-members").replaceChildren(...buttons);
  byId("demo-results").hidden = false;
  buttons[0].click();
  byId("officials-title").focus();
});
