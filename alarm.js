/******************************************************************************
 * alarm.js - JavaScript Alarm Clock (program logic)
 *
 * Author:      Brendan Bay
 * Description: Shows the current time plus two other time zones, runs a
 *              wake-up alarm and a nap alarm, lets the user choose between
 *              built-in sounds or add their own sound file, and includes a
 *              stopwatch.
 *
 * Usage:       Loaded by index.html. Open index.html in a web browser.
 *
 * How it works:
 *   - Once per second, updateClocks() redraws the clocks and checks both
 *     alarms.
 *   - Built-in sounds are generated with the Web Audio API, so no sound
 *     files are needed. Sounds the user adds are played with an Audio object.
 *   - The stopwatch measures time with Date.now() so it stays accurate.
 ******************************************************************************/

//------------------------------------------------------------------------------
// Configuration / global constants
//------------------------------------------------------------------------------

// Built-in sounds. "value" is used in the code, "name" is shown to the user.
const BUILT_IN_SOUNDS = [
    { value: "beep",   name: "Beep" },
    { value: "chime",  name: "Chime" },
    { value: "buzzer", name: "Buzzer" }
];

const REPEAT_SOUND_MS = 1500;   // how often a built-in sound repeats while ringing
const STOPWATCH_UPDATE_MS = 10; // how often the stopwatch display refreshes

//------------------------------------------------------------------------------
// Global variables
//------------------------------------------------------------------------------

let audioContext = null;   // Web Audio context (created after the first click)
let customSounds = [];     // sounds the user added: { name, url }

// One object per alarm. "time" is "HH:MM" (24-hour), "on" is true/false,
// and "lastRung" stops the same alarm from ringing twice in the same minute.
let alarms = {
    wake: { label: "Wake-Up", time: "", on: false, lastRung: "" },
    nap:  { label: "Nap",     time: "", on: false, lastRung: "" }
};

let ringingRepeat = null;  // interval that repeats a built-in sound
let ringingAudio = null;   // Audio object for a custom sound that is ringing

let stopwatchStart = 0;    // time (ms) the stopwatch was last started
let stopwatchElapsed = 0;  // total time (ms) counted so far
let stopwatchTimer = null; // interval that refreshes the display

//------------------------------------------------------------------------------
// Utility functions
//------------------------------------------------------------------------------

// pad(number): adds a leading zero, e.g. 7 -> "07".
function pad(number) {
    return String(number).padStart(2, "0");
}

// formatTime(date, timeZone): returns a time like "7:05:09 PM".
// If timeZone is left out, the computer's local time zone is used.
function formatTime(date, timeZone) {
    return date.toLocaleTimeString("en-US", {
        timeZone: timeZone,
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit"
    });
}

// to12Hour(time): turns "HH:MM" (24-hour) into "h:MM AM/PM" for messages.
function to12Hour(time) {
    let parts = time.split(":");
    let hour = Number(parts[0]);
    let ampm = hour >= 12 ? "PM" : "AM";
    hour = hour % 12;
    if (hour === 0) {
        hour = 12;
    }
    return hour + ":" + parts[1] + " " + ampm;
}

// setStatus(id, message): writes a message into a status line on the page.
function setStatus(id, message) {
    document.getElementById(id).textContent = message;
}

//------------------------------------------------------------------------------
// Clocks
//------------------------------------------------------------------------------

// updateClocks(): runs every second. Redraws all three clocks and checks
// whether either alarm should go off.
function updateClocks() {
    let now = new Date();

    document.getElementById("localTime").textContent = formatTime(now);

    let zone1 = document.getElementById("zone1Select").value;
    let zone2 = document.getElementById("zone2Select").value;
    document.getElementById("zone1Time").textContent = formatTime(now, zone1);
    document.getElementById("zone2Time").textContent = formatTime(now, zone2);

    checkAlarm("wake", now);
    checkAlarm("nap", now);
}

//------------------------------------------------------------------------------
// Alarms
//------------------------------------------------------------------------------

// setAlarm(name): reads the time box for "wake" or "nap" and turns that
// alarm on.
function setAlarm(name) {
    let time = document.getElementById(name + "Time").value;

    if (time === "") {
        setStatus(name + "Status", "Please pick a time first.");
        return;
    }

    alarms[name].time = time;
    alarms[name].on = true;
    alarms[name].lastRung = "";
    setStatus(name + "Status", "Alarm set for " + to12Hour(time) + ".");
}

