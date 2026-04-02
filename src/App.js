import { useState, useEffect } from "react";
import { db, auth } from "./firebase";

import {
  collection,
  addDoc,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function App() {
  const [entries, setEntries] = useState([]);
  const [user, setUser] = useState(null);

  const [form, setForm] = useState({
    name: "",
    training: false,
    meal: 0,
    protein: false,
    sleep: 0,
    weight: "",
  });

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // 🔐 AUTH
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsub();
  }, []);

  // 📊 FETCH DATA PER USER
  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "entries"),
      where("userId", "==", user.uid)
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => doc.data());
      setEntries(data.reverse());
    });

    return () => unsub();
  }, [user]);

  // 🔥 SCORE
  const calculateScore = () => {
    let score = 0;
    if (form.training) score += 20;
    if (form.meal >= 80) score += 30;
    if (form.protein) score += 20;
    if (form.sleep >= 7) score += 10;
    if (form.meal >= 80) score += 20;
    return score;
  };

  // 📥 SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();

    await addDoc(collection(db, "entries"), {
      ...form,
      weight: Number(form.weight),
      userId: user.uid,
      score: calculateScore(),
      date: new Date().toLocaleDateString(),
    });

    setForm({
      name: "",
      training: false,
      meal: 0,
      protein: false,
      sleep: 0,
      weight: "",
    });
  };

  // 🔐 AUTH ACTIONS
  const handleRegister = async () => {
    try {
      await createUserWithEmailAndPassword(auth, email, password);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleLogin = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  // 🔒 LOGIN SCREEN
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-purple-900 to-black text-white">
        <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl border border-white/10 space-y-4 w-80">
          <h1 className="text-xl font-bold text-center">
            🔥 Coaching Tracker
          </h1>

          <input
            placeholder="Email"
            className="w-full p-2 rounded text-black"
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full p-2 rounded text-black"
            onChange={(e) => setPassword(e.target.value)}
          />

          <div className="flex gap-2">
            <button
              onClick={handleRegister}
              className="bg-green-500 w-full py-2 rounded-xl"
            >
              Register
            </button>

            <button
              onClick={handleLogin}
              className="bg-blue-500 w-full py-2 rounded-xl"
            >
              Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 🔥 MAIN APP
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white p-6 relative">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-cyan-400">
            Coaching Tracker
          </h1>
          <p className="text-gray-400 text-sm">
            {user.email}
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="bg-red-500 px-4 py-2 rounded-xl"
        >
          Logout
        </button>
      </div>

      {/* CHART */}
      <div className="bg-white/5 backdrop-blur-xl p-6 rounded-2xl mb-8 border border-white/10">
        <h2 className="mb-4 text-cyan-400">📈 Progress</h2>

        {entries.length > 0 && (
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={entries}>
              <XAxis dataKey="date" stroke="#aaa" />
              <YAxis stroke="#aaa" />
              <Tooltip />

              <Line
                type="monotone"
                dataKey="weight"
                stroke="#22c55e"
                strokeWidth={3}
                dot={{ r: 4 }}
              />

              <Line
                type="monotone"
                dataKey="score"
                stroke="#06b6d4"
                strokeWidth={3}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* FORM */}
      <form
        onSubmit={handleSubmit}
        className="max-w-xl mx-auto bg-white/5 backdrop-blur-xl p-6 rounded-2xl border border-white/10 space-y-4 mb-8"
      >
        <input
          placeholder="Client Name"
          className="w-full p-3 rounded-xl bg-black/50 border border-white/10"
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
        />

        <div className="grid grid-cols-2 gap-3">
          <input
            type="number"
            placeholder="Meal %"
            className="p-3 rounded-xl bg-black/50 border border-white/10"
            value={form.meal}
            onChange={(e) =>
              setForm({ ...form, meal: Number(e.target.value) })
            }
          />

          <input
            type="number"
            placeholder="Sleep"
            className="p-3 rounded-xl bg-black/50 border border-white/10"
            value={form.sleep}
            onChange={(e) =>
              setForm({ ...form, sleep: Number(e.target.value) })
            }
          />
        </div>

        <input
          type="number"
          placeholder="Weight"
          className="w-full p-3 rounded-xl bg-black/50 border border-white/10"
          value={form.weight}
          onChange={(e) =>
            setForm({ ...form, weight: e.target.value })
          }
        />

        <div className="flex justify-between">
          <label className="flex gap-2">
            <input
              type="checkbox"
              checked={form.training}
              onChange={(e) =>
                setForm({ ...form, training: e.target.checked })
              }
            />
            Training
          </label>

          <label className="flex gap-2">
            <input
              type="checkbox"
              checked={form.protein}
              onChange={(e) =>
                setForm({ ...form, protein: e.target.checked })
              }
            />
            Protein
          </label>
        </div>

        <button className="bg-gradient-to-r from-green-400 to-cyan-500 w-full py-3 rounded-xl font-bold">
          Submit
        </button>
      </form>

      {/* ENTRIES */}
      <div className="grid gap-4">
        {entries.length === 0 && (
          <p className="text-gray-400">Belum ada data 👊</p>
        )}

        {entries.map((e, i) => (
          <div
            key={i}
            className="bg-gray-900 p-4 rounded-xl border border-white/10"
          >
            <div className="flex justify-between">
              <p className="font-bold">{e.name}</p>
              <p className="text-cyan-400">🔥 {e.score}</p>
            </div>

            <p className="text-gray-400 text-sm">📅 {e.date}</p>
            <p>⚖️ {e.weight} kg</p>
          </div>
        ))}
      </div>
    </div>
  );
}