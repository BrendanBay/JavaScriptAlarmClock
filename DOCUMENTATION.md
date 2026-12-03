# JavaScript Alarm Clock — Code Documentation

**Author:** Brendan Bay
**Languages:** HTML and JavaScript (no libraries, no frameworks)
**Files:** `index.html` (layout and styling), `alarm.js` (all of the logic)

This document explains how the code is organized and how it works. To learn how to use the app, see `README.md`.

---

## 1. Overview

`index.html` defines the page: the clocks, two alarm sections, a file picker for custom sounds, and the stopwatch. Everything in it has an `id` so the JavaScript can find it. At the bottom, the page loads `alarm.js`.

When `alarm.js` loads, it:
1. Connects every button to its function with `addEventListener`.
2. Fills the sound drop-down lists.
3. Starts a timer that calls `updateClocks()` **once per second**. This one timer keeps the clocks current and checks the alarms.

```
setInterval(updateClocks, 1000)
  └─ updateClocks()
       ├─ redraw local time and the two time-zone clocks
       ├─ checkAlarm("wake")  ─┐
       └─ checkAlarm("nap")   ─┴─ if the time matches → startRinging() → plays sound on repeat
                                                           Stop Alarm button → stopRinging()
```

## 2. Requirements covered by the assignment

| Requirement | How it is met |
|---|---|
| Show the current time | `updateClocks()` shows the local time with `formatTime(now)`. |
| Show two other time zones | Two drop-downs choose the zones. `formatTime(now, zone)` uses the `timeZone` option of `toLocaleTimeString`. |
| Wake-up and nap alarms | The `alarms` object holds one entry for `wake` and one for `nap`. Both use the same functions. |
| At least two selectable sounds | There are three built-in sounds: Beep, Chime, and Buzzer. |
| Input for adding sounds | A file input lets the user add their own audio file, which `addCustomSound()` puts in both lists. |
| Stopwatch | `startStopwatch`, `stopStopwatch`, `resetStopwatch`, and `updateStopwatch`. |
| Documentation | Comments throughout the code, this file, and the user manual in `README.md`. |

## 3. Global constants and variables

| Name | Purpose |
|---|---|
| `BUILT_IN_SOUNDS` | The list of built-in sounds: a `value` the code uses and a `name` shown to the user. |
| `REPEAT_SOUND_MS` | How often (in milliseconds) a built-in sound repeats while ringing. The default is 1500. |
| `STOPWATCH_UPDATE_MS` | How often the stopwatch display refreshes. The default is 10 ms. |
| `audioContext` | The Web Audio object that makes the built-in sounds. It's created on the first click. |
| `customSounds` | An array of `{ name, url }` objects for the sound files the user added. |
| `alarms` | One object per alarm: `{ label, time, on, lastRung }`. |
| `ringingRepeat` / `ringingAudio` | Keep track of the sound that is ringing so `stopRinging()` can stop it. |
| `stopwatchStart`, `stopwatchElapsed`, `stopwatchTimer` | The stopwatch's state. |

## 4. How the alarms work

- **Setting an alarm.** `setAlarm(name)` reads the time box and stores the value in `alarms[name].time`. The HTML time input always gives a 24-hour `"HH:MM"` string, such as `"07:00"`. It then sets `on = true`.
- **Checking an alarm.** Every second, `checkAlarm()` builds the current time in the same `"HH:MM"` format and compares it to the alarm's time.
- **Ringing only once.** The alarm matches for a full 60 seconds, so without a guard it would restart every second during that minute. To prevent that, the code saves a key made from the **date and the time**, such as `"Wed Dec 02 2026 07:00"`, in `lastRung`. The alarm only rings if that key is new. Because the date is part of the key, the alarm still rings again the next day.
- **One function for both alarms.** Element ids follow a pattern: `wakeTime` and `napTime`, `wakeSound` and `napSound`, and so on. That lets every alarm function take just a name (`"wake"` or `"nap"`) and build the ids it needs, such as `name + "Time"`.

## 5. How the sounds work

