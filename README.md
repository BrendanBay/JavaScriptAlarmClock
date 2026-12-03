# JavaScript Alarm Clock — User Manual

**Author:** Brendan Bay

The alarm clock runs in your web browser. It shows your current time and the time in two other places. It has a **wake-up alarm** and a **nap alarm**, each with its own sound, and you can add your own sound file. It also has a **stopwatch**.

---

## 1. Requirements

- Any modern web browser, such as Chrome, Edge, Firefox, or Safari.
- No internet connection or installation is needed.

## 2. Starting the app

1. Keep `index.html` and `alarm.js` together in the same folder.
2. Double-click `index.html`. It opens in your browser.

> **Important:** keep the browser tab open. If you close the tab or the browser, the alarms won't go off. Make sure your computer's volume is turned up.

---

## 3. Clocks

- **Your time** at the top is your computer's local time. It updates every second.
- The **two boxes below it** show other time zones. They start on New York and London. To change one, pick a different city from its drop-down list, and the clock updates right away.

Available cities: New York, Los Angeles, London, Paris, Tokyo, India, Sydney, and UTC.

---

## 4. Alarms

The wake-up alarm and the nap alarm work the same way, and both can be set at the same time.

### Setting an alarm
1. Click the **Time** box and enter the time you want, such as 7:00 AM.
2. Choose a **Sound** from the list.
3. Click **Set Alarm**. The message under the buttons changes to something like *"Alarm set for 7:00 AM."*

### When the alarm goes off
A red banner appears at the top of the page and the sound repeats. To stop it, click **Stop Alarm**.

The alarm stays set, so it rings again at the same time the next day as long as the page stays open.

### Other buttons
| Button | What it does |
|---|---|
| **Turn Off** | Cancels the alarm. |
| **Test Sound** | Plays the selected sound once so you can hear it. |

To **change** an alarm, enter a new time or pick a new sound, then click **Set Alarm** again.

---

## 5. Sounds

### Built-in sounds
| Sound | Description |
|---|---|
| **Beep** | Two short, high beeps |
| **Chime** | Three gentle rising notes |
| **Buzzer** | One low, harsh buzz |

The wake-up alarm uses **Beep** by default and the nap alarm uses **Chime**.

### Adding your own sound
1. In the **Add Your Own Sound** box, click **Choose File**.
2. Pick an audio file from your computer, such as an MP3 or WAV.
3. The sound appears in **both** sound lists with "(custom)" after its name. Select it like any other sound.

A custom sound repeats until you click **Stop Alarm**.

> Custom sounds are only kept while the page is open. If you reload or close the page, you have to add them again.

---

## 6. Stopwatch

| Button | What it does |
|---|---|
| **Start** | Starts timing. If the stopwatch is paused, it continues from where it stopped. |
| **Stop** | Pauses the stopwatch. |
| **Reset** | Stops the stopwatch and sets it back to `00:00:00.00`. |

The display shows **hours:minutes:seconds.hundredths**.

---

## 7. Troubleshooting

| Problem | Fix |
|---|---|
| No sound plays | Click anywhere on the page once. Browsers block sound until you interact with the page. Also check that your volume is up and the tab isn't muted. |
| The alarm didn't go off | Make sure you clicked **Set Alarm**, the status says "Alarm set for…", and the tab was still open. |
| "Please pick a time first." | Enter a time in the Time box before clicking Set Alarm. |
| My custom sound is gone | Custom sounds disappear when the page reloads. Add the file again. |
| The clocks show `--:--:--` | Make sure `alarm.js` is in the same folder as `index.html`. |

## 8. Files

```
js-alarm-clock/
├── index.html         # the page (open this)
├── alarm.js           # the program code
├── README.md          # this user manual
└── DOCUMENTATION.md   # code documentation
```
