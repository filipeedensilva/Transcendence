
---

## 🔹 Round-Robin Matchmaking Logic

### 1️⃣ Number of players

* `players = [P1, P2, …, Pn]`
* `n = number of players`
* If `n` is odd → add a **dummy BYE player**

### 2️⃣ Determine Rounds

* **Even number of players** → `rounds = n - 1`
* **Odd number of players** → `rounds = n`

### 3️⃣ Matches Per Round

* **Even number of players** → `matches = n / 2`
* **Odd number of players** → `rounds = (n + 1) / 2 - with one match being a player resting`

---

### 4️⃣ Matchmaking

Example for 7 players with one player resting per round. If even replace bye with player.

---

## 🔹 Players

```
1, 2, 3, 4, 5, 6, 7
BYE → represents resting
```

---

## 🔹 Round-Robin Schedule

| Round | Match 1  | Match 2  | Match 3  | Match 4  | Rest |
| ----- | -------- | -------- | -------- | -------- | ---- |
| 1     | 1 vs BYE | 2 vs 7   | 3 vs 6   | 4 vs 5   | 1    |
| 2     | 1 vs 7   | BYE vs 6 | 2 vs 5   | 3 vs 4   | 6    |
| 3     | 1 vs 6   | 7 vs 5   | BYE vs 4 | 2 vs 3   | 4    |
| 4     | 1 vs 5   | 6 vs 4   | 7 vs 3   | BYE vs 2 | 2    |
| 5     | 1 vs 4   | 5 vs 3   | 6 vs 2   | 7 vs BYE | 7    |
| 6     | 1 vs 3   | 4 vs 2   | 5 vs BYE | 6 vs 7   | 5    |
| 7     | 1 vs 2   | 3 vs BYE | 4 vs 7   | 5 vs 6   | 3    |

---

## 🔹 How It Works (Clockwise Rotation)

1. **Anchor:** Player `1` is fixed in the first position.
2. **Symmetric pairing:** In each round, the **first player plays the last**, the **second plays the second-to-last**, and so on. This ensures all players get a unique matchup each round.
3. **Clockwise rotation:** All other players (except the anchor) are rotated **one position clockwise** after each round. This moves everyone to a new matchup while keeping the anchor fixed.
4. **BYE handling:**

   * If a player is paired with BYE → they **sit out** that round.
   * BYE rotates like a normal player, so each real player rests **exactly once**.
5. **Result after all rounds:**

   * Every player has played **exactly once per round**.
   * Every player has played **every other player exactly once**.
   * Each player has **one rest round** (if there’s a BYE).

---