// clearAlarm(name): turns an alarm off.
function clearAlarm(name) {
    alarms[name].on = false;
    setStatus(name + "Status", "Alarm is off.");
}

// checkAlarm(name, now): if the alarm is on and the current hour and minute
// match its time, start ringing.
function checkAlarm(name, now) {
    let alarm = alarms[name];
    if (!alarm.on) {
        return;
    }

    let currentTime = pad(now.getHours()) + ":" + pad(now.getMinutes());

    // Include the date so the alarm rings again tomorrow at the same time,
    // but only once per day.
    let ringKey = now.toDateString() + " " + currentTime;

    if (currentTime === alarm.time && alarm.lastRung !== ringKey) {
        alarm.lastRung = ringKey;
        startRinging(name);
    }
}

// startRinging(name): shows the red banner and plays the alarm's sound on
// repeat until the user presses Stop.
function startRinging(name) {
    stopRinging();   // stop anything that is already ringing

    document.getElementById("ringingText").textContent =
        alarms[name].label + " alarm! (" + to12Hour(alarms[name].time) + ")";
    document.getElementById("ringingBanner").style.display = "block";

    let sound = document.getElementById(name + "Sound").value;

    if (sound.startsWith("custom")) {
        // Custom sound files loop on their own.
        let index = Number(sound.split("-")[1]);
        ringingAudio = new Audio(customSounds[index].url);
        ringingAudio.loop = true;
        ringingAudio.play();
    } else {
        // Built-in sounds play once, then repeat on a timer.
        playBuiltInSound(sound);
        ringingRepeat = setInterval(function () {
            playBuiltInSound(sound);
        }, REPEAT_SOUND_MS);
    }
}

// stopRinging(): stops any sound and hides the banner.
function stopRinging() {
    if (ringingRepeat !== null) {
        clearInterval(ringingRepeat);
        ringingRepeat = null;
    }
    if (ringingAudio !== null) {
        ringingAudio.pause();
        ringingAudio = null;
    }
    document.getElementById("ringingBanner").style.display = "none";
}

// testSound(name): plays the selected sound one time so the user can hear it.
function testSound(name) {
    let sound = document.getElementById(name + "Sound").value;

    if (sound.startsWith("custom")) {
        let index = Number(sound.split("-")[1]);
        new Audio(customSounds[index].url).play();
    } else {
        playBuiltInSound(sound);
    }
}

//------------------------------------------------------------------------------
// Sounds
//------------------------------------------------------------------------------

// startAudio(): browsers only allow sound after the user clicks something,
// so the audio context is created (or resumed) on the first click.
function startAudio() {
    if (audioContext === null) {
        audioContext = new AudioContext();
    }
    if (audioContext.state === "suspended") {
        audioContext.resume();
    }
}

// playTone(frequency, startDelay, duration, waveType): plays a single note.
//   frequency  - pitch in hertz (higher number = higher note)
//   startDelay - seconds to wait before playing
//   duration   - how long the note lasts in seconds
//   waveType   - "sine" (smooth), "square" (beepy), or "sawtooth" (harsh)
function playTone(frequency, startDelay, duration, waveType) {
    startAudio();
    let start = audioContext.currentTime + startDelay;

    let oscillator = audioContext.createOscillator(); // makes the sound
    let volume = audioContext.createGain();           // controls loudness

    oscillator.type = waveType;
    oscillator.frequency.value = frequency;

    // Start at 30% volume and fade out so the note doesn't click.
    volume.gain.setValueAtTime(0.3, start);
    volume.gain.exponentialRampToValueAtTime(0.001, start + duration);

    oscillator.connect(volume);
    volume.connect(audioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + duration);
}

// playBuiltInSound(sound): plays one of the built-in sounds once.
function playBuiltInSound(sound) {
    switch (sound) {
        case "beep":   // two short high beeps
            playTone(880, 0, 0.15, "square");
            playTone(880, 0.25, 0.15, "square");
            break;
        case "chime":  // three rising notes (C, E, G)
            playTone(523, 0, 0.4, "sine");
            playTone(659, 0.3, 0.4, "sine");
            playTone(784, 0.6, 0.6, "sine");
            break;
        case "buzzer": // one low, harsh buzz
            playTone(150, 0, 0.8, "sawtooth");
            break;
    }
}

