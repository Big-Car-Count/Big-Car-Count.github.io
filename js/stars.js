// Define the submissions variable
let submissions = Number(getCookie("BCC_count")) || 0;

// Define the thresholds for each star
const thresholds = [10, 50, 100, 500, 1000, 10000, 1000000];

const STAR_PATH = "M528.1 171.5L382 150.2 288 0 194 150.2 47.9 171.5 136.2 290.4 93.2 443.5 288 371.3 482.8 443.5 439.8 290.4z";

// Function to calculate stars
function calculateStars(submissions) {
    let stars = 0;
    for (let i = 0; i < thresholds.length; i++) {
        if (submissions >= thresholds[i]) {
            stars++;
        } else {
            break;
        }
    }
    return stars;
}

function starsMessage(stars) {
    if (stars == 0) {return 'Newbie: submit observations to earn stars'} else
    if (stars == 1) {return 'Apprentice Surveyor'} else
    if (stars == 2) {return 'Local Expert'} else
    if (stars == 3) {return 'Neighbourhood Champion'} else
    if (stars == 4) {return 'Pro Car Spotter'} else
    if (stars == 5) {return 'Outstanding Surveyor'} else
    return 'Scientific Superstar'
}


// Function to calculate progress
function calculateProgress(submissions) {
    let progress = 100;
    for (let i = 0; i < thresholds.length; i++) {
        if (submissions < thresholds[i]) {
            progress = (submissions / thresholds[i]) * 100;
            break;
        }
    }
    return progress;
}

function nextThreshold(submissions) {
    return thresholds.find(t => submissions < t);
}

// Calculate stars and progress
let stars = calculateStars(submissions);
let progress = calculateProgress(submissions);

document.getElementById("count").textContent = submissions.toLocaleString("en-GB");

// Display stars
let starsDiv = document.getElementById('stars');
starsDiv.setAttribute('aria-label', stars + ' of ' + thresholds.length + ' stars');
for (let i = 0; i < thresholds.length; i++) {
    let star = document.createElement('img');
    let colour = i < stars ? '%23f7d117' : 'rgba(255,255,255,0.3)';
    star.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><path fill="' + colour + '" d="' + STAR_PATH + '"/></svg>';
    star.alt = '';
    starsDiv.appendChild(star);
}

// Display progress bar
let progressBar = document.getElementById('progress-bar');
progressBar.style.width = progress + '%';
progressBar.parentElement.setAttribute('aria-valuenow', Math.round(progress));

let next = nextThreshold(submissions);
document.getElementById('progress-text').textContent = next
    ? (next - submissions).toLocaleString("en-GB") + ' more to your next star'
    : 'You have earned every star!';

// Display starsMessage
document.getElementById('stars-message').textContent = starsMessage(stars);

// Check if registered
var reg = getCookie("registered");

if(reg === "true"){
  document.getElementById('registered').innerHTML = "<p><b>Your device is registered.</b></p>";
}

document.getElementById('version').textContent = APP_VERSION;
