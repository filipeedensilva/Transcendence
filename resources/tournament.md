//
//
//


# 🏓 Tournament System Design

## 🎮 Tournament Type

**Round-Robin** — Everyone plays each other once
**Scoring:** 1 win = 2 points

---

## ⚙️ Create Tournament

- Admin creates tournament → status = `"open"`
- A **Tournament Page** is generated (unique URL or ID)
- Up to **10 players** can join (local or remote in future)
- Page displays a **live player list**

### 🧍 Player Join Section
- Input box to choose alias
- “Join” button → locks alias
- “Edit” button → unlocks alias for change

### 🧩 Admin Controls
- “Start Tournament” button → locks signups
- Button transforms into “Play Tournament” for confirmation

---

## ▶️ Start Tournament

- Admin clicks **“Play Tournament”**
- Backend sets `status = "in_progress"`
- Frontend transitions to **match control mode**

---

## 🎛 Match Control UI

- ⏱ **Countdown timer** (e.g., 5 seconds before next game)
- 📊 **League table** — displays player points
- ⚔️ **Next Match:** “Player A vs Player B”

---

## 🕹 Match Execution

1. Countdown runs
2. Pong game starts (local for now)
3. Game continues until one player wins (best-of-three)
4. When the game ends → backend records result

---

## 💬 Match UI

### During Match
- Pong game canvas
- Chat box
- Live standings (with tie-breaking info)

### Between Matches
- Chat box
- Current standings
- Completed match history

➡️ After all matches → declare tournament winner 🎉

---

## ⚖️ Tie-Break Rules

In case of equal points:

1. **Two-player tie:** Winner of their head-to-head match ranks higher.
2. **Three or more players tied:** Create mini-league among them (only their mutual matches count).
3. **If still tied:** Use **point differential** (points scored − conceded) among tied players.
4. **If still tied:** Compare **total points scored** among tied players.
5. **If still tied:** A **tiebreaker match** decides ranking.

👉 Always display **which rule determined the final winner.**

---

## 🏁 Tournament End

- Tournament status → `completed`
- All results saved
- Match history remains accessible

**Page becomes read-only showing:**
- Final standings
- Match list
- Tie-break reasoning for each rank

---

## 🧠 Example Display on Tournament Page

| Rank | Player | Points | Reason |
|------|---------|---------|---------|
| 🥇 1 | B | 8 | Won head-to-head vs C |
| 2 | C | 8 | Lost head-to-head vs B |
| 3 | D | 6 | Better point differential |
| 4 | A | 6 | Fewer points scored |