// fillSoundLists(): fills both sound drop-downs with the built-in sounds and
// any custom sounds. It keeps whatever each list already had selected.
function fillSoundLists() {
    let lists = document.querySelectorAll(".sound-select");

    lists.forEach(function (list) {
        let previous = list.value;
        list.innerHTML = "";

        BUILT_IN_SOUNDS.forEach(function (sound) {
            list.add(new Option(sound.name, sound.value));
        });

        customSounds.forEach(function (sound, index) {
            list.add(new Option(sound.name + " (custom)", "custom-" + index));
        });

        if (previous !== "") {
            list.value = previous;
        }
    });
}

// addCustomSound(): runs when the user picks an audio file. Adds it to
// both sound lists.
function addCustomSound() {
    let input = document.getElementById("soundFileInput");
    let file = input.files[0];
    if (!file) {
        return;
    }

    // Make a temporary link to the file so the browser can play it.
    let url = URL.createObjectURL(file);
    let name = file.name.replace(/\.[^.]+$/, ""); // drop the file extension

    customSounds.push({ name: name, url: url });
    fillSoundLists();
    setStatus("soundStatus", "Added \"" + name + "\". Choose it from either sound list.");
    input.value = ""; // clear the picker so another file can be added
}

//------------------------------------------------------------------------------
// Stopwatch
//------------------------------------------------------------------------------

// formatStopwatch(ms): turns milliseconds into "HH:MM:SS.hh".
function formatStopwatch(ms) {
    let hundredths = Math.floor(ms / 10) % 100;
    let seconds = Math.floor(ms / 1000) % 60;
    let minutes = Math.floor(ms / 60000) % 60;
    let hours = Math.floor(ms / 3600000);
    return pad(hours) + ":" + pad(minutes) + ":" + pad(seconds) + "." + pad(hundredths);
}

// updateStopwatch(): refreshes the stopwatch display while it is running.
function updateStopwatch() {
    stopwatchElapsed = Date.now() - stopwatchStart;
    document.getElementById("stopwatchDisplay").textContent = formatStopwatch(stopwatchElapsed);
}

// startStopwatch(): starts the stopwatch, or picks up where it left off.
function startStopwatch() {
    if (stopwatchTimer !== null) {
        return; // already running
    }
    stopwatchStart = Date.now() - stopwatchElapsed;
    stopwatchTimer = setInterval(updateStopwatch, STOPWATCH_UPDATE_MS);
}

// stopStopwatch(): pauses the stopwatch.
function stopStopwatch() {
    clearInterval(stopwatchTimer);
    stopwatchTimer = null;
}

// resetStopwatch(): stops the stopwatch and sets it back to zero.
function resetStopwatch() {
    stopStopwatch();
    stopwatchElapsed = 0;
    document.getElementById("stopwatchDisplay").textContent = formatStopwatch(0);
}

//------------------------------------------------------------------------------
// Program start: connect the buttons and start the clock
//------------------------------------------------------------------------------

// Alarm buttons
document.getElementById("wakeSetButton").addEventListener("click", function () { setAlarm("wake"); });
document.getElementById("wakeClearButton").addEventListener("click", function () { clearAlarm("wake"); });
document.getElementById("wakeTestButton").addEventListener("click", function () { testSound("wake"); });
document.getElementById("napSetButton").addEventListener("click", function () { setAlarm("nap"); });
document.getElementById("napClearButton").addEventListener("click", function () { clearAlarm("nap"); });
document.getElementById("napTestButton").addEventListener("click", function () { testSound("nap"); });
document.getElementById("stopAlarmButton").addEventListener("click", stopRinging);

// Custom sound picker
document.getElementById("soundFileInput").addEventListener("change", addCustomSound);

// Stopwatch buttons
document.getElementById("swStartButton").addEventListener("click", startStopwatch);
document.getElementById("swStopButton").addEventListener("click", stopStopwatch);
document.getElementById("swResetButton").addEventListener("click", resetStopwatch);

// Turn on audio the first time the user clicks anywhere on the page.
document.addEventListener("click", startAudio);

// Changing a time zone updates its clock right away.
document.getElementById("zone1Select").addEventListener("change", updateClocks);
document.getElementById("zone2Select").addEventListener("change", updateClocks);

fillSoundLists();
document.getElementById("napSound").value = "chime"; // give nap a different default sound
updateClocks();
setInterval(updateClocks, 1000);
