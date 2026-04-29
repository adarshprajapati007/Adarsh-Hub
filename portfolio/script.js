// 🌙 DARK MODE
function toggleMode() {
  document.body.classList.toggle("dark");
}

// 👀 PROJECT PREVIEW POPUP
function openPreview(url) {
  document.getElementById("popup").style.display = "block";
  document.getElementById("frame").src = url;
}

function closePreview() {
  document.getElementById("popup").style.display = "none";
}

// ⌨️ TYPING EFFECT
const text = "Full Stack Developer | Problem Solver | Tech Enthusiast";
let i = 0;

function typing() {
  if (i < text.length) {
    document.getElementById("typing").innerHTML += text.charAt(i);
    i++;
    setTimeout(typing, 80);
  }
}

typing();

// 🔽 SMOOTH SCROLL
document.querySelectorAll('nav a').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    document.querySelector(this.getAttribute('href'))
      .scrollIntoView({ behavior: 'smooth' });
  });
});

// 📩 FORM ALERT (basic)
document.querySelector("form").addEventListener("submit", function(e) {
  e.preventDefault();
  alert("Message sent successfully!");
})