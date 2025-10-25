import React, { useState, useEffect } from "react";

function App() {
  const [habit, setHabit] = useState("");
  const [habits, setHabits] = useState([]);

  // Load from localStorage on first render
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("habits"));
      if (Array.isArray(saved)) setHabits(saved);
    } catch (e) {
      console.error("Failed to load habits", e);
    }
  }, []);

  // Save to localStorage whenever habits change
  useEffect(() => {
    localStorage.setItem("habits", JSON.stringify(habits));
  }, [habits]);

  // Add a new habit
  const addHabit = () => {
    if (!habit.trim()) return;
    const newHabit = {
      id: Date.now(),
      name: habit.trim(),
      streak: 0,
      lastDoneDate: null,
    };
    setHabits([newHabit, ...habits]);
    setHabit("");
  };

  // Toggle completion for today
  const toggleComplete = (id) => {
    const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    const updated = habits.map((h) => {
      if (h.id !== id) return h;
      // if lastDoneDate is already today -> unmark
      if (h.lastDoneDate === today) {
        return { ...h, lastDoneDate: null, streak: Math.max(0, h.streak - 1) };
      }
      // If last done was yesterday -> increase streak, else reset to 1
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      let newStreak = 1;
      if (h.lastDoneDate === yesterday) {
        newStreak = h.streak + 1;
      }
      return { ...h, lastDoneDate: today, streak: newStreak };
    });
    setHabits(updated);
  };

  const deleteHabit = (id) => {
    setHabits(habits.filter((h) => h.id !== id));
  };

  const resetStreak = (id) => {
    setHabits(habits.map(h => h.id === id ? {...h, streak:0, lastDoneDate:null} : h));
  };

  return (
    <div className="min-h-screen flex flex-col items-center py-8 px-4">
      <h1 className="text-3xl font-bold mb-6">🌿 Habit Tracker</h1>

      <div className="w-full max-w-lg bg-white p-4 rounded-xl shadow">
        <div className="flex gap-2 mb-4">
          <input
            className="flex-1 p-2 rounded border"
            value={habit}
            onChange={(e) => setHabit(e.target.value)}
            placeholder="Add a habit (e.g., Read 30 min)"
          />
          <button
            onClick={addHabit}
            className="px-4 py-2 bg-blue-600 text-white rounded"
          >
            Add
          </button>
        </div>

        {habits.length === 0 ? (
          <p className="text-gray-500">No habits yet — add one above!</p>
        ) : (
          <ul className="space-y-2">
            {habits.map((h) => {
              const doneToday = h.lastDoneDate === new Date().toISOString().slice(0,10);
              return (
                <li key={h.id} className="flex items-center justify-between border p-2 rounded">
                  <div>
                    <div className="font-medium">{h.name}</div>
                    <div className="text-sm text-gray-500">Streak: {h.streak}</div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => toggleComplete(h.id)}
                      className={`px-3 py-1 rounded ${doneToday ? "bg-green-500 text-white" : "bg-gray-200"}`}
                    >
                      {doneToday ? "Done ✓" : "Mark"}
                    </button>
                    <button
                      onClick={() => resetStreak(h.id)}
                      title="Reset streak"
                      className="px-2 py-1 bg-yellow-200 rounded"
                    >
                      ↺
                    </button>
                    <button
                      onClick={() => deleteHabit(h.id)}
                      className="px-2 py-1 bg-red-200 rounded"
                    >
                      ✖
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <p className="text-sm text-gray-500 mt-4">Works offline — data stored locally.</p>
    </div>
  );
}

export default App;