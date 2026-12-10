"use strict";

const quiz = document.getElementById("issue-quiz");
const results = document.getElementById("quiz-results");
const answers = document.getElementById("profile-answers");
const progress = document.getElementById("quiz-progress");
const statusLine = document.getElementById("profile-status");
const title = document.getElementById("profile-title");
const submit = quiz.querySelector('button[type="submit"]');
const sections = [...quiz.querySelectorAll(".quiz-section")];
const questions = [...quiz.querySelectorAll("[data-topic]")];

function updateProgress() {
  const count = questions.filter((question) => question.querySelector("input:checked")).length;
  progress.textContent = `${count} of ${questions.length} questions answered`;
}

function clearProfile() {
  results.hidden = true;
  answers.replaceChildren();
  statusLine.textContent = "";
}

quiz.addEventListener("submit", (event) => {
  event.preventDefault();
  clearProfile();
  results.hidden = false;
  let count = 0;

  for (const section of sections) {
    const list = document.createElement("dl");
    for (const question of section.querySelectorAll("[data-topic]")) {
      const response = question.querySelector("input:checked");
      if (!response) continue;
      count++;
      const name = document.createElement("dt");
      name.textContent = question.dataset.title;
      const answer = document.createElement("dd");
      answer.textContent = response.labels[0].textContent.trim();
      const edit = document.createElement("a");
      edit.href = "#" + question.id;
      edit.textContent = "Revisit answer";
      edit.setAttribute("aria-label", "Revisit answer on " + question.dataset.title);
      edit.addEventListener("click", (event) => {
        event.preventDefault();
        response.focus();
      });
      answer.append(" ", edit);
      list.append(name, answer);
    }
    if (list.childElementCount) {
      const heading = document.createElement("h3");
      heading.textContent = section.querySelector("h2").textContent;
      answers.append(heading, list);
    }
  }

  statusLine.textContent = count
    ? `You answered ${count} of ${questions.length} questions. Which of these positions would matter most to you when comparing candidates or votes?`
    : "Choose an answer on at least one issue to see your profile.";
  title.focus();
});

quiz.addEventListener("change", () => {
  clearProfile();
  updateProgress();
});
quiz.addEventListener("reset", () => {
  clearProfile();
  // Reset fires before the browser restores the radio buttons.
  setTimeout(updateProgress, 0);
});
updateProgress();
submit.disabled = false;
