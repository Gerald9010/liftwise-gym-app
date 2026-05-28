const exercises = [
  {
    name: "Bench Press",
    sets: "3 sets x 8 reps",
    level: "Beginner",
    summary: "Press the bar from chest height while keeping your shoulders packed and feet planted.",
    setup: ["Eyes under bar", "Feet flat", "Shoulder blades squeezed"],
    movement: ["Lower to mid chest", "Wrists stacked", "Press up and slightly back"],
    mistakes: ["Bouncing the bar", "Elbows flared wide", "Hips lifting off bench"],
    feedback: [
      ["Good", "Your bar path should move down to the middle of your chest and press back over your shoulders."],
      ["Watch", "If your shoulders feel pinched, tuck your elbows slightly and squeeze your shoulder blades harder."],
      ["Fix first", "Do not bounce the bar. Pause softly on the chest before pressing."]
    ]
  },
  {
    name: "Lat Pulldown",
    sets: "3 sets x 10 reps",
    level: "Beginner",
    summary: "Pull the bar toward your upper chest while keeping your ribs down and back engaged.",
    setup: ["Knees locked under pad", "Chest tall", "Hands just wider than shoulders"],
    movement: ["Pull elbows down", "Bar to upper chest", "Control the return"],
    mistakes: ["Leaning far back", "Shrugging shoulders", "Swinging the weight"],
    feedback: [
      ["Good", "Your elbows should travel down toward your ribs instead of pulling behind your body."],
      ["Watch", "Keep your chest tall without turning it into a big lean-back row."],
      ["Fix first", "Slow the return. If the stack slams, the weight is probably too heavy."]
    ]
  },
  {
    name: "Goblet Squat",
    sets: "3 sets x 10 reps",
    level: "Beginner",
    summary: "Hold one dumbbell close to your chest and sit between your hips with balanced feet.",
    setup: ["Dumbbell close", "Feet shoulder width", "Toes slightly out"],
    movement: ["Knees track over toes", "Chest stays proud", "Stand by pushing floor away"],
    mistakes: ["Knees collapsing in", "Heels lifting", "Folding forward"],
    feedback: [
      ["Good", "Your knees should point in the same direction as your toes during the whole rep."],
      ["Watch", "Keep the dumbbell close to your chest so your lower back does not take over."],
      ["Fix first", "If your heels lift, shorten the depth and work on control before adding weight."]
    ]
  },
  {
    name: "Seated Row",
    sets: "3 sets x 12 reps",
    level: "Beginner",
    summary: "Pull the handle toward your lower ribs while keeping your spine still and shoulders relaxed.",
    setup: ["Sit tall", "Soft knees", "Arms long at start"],
    movement: ["Pull elbows back", "Squeeze shoulder blades", "Return with control"],
    mistakes: ["Rocking torso", "Shrugging", "Yanking with arms only"],
    feedback: [
      ["Good", "The handle should finish near your lower ribs with your shoulders away from your ears."],
      ["Watch", "A little body movement is normal, but your torso should not swing every rep."],
      ["Fix first", "Start each rep with long arms, then pull from the back before bending harder at the elbows."]
    ]
  }
];

const titles = {
  today: "Today's Workout",
  library: "Exercise Library",
  coach: "Form Check"
};

const navItems = document.querySelectorAll(".nav-item");
const views = document.querySelectorAll(".view");
const viewTitle = document.getElementById("viewTitle");
const todayList = document.getElementById("todayList");
const libraryList = document.getElementById("libraryList");
const searchInput = document.getElementById("searchInput");
const exerciseSelect = document.getElementById("exerciseSelect");
const openCoach = document.getElementById("openCoach");
const startCamera = document.getElementById("startCamera");
const recordBtn = document.getElementById("recordBtn");
const analyzeBtn = document.getElementById("analyzeBtn");
const preview = document.getElementById("preview");
const cameraStage = document.querySelector(".camera-stage");
const scoreLabel = document.getElementById("scoreLabel");
const scoreValue = document.getElementById("scoreValue");
const feedbackBody = document.getElementById("feedbackBody");

let stream;
let isRecording = false;
let recordingTimer;

