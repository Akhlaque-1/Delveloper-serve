// Survey questions
const questions = [
  { question: "Which programming language do you like most?", options: ["JavaScript","Python","TypeScript","Java"] },
  { question: "Which framework do you prefer?", options: ["React","Angular","Vue","Svelte"] },
  { question: "Which database do you use?", options: ["MySQL","MongoDB","PostgreSQL","SQLite"] }
];

const pollForm = document.getElementById("pollForm");
const questionText = document.getElementById("questionText");
const optionsContainer = document.getElementById("optionsContainer");
const resultsBox = document.getElementById("results");
const resultsContainer = document.getElementById("resultsContainer");
const resetBtn = document.getElementById("resetBtn");
const questionCard = document.getElementById("questionCard");
const darkModeToggle = document.getElementById("darkModeToggle");
const progressBar = document.getElementById("progressBar");

let currentQuestion = 0;

// ✅ Safe initialization for votes
let storedVotes = JSON.parse(localStorage.getItem("votes"));
let votes = [];

questions.forEach((q, i) => {
  if (storedVotes && storedVotes[i]) {
    votes[i] = storedVotes[i];
  } else {
    let obj = {};
    q.options.forEach(opt => obj[opt] = 0);
    votes[i] = obj;
  }
});

// ✅ Initialize hasVoted only for current session
let hasVoted = Array(questions.length).fill(false);

// Display current question
function displayQuestion() {
  const q = questions[currentQuestion];
  questionText.innerText = q.question;
  optionsContainer.innerHTML = "";

  q.options.forEach((opt, i)=>{
    optionsContainer.innerHTML += `
      <div class="form-check mb-2">
        <input class="form-check-input" type="radio" name="poll" id="opt${i}" value="${opt}">
        <label class="form-check-label" for="opt${i}">${opt}</label>
      </div>`;
  });

  document.getElementById("voteBtn").innerText = currentQuestion===questions.length-1?"Submit Survey":"Next Question";

  // Update progress bar
  const percent = (currentQuestion / questions.length) * 100;
  progressBar.style.width = `${percent}%`;
}

// Initial display
displayQuestion();

// Form submit handler
pollForm.addEventListener("submit", function(e){
  e.preventDefault();
  const selected = document.querySelector('input[name="poll"]:checked');
  if(!selected){ alert("⚠️ Please select an option!"); return; }

  if(hasVoted[currentQuestion]){ 
    alert("❌ You already voted this question in this session!"); 
    return; 
  }

  votes[currentQuestion][selected.value]++;
  hasVoted[currentQuestion] = true;

  // Store votes only
  localStorage.setItem("votes", JSON.stringify(votes));

  currentQuestion++;
  if(currentQuestion < questions.length) displayQuestion();
  else showResults();
});

// Show results with Chart.js
function showResults(){
  questionCard.style.display="none";
  resultsBox.style.display="block";
  resultsContainer.innerHTML="";

  questions.forEach((q,i)=>{
    const total = Object.values(votes[i]).reduce((a,b)=>a+b,0);

    const div = document.createElement("div");
    div.className="mb-5";

    const h6 = document.createElement("h6");
    h6.innerText = `${q.question} (Total Votes: ${total})`;
    div.appendChild(h6);

    const canvas = document.createElement("canvas");
    canvas.id = `chart${i}`;
    div.appendChild(canvas);
    resultsContainer.appendChild(div);

    const data = {
      labels: q.options,
      datasets: [{
        label: "Votes",
        data: q.options.map(opt=>votes[i][opt]),
        backgroundColor: ["#0d6efd","#198754","#ffc107","#dc3545"]
      }]
    };

    const config = {
      type:"bar",
      data,
      options:{
        responsive:true,
        animation: { duration: 1200, easing: 'easeOutQuart' },
        plugins:{ legend:{display:false} },
        scales:{ y:{ beginAtZero:true, precision:0 } }
      }
    };

    new Chart(document.getElementById(`chart${i}`), config);
  });
}

// Reset survey
resetBtn.addEventListener("click", ()=>{
  if(confirm("Reset all votes?")){
    votes = questions.map(q=>{let obj={}; q.options.forEach(opt=>obj[opt]=0); return obj;});
    hasVoted = Array(questions.length).fill(false);
    localStorage.clear();
    location.reload();
  }
});

// Dark mode toggle
darkModeToggle.addEventListener("click", ()=>{
  document.body.classList.toggle("dark-mode");
});