**Built-in sounds** are generated with the browser's **Web Audio API**, so the project doesn't need any audio files.
- `playTone(frequency, startDelay, duration, waveType)` plays one note. An *oscillator* produces the tone, and a *gain* node controls the volume. The volume fades out at the end of each note so it doesn't click.
- `playBuiltInSound(sound)` uses a `switch` to combine notes into each sound. For example, Chime is three rising notes: C (523 Hz), E (659 Hz), and G (784 Hz).
- While an alarm is ringing, `setInterval` replays the sound every `REPEAT_SOUND_MS`.

**Custom sounds.** `URL.createObjectURL(file)` gives the browser a temporary link to the chosen file, which an `Audio` object plays with `loop = true`. A custom sound's option value is `"custom-<index>"`, so the code can find it in the `customSounds` array.

**Browser autoplay rule.** Browsers block sound until the user interacts with the page. `startAudio()` is attached to every click on the page, and it creates or resumes the audio context. Setting an alarm requires a click, so audio is already unlocked by the time any alarm rings.

## 6. How the stopwatch works

The stopwatch doesn't count timer ticks, because `setInterval` can drift. Instead, it saves the start time with `Date.now()` and calculates `elapsed = Date.now() - start` each time it updates.
- **Start:** `stopwatchStart = Date.now() - stopwatchElapsed`. Subtracting the time already counted lets the stopwatch continue after a pause.
- **Stop:** clears the interval but keeps `stopwatchElapsed`.
- **Reset:** stops the stopwatch and sets the elapsed time back to 0.
- `formatStopwatch(ms)` uses division and `%` to split the milliseconds into hours, minutes, seconds, and hundredths.

## 7. Function reference

### Utilities
| Function | Description |
|---|---|
| `pad(number)` | Adds a leading zero: `7` → `"07"`. |
| `formatTime(date, timeZone)` | Returns a 12-hour time string. If `timeZone` is left out, it uses local time. |
| `to12Hour(time)` | Converts `"19:30"` to `"7:30 PM"` for messages. |
| `setStatus(id, message)` | Writes text into a status line on the page. |

### Clocks and alarms
| Function | Description |
|---|---|
| `updateClocks()` | Runs every second. Redraws the three clocks and checks both alarms. |
| `setAlarm(name)` | Checks that a time was entered, then turns the alarm on and updates its status line. |
| `clearAlarm(name)` | Turns the alarm off. |
| `checkAlarm(name, now)` | Starts ringing when the time matches, at most once per day. |
| `startRinging(name)` | Shows the banner and plays the selected sound on repeat. |
| `stopRinging()` | Stops all sound and hides the banner. |
| `testSound(name)` | Plays the selected sound once. |

### Sounds
| Function | Description |
|---|---|
| `startAudio()` | Creates or resumes the audio context after a user click. |
| `playTone(freq, delay, duration, wave)` | Plays one note. |
| `playBuiltInSound(sound)` | Plays Beep, Chime, or Buzzer. |
| `fillSoundLists()` | Rebuilds both sound drop-downs and keeps each one's current selection. |
| `addCustomSound()` | Adds a file the user picked to both sound lists. |

### Stopwatch
| Function | Description |
|---|---|
| `formatStopwatch(ms)` | Converts milliseconds to `HH:MM:SS.hh`. |
| `updateStopwatch()` | Recalculates the elapsed time and redraws the display. |
| `startStopwatch()` | Starts the stopwatch or resumes it. If it's already running, the click is ignored. |
| `stopStopwatch()` | Pauses the stopwatch. |
| `resetStopwatch()` | Stops the stopwatch and sets it to zero. |

## 8. Testing performed

The app was tested in a headless Chrome browser with a simulated clock:
- The local time and both time zones displayed correctly, and changing a time zone (for example, to Tokyo) updated that clock right away.
- Clicking **Set Alarm** with no time entered showed "Please pick a time first."
- A wake-up alarm set for 7:00 AM did **not** ring at 6:59:59 and **did** ring at 7:00. After **Stop Alarm**, it didn't ring again during the same minute.
- Adding a custom sound file added it to both lists without changing the other list's selection.
- The stopwatch counted 1:05.47, stayed the same while stopped, resumed correctly, and reset to zero.
- No JavaScript errors appeared in the console.

## 9. Possible future improvements
- A snooze button.
- Saving alarms with `localStorage` so they survive a page reload.
- Lap times for the stopwatch.