function setView(viewName) {
  navItems.forEach((item) => item.classList.toggle("active", item.dataset.view === viewName));
  views.forEach((view) => view.classList.toggle("active", view.id === viewName));
  viewTitle.textContent = titles[viewName];
}

function renderToday() {
  todayList.innerHTML = exercises
    .map((exercise, index) => {
      return `
        <div class="exercise-row">
          <div class="move-icon">${index + 1}</div>
          <div>
            <h4>${exercise.name}</h4>
            <p>${exercise.sets} - ${exercise.summary}</p>
          </div>
          <button class="text-button" data-learn="${exercise.name}">Learn</button>
        </div>
      `;
    })
    .join("");
}

function cueBox(title, items) {
  return `
    <div class="cue-box">
      <strong>${title}</strong>
      <ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>
    </div>
  `;
}

function renderLibrary(filter = "") {
  const normalizedFilter = filter.trim().toLowerCase();
  const visibleExercises = exercises.filter((exercise) => exercise.name.toLowerCase().includes(normalizedFilter));

  libraryList.innerHTML = visibleExercises
    .map((exercise) => {
      return `
        <article class="exercise-card">
          <div>
            <p class="eyebrow">${exercise.level}</p>
            <h4>${exercise.name}</h4>
            <p>${exercise.summary}</p>
          </div>
          <div class="cue-grid">
            ${cueBox("Set up", exercise.setup)}
            ${cueBox("Move like this", exercise.movement)}
            ${cueBox("Avoid", exercise.mistakes)}
          </div>
        </article>
      `;
    })
    .join("");
}

function renderSelect() {
  exerciseSelect.innerHTML = exercises.map((exercise) => `<option>${exercise.name}</option>`).join("");
}

function showFeedback() {
  const selected = exercises.find((exercise) => exercise.name === exerciseSelect.value) || exercises[0];
  scoreLabel.textContent = "Technique checklist";
  scoreValue.textContent = "82%";
  feedbackBody.innerHTML = selected.feedback
    .map(([label, text], index) => {
      const status = index === 0 ? "" : index === 1 ? "warning" : "danger";
      return `
        <div class="feedback-item ${status}">
          <strong>${label}</strong>
          <p>${text}</p>
        </div>
      `;
    })
    .join("");
}

navItems.forEach((item) => {
  item.addEventListener("click", () => setView(item.dataset.view));
});

openCoach.addEventListener("click", () => setView("coach"));

todayList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-learn]");
  if (!button) return;
  searchInput.value = button.dataset.learn;
  renderLibrary(button.dataset.learn);
  setView("library");
});

searchInput.addEventListener("input", (event) => renderLibrary(event.target.value));

startCamera.addEventListener("click", async () => {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    preview.srcObject = stream;
    await preview.play();
    cameraStage.classList.add("live");
    recordBtn.disabled = false;
    startCamera.textContent = "Camera on";
  } catch (error) {
    feedbackBody.innerHTML = `
      <div class="feedback-item danger">
        <strong>Camera blocked</strong>
        <p>Allow camera access in your browser, then try again. The form check needs a clear side or front view.</p>
      </div>
    `;
  }
});

recordBtn.addEventListener("click", () => {
  if (isRecording) {
    clearTimeout(recordingTimer);
    isRecording = false;
    recordBtn.innerHTML = '<span data-icon="record"></span>Record';
    analyzeBtn.disabled = false;
    return;
  }

  isRecording = true;
  analyzeBtn.disabled = true;
  recordBtn.innerHTML = '<span data-icon="record"></span>Stop';
  scoreLabel.textContent = "Recording set";
  scoreValue.textContent = "REC";
  feedbackBody.innerHTML = `
    <div class="feedback-item warning">
      <strong>Keep the full body in frame</strong>
      <p>Film from the side for squats and from a front angle for rows or pulldowns.</p>
    </div>
  `;

  recordingTimer = setTimeout(() => {
    isRecording = false;
    recordBtn.innerHTML = '<span data-icon="record"></span>Record';
    analyzeBtn.disabled = false;
    scoreLabel.textContent = "Recording saved";
    scoreValue.textContent = "Ready";
  }, 5000);
});

analyzeBtn.addEventListener("click", showFeedback);

renderToday();
renderLibrary();
renderSelect();
