let time = document.getElementById('time');
let alarmTime = document.getElementById('alarmTime');
let alarmSound = document.getElementById('alarmSound');
let clockBody = document.getElementById('clockBody');
let isRinging = false; // Flag to prevent triggering play() repeatedly
const blastCanvas = document.getElementById('blastCanvas');
const ctx = blastCanvas.getContext('2d');
let particles = [];
let burstTimer = null;
let rafId = null;

function resizeCanvas() {
    blastCanvas.width = window.innerWidth;
    blastCanvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function spawnCrackerBurst(x, y) {
    const colors = ['#ff2a00', '#ffae00', '#fff200', '#ff007f', '#00e5ff', '#ffffff'];
    for (let i = 0; i < 55; i++) {
        const angle = (Math.PI * 2 * i) / 55 + (Math.random() - 0.5) * 0.25;
        const speed = 2.5 + Math.random() * 8.5;
        particles.push({
            x, y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            decay: 0.015 + Math.random() * 0.02,
            size: 2 + Math.random() * 4,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }
}

function renderBlastFrame() {
    ctx.clearRect(0, 0, blastCanvas.width, blastCanvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.12;
        p.vx *= 0.985;
        p.life -= p.decay;

        if (p.life <= 0) {
            particles.splice(i, 1);
            continue;
        }

        ctx.globalAlpha = Math.max(p.life, 0);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.globalAlpha = 1;
    if (isRinging || particles.length > 0) {
        rafId = requestAnimationFrame(renderBlastFrame);
    }
}

function startCrackers() {
    blastCanvas.classList.add('active');
    spawnCrackerBurst(blastCanvas.width * 0.5, blastCanvas.height * 0.45);
    burstTimer = setInterval(() => {
        spawnCrackerBurst(
            blastCanvas.width * (0.15 + Math.random() * 0.7),
            blastCanvas.height * (0.15 + Math.random() * 0.55)
        );
    }, 600);
    cancelAnimationFrame(rafId);
    renderBlastFrame();
}

function stopCrackers() {
    clearInterval(burstTimer);
    burstTimer = null;
    particles = [];
    cancelAnimationFrame(rafId);
    ctx.clearRect(0, 0, blastCanvas.width, blastCanvas.height);
    blastCanvas.classList.remove('active');
}

function updateTime() {
    let now = new Date();
    let hours = now.getHours();
    let minutes = now.getMinutes();
    let seconds = now.getSeconds();

    minutes = formatTime(minutes);
    seconds = formatTime(seconds);

    // Added span tags around the colons for the blinking animation
    time.innerHTML = hours + '<span class="colon">:</span>' + minutes + '<span class="colon">:</span>' + seconds;

    // Check the alarm every second
    checkAlarm();

    setTimeout(updateTime, 1000);
}

function formatTime(i) {
    if (i < 10) {i = "0" + i};  // add zero in front of numbers < 10
    return i;
}

function checkAlarm() {
    // If no alarm is set, do nothing
    if (!alarmTime.value) return;

    let now = new Date();
    let currentHours = now.getHours();
    let currentMinutes = now.getMinutes();

    let alarmHours = parseInt(alarmTime.value.split(':')[0]);
    let alarmMinutes = parseInt(alarmTime.value.split(':')[1]);

    // Trigger the alarm if times match and it isn't already ringing
    if (currentHours === alarmHours && currentMinutes === alarmMinutes) {
        if (!isRinging) {
            alarmSound.play();
            clockBody.classList.add('ringing'); // Triggers the CSS shake/pulse animation
            startCrackers();
            isRinging = true;
        }
    } else {
        // Automatically reset the ringing flag once the minute passes
        isRinging = false;
    }
}

function stopAlarm() {
    alarmSound.pause();
    alarmSound.currentTime = 0; // Reset the audio to the beginning
    clockBody.classList.remove('ringing'); // Stop the animations

    // Clear the input so it doesn't immediately ring again
    stopCrackers();
    alarmTime.value = "";
    isRinging = false;
}