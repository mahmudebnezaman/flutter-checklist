import { useState, useEffect, useCallback, useRef } from "react";

// ─── DATA ────────────────────────────────────────────────────────────────────

const categories = [
  {
    id: "dart", label: "Dart Language Mastery", color: "#00D4FF", icon: "◈", weight: "Core",
    topics: [
      { id: "d1", text: "Null safety — nullable types, late, required, !", level: "Must" },
      { id: "d2", text: "async/await, Future, Stream, StreamController", level: "Must" },
      { id: "d3", text: "Isolates — what they are, when to use, compute()", level: "Must" },
      { id: "d4", text: "OOP principles — encapsulation, inheritance, polymorphism, abstraction in Dart", level: "Must" },
      { id: "d5", text: "Mixins, extension methods, sealed classes (Dart 3)", level: "Must" },
      { id: "d6", text: "Generics, typedefs, higher-order functions", level: "Mid" },
      { id: "d7", text: "Records and Pattern Matching (Dart 3+)", level: "Mid" },
      { id: "d8", text: "Dart compilation modes — JIT vs AOT", level: "Must" },
    ],
  },
  {
    id: "flutter_core", label: "Flutter Core Concepts", color: "#A78BFA", icon: "⬡", weight: "Core",
    topics: [
      { id: "fc1", text: "Widget tree, Element tree, RenderObject tree — how they differ", level: "Must" },
      { id: "fc2", text: "StatelessWidget vs StatefulWidget vs InheritedWidget", level: "Must" },
      { id: "fc3", text: "BuildContext — what it is, why it matters, pitfalls", level: "Must" },
      { id: "fc4", text: "Widget lifecycle — initState, didChangeDependencies, dispose", level: "Must" },
      { id: "fc5", text: "Keys — LocalKey, GlobalKey, UniqueKey — when and why", level: "Must" },
      { id: "fc6", text: "Flutter rendering pipeline — build → layout → paint → composite", level: "Must" },
      { id: "fc7", text: "Hot Reload vs Hot Restart — internals", level: "Mid" },
      { id: "fc8", text: "Sliver widgets and CustomScrollView", level: "Mid" },
      { id: "fc9", text: "CustomPainter and Canvas API", level: "Bonus" },
    ],
  },
  {
    id: "state", label: "State Management", color: "#34D399", icon: "⬟", weight: "High Priority",
    topics: [
      { id: "s1", text: "setState — limitations and when NOT to use it", level: "Must" },
      { id: "s2", text: "Provider — ChangeNotifier, Consumer, Selector", level: "Must" },
      { id: "s3", text: "Riverpod — Providers, StateNotifier, AsyncNotifier, ref.watch vs ref.read", level: "Must" },
      { id: "s4", text: "BLoC / Cubit — events, states, bloc_test", level: "Must" },
      { id: "s5", text: "When to choose which: Provider vs Riverpod vs BLoC trade-offs", level: "Must" },
      { id: "s6", text: "GetX — reactive state, dependency injection, routing", level: "Mid" },
      { id: "s7", text: "Lifting state up, prop drilling problem", level: "Must" },
    ],
  },
  {
    id: "architecture", label: "App Architecture & Design Patterns", color: "#F59E0B", icon: "◇", weight: "High Priority",
    topics: [
      { id: "a1", text: "Clean Architecture — Domain / Data / Presentation layers", level: "Must" },
      { id: "a2", text: "MVVM pattern in Flutter context", level: "Must" },
      { id: "a3", text: "Repository pattern — why abstract data sources", level: "Must" },
      { id: "a4", text: "Dependency Injection — get_it, injectable, Riverpod DI", level: "Must" },
      { id: "a5", text: "Feature-first vs layer-first folder structure", level: "Must" },
      { id: "a6", text: "SOLID principles applied in Flutter", level: "Must" },
      { id: "a7", text: "Service Locator pattern", level: "Mid" },
      { id: "a8", text: "Modularization — separate packages per feature", level: "Bonus" },
    ],
  },
  {
    id: "navigation", label: "Navigation & Routing", color: "#F87171", icon: "△", weight: "Core",
    topics: [
      { id: "n1", text: "Navigator 1.0 — push, pop, named routes", level: "Must" },
      { id: "n2", text: "Navigator 2.0 — Router, RouteInformationParser, RouterDelegate", level: "Mid" },
      { id: "n3", text: "GoRouter — routes, guards, redirect, nested navigation", level: "Must" },
      { id: "n4", text: "Deep linking — handling on Android/iOS, app links vs universal links", level: "Mid" },
      { id: "n5", text: "Passing data between routes safely", level: "Must" },
    ],
  },
  {
    id: "async", label: "Networking & Async Data", color: "#60A5FA", icon: "⬡", weight: "Core",
    topics: [
      { id: "as1", text: "Dio — interceptors, retry, error handling, cancellation", level: "Must" },
      { id: "as2", text: "REST API integration — JSON serialization (json_serializable, freezed)", level: "Must" },
      { id: "as3", text: "GraphQL basics with Flutter", level: "Bonus" },
      { id: "as4", text: "WebSockets and real-time data (web_socket_channel)", level: "Mid" },
      { id: "as5", text: "FutureBuilder and StreamBuilder — pitfalls and alternatives", level: "Must" },
      { id: "as6", text: "Offline-first strategy — caching, stale-while-revalidate", level: "Mid" },
      { id: "as7", text: "Certificate pinning, HTTPS, secure storage", level: "Mid" },
    ],
  },
  {
    id: "local", label: "Local Storage & Persistence", color: "#FB923C", icon: "▣", weight: "Core",
    topics: [
      { id: "l1", text: "SharedPreferences / flutter_secure_storage", level: "Must" },
      { id: "l2", text: "SQLite with sqflite or drift (formerly Moor)", level: "Must" },
      { id: "l3", text: "Hive / Isar — NoSQL local DB", level: "Mid" },
      { id: "l4", text: "File I/O — path_provider, dart:io", level: "Must" },
      { id: "l5", text: "Caching strategies — LRU, TTL, cache invalidation", level: "Mid" },
    ],
  },
  {
    id: "perf", label: "Performance Optimization", color: "#E879F9", icon: "◈", weight: "High Priority",
    topics: [
      { id: "p1", text: "Identifying jank — Flutter DevTools, Performance overlay", level: "Must" },
      { id: "p2", text: "const constructors — when and impact", level: "Must" },
      { id: "p3", text: "RepaintBoundary — isolating expensive subtrees", level: "Must" },
      { id: "p4", text: "ListView.builder vs ListView — memory implications", level: "Must" },
      { id: "p5", text: "Image optimization — caching, resizing, WebP", level: "Mid" },
      { id: "p6", text: "Tree shaking, deferred imports, app size reduction", level: "Mid" },
      { id: "p7", text: "Reducing unnecessary rebuilds — Selector, Consumer, etc.", level: "Must" },
      { id: "p8", text: "Memory leaks — dispose patterns, StreamSubscription cleanup", level: "Must" },
    ],
  },
  {
    id: "animation", label: "Animations", color: "#2DD4BF", icon: "◯", weight: "Mid Priority",
    topics: [
      { id: "an1", text: "AnimationController, Tween, CurvedAnimation", level: "Must" },
      { id: "an2", text: "Implicit animations — AnimatedContainer, AnimatedOpacity, etc.", level: "Must" },
      { id: "an3", text: "Hero animations — shared element transitions", level: "Must" },
      { id: "an4", text: "Ticker, TickerProvider, vsync", level: "Mid" },
      { id: "an5", text: "Rive / Lottie animations integration", level: "Bonus" },
    ],
  },
  {
    id: "platform", label: "Platform Integration", color: "#F472B6", icon: "⬟", weight: "High Priority",
    topics: [
      { id: "pl1", text: "Platform Channels — MethodChannel, EventChannel, BasicMessageChannel", level: "Must" },
      { id: "pl2", text: "Writing a native Android plugin (Kotlin)", level: "Mid" },
      { id: "pl3", text: "Push notifications — FCM, local notifications", level: "Must" },
      { id: "pl4", text: "Background tasks — WorkManager, background_fetch", level: "Mid" },
      { id: "pl5", text: "Permissions — permission_handler, when to request", level: "Must" },
      { id: "pl6", text: "App lifecycle events — AppLifecycleState", level: "Must" },
      { id: "pl7", text: "Flavors / build variants — dev, staging, prod", level: "Mid" },
    ],
  },
  {
    id: "testing", label: "Testing", color: "#86EFAC", icon: "✓", weight: "High Priority",
    topics: [
      { id: "t1", text: "Unit tests — testing business logic, mocking with mocktail/mockito", level: "Must" },
      { id: "t2", text: "Widget tests — pumpWidget, finder, interaction simulation", level: "Must" },
      { id: "t3", text: "Integration tests — flutter_test, real device tests", level: "Mid" },
      { id: "t4", text: "BLoC testing — bloc_test library", level: "Must" },
      { id: "t5", text: "Test coverage — when good enough is enough", level: "Mid" },
      { id: "t6", text: "Golden tests — screenshot regression testing", level: "Bonus" },
    ],
  },
  {
    id: "cicd", label: "CI/CD & DevOps", color: "#FCA5A5", icon: "⬡", weight: "Mid Priority",
    topics: [
      { id: "ci1", text: "GitHub Actions / Bitrise / Codemagic for Flutter", level: "Must" },
      { id: "ci2", text: "Fastlane — automated signing and deployment", level: "Mid" },
      { id: "ci3", text: "App store deployment — Play Store tracks, TestFlight", level: "Must" },
      { id: "ci4", text: "Crash reporting — Firebase Crashlytics integration", level: "Must" },
      { id: "ci5", text: "Analytics — Firebase Analytics, custom events", level: "Mid" },
    ],
  },
  {
    id: "dsa", label: "Data Structures & Algorithms (DSA)", color: "#FDE68A", icon: "⟨⟩", weight: "Critical for FAANG",
    topics: [
      { id: "dsa1", text: "Arrays, Strings — two pointers, sliding window", level: "Must" },
      { id: "dsa2", text: "LinkedList, Stack, Queue operations", level: "Must" },
      { id: "dsa3", text: "HashMap/HashSet — frequency maps, lookup tricks", level: "Must" },
      { id: "dsa4", text: "Binary Search — on sorted array and answer space", level: "Must" },
      { id: "dsa5", text: "Trees — BFS, DFS, level order traversal, BST", level: "Must" },
      { id: "dsa6", text: "Graphs — BFS, DFS, topological sort", level: "Must" },
      { id: "dsa7", text: "Dynamic Programming — memoization, tabulation, common patterns", level: "Must" },
      { id: "dsa8", text: "Recursion and backtracking", level: "Must" },
      { id: "dsa9", text: "Sorting algorithms — merge sort, quick sort, time complexity", level: "Must" },
      { id: "dsa10", text: "Big O notation — time and space complexity analysis", level: "Must" },
    ],
  },
  {
    id: "system", label: "System Design (Mobile Focus)", color: "#C4B5FD", icon: "◫", weight: "Critical for FAANG",
    topics: [
      { id: "sy1", text: "Designing a scalable mobile app architecture from scratch", level: "Must" },
      { id: "sy2", text: "Offline-first app design — sync strategies, conflict resolution", level: "Must" },
      { id: "sy3", text: "Push notification system design at scale", level: "Mid" },
      { id: "sy4", text: "Pagination strategies — cursor vs offset, infinite scroll", level: "Must" },
      { id: "sy5", text: "Image CDN and media loading pipeline", level: "Mid" },
      { id: "sy6", text: "Authentication flows — JWT, OAuth2, token refresh", level: "Must" },
      { id: "sy7", text: "WebSocket vs polling vs SSE — trade-offs", level: "Mid" },
      { id: "sy8", text: "High-level system design basics — load balancer, cache, DB (for context)", level: "Mid" },
    ],
  },
  {
    id: "cs", label: "Computer Science Fundamentals", color: "#93C5FD", icon: "△", weight: "FAANG Baseline",
    topics: [
      { id: "cs1", text: "OOP vs functional programming trade-offs", level: "Must" },
      { id: "cs2", text: "Memory management — stack vs heap, garbage collection", level: "Must" },
      { id: "cs3", text: "Concurrency vs parallelism — how Dart event loop works", level: "Must" },
      { id: "cs4", text: "HTTP/HTTPS — request lifecycle, status codes, REST principles", level: "Must" },
      { id: "cs5", text: "Databases basics — SQL joins, indexing, ACID", level: "Mid" },
      { id: "cs6", text: "Design patterns — Factory, Singleton, Observer, Strategy", level: "Must" },
    ],
  },
];

const levelColors = {
  Must:  { bg: "#1a2e1a", text: "#4ade80", border: "#166534" },
  Mid:   { bg: "#1e2a3a", text: "#60a5fa", border: "#1e40af" },
  Bonus: { bg: "#2a1f3a", text: "#c084fc", border: "#6b21a8" },
};

const weightColors = {
  "Core": "#00D4FF",
  "High Priority": "#A78BFA",
  "Mid Priority": "#F59E0B",
  "Critical for FAANG": "#F87171",
  "FAANG Baseline": "#93C5FD",
};

// ─── GIST HELPERS ─────────────────────────────────────────────────────────────

const GIST_FILE = "flutter-checklist-progress.json";

async function loadFromGist(gistId, token) {
  const res = await fetch(`https://api.github.com/gists/${gistId}`, {
    headers: { Authorization: `token ${token}`, Accept: "application/vnd.github+json" },
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  const data = await res.json();
  const file = data.files?.[GIST_FILE];
  if (!file) return {};
  return JSON.parse(file.content || "{}");
}

async function saveToGist(gistId, token, checked) {
  const res = await fetch(`https://api.github.com/gists/${gistId}`, {
    method: "PATCH",
    headers: {
      Authorization: `token ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      files: { [GIST_FILE]: { content: JSON.stringify(checked, null, 2) } },
    }),
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
}

// ─── SETUP MODAL ─────────────────────────────────────────────────────────────

function SetupModal({ onSave }) {
  const [gistId, setGistId] = useState("");
  const [token, setToken] = useState("");
  const [testing, setTesting] = useState(false);
  const [err, setErr] = useState("");

  const handleSave = async () => {
    if (!gistId.trim() || !token.trim()) { setErr("Both fields required."); return; }
    setTesting(true); setErr("");
    try {
      await loadFromGist(gistId.trim(), token.trim());
      onSave(gistId.trim(), token.trim());
    } catch (e) {
      setErr("Could not connect. Check your Gist ID and token scope (needs gist permission).");
    } finally { setTesting(false); }
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "#000000cc",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 999, padding: 20,
    }}>
      <div style={{
        background: "#0d1520", border: "1px solid #1e3a5f", borderRadius: 16,
        padding: 32, maxWidth: 480, width: "100%",
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      }}>
        <div style={{ fontSize: 10, color: "#00D4FF", letterSpacing: 4, marginBottom: 8 }}>◈ FIRST-TIME SETUP</div>
        <h2 style={{ margin: "0 0 8px", color: "#fff", fontSize: 18 }}>Connect GitHub Gist</h2>
        <p style={{ color: "#64748b", fontSize: 12, margin: "0 0 24px", lineHeight: 1.7 }}>
          Your progress will sync across all devices via a private GitHub Gist.
          Takes 2 minutes to set up.
        </p>

        {/* Step 1 */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 10, color: "#475569", marginBottom: 8, letterSpacing: 2 }}>
            STEP 1 — CREATE A SECRET GIST
          </div>
          <a
            href="https://gist.github.com/new"
            target="_blank"
            rel="noreferrer"
            style={{
              display: "inline-block", padding: "8px 16px",
              background: "#0d2137", border: "1px solid #1e3a5f",
              color: "#60a5fa", borderRadius: 8, fontSize: 11,
              textDecoration: "none", letterSpacing: 1,
            }}
          >
            ↗ Open gist.github.com/new
          </a>
          <p style={{ color: "#475569", fontSize: 11, margin: "8px 0 0", lineHeight: 1.6 }}>
            Filename: <code style={{ color: "#fbbf24" }}>{GIST_FILE}</code><br />
            Content: <code style={{ color: "#fbbf24" }}>{"{}"}</code><br />
            Select <strong style={{ color: "#e2e8f0" }}>Secret</strong> → click <strong style={{ color: "#e2e8f0" }}>Create secret gist</strong>
          </p>
          <p style={{ color: "#475569", fontSize: 11, margin: "8px 0 0" }}>
            Copy the Gist ID from the URL:<br />
            <code style={{ color: "#a78bfa" }}>gist.github.com/USERNAME/<strong>THIS_PART</strong></code>
          </p>
        </div>

        {/* Step 2 */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 10, color: "#475569", marginBottom: 8, letterSpacing: 2 }}>
            STEP 2 — CREATE A PERSONAL ACCESS TOKEN
          </div>
          <a
            href="https://github.com/settings/tokens/new?scopes=gist&description=flutter-checklist"
            target="_blank"
            rel="noreferrer"
            style={{
              display: "inline-block", padding: "8px 16px",
              background: "#0d2137", border: "1px solid #1e3a5f",
              color: "#60a5fa", borderRadius: 8, fontSize: 11,
              textDecoration: "none", letterSpacing: 1,
            }}
          >
            ↗ Generate token (gist scope pre-selected)
          </a>
          <p style={{ color: "#475569", fontSize: 11, margin: "8px 0 0" }}>
            Copy the generated token — you only see it once.
          </p>
        </div>

        {/* Inputs */}
        <div style={{ marginBottom: 12 }}>
          <input
            placeholder="Gist ID (e.g. 4a3b2c1d0e...)"
            value={gistId}
            onChange={e => setGistId(e.target.value)}
            style={{
              width: "100%", padding: "10px 14px", borderRadius: 8,
              background: "#0a1220", border: "1px solid #1e3a5f",
              color: "#e2e8f0", fontSize: 12, marginBottom: 8,
              fontFamily: "inherit", boxSizing: "border-box",
            }}
          />
          <input
            type="password"
            placeholder="GitHub PAT token (ghp_...)"
            value={token}
            onChange={e => setToken(e.target.value)}
            style={{
              width: "100%", padding: "10px 14px", borderRadius: 8,
              background: "#0a1220", border: "1px solid #1e3a5f",
              color: "#e2e8f0", fontSize: 12,
              fontFamily: "inherit", boxSizing: "border-box",
            }}
          />
        </div>

        {err && <div style={{ color: "#f87171", fontSize: 11, marginBottom: 12 }}>{err}</div>}

        <button
          onClick={handleSave}
          disabled={testing}
          style={{
            width: "100%", padding: "12px",
            background: testing ? "#0d2137" : "#00D4FF18",
            border: "1px solid #00D4FF44",
            color: "#00D4FF", borderRadius: 8,
            fontSize: 12, cursor: testing ? "default" : "pointer",
            letterSpacing: 2, fontFamily: "inherit",
          }}
        >
          {testing ? "TESTING CONNECTION..." : "CONNECT & START →"}
        </button>

        <p style={{ color: "#334155", fontSize: 10, margin: "12px 0 0", textAlign: "center" }}>
          Credentials are stored only in your browser's localStorage — never sent anywhere except GitHub.
        </p>
      </div>
    </div>
  );
}

// ─── SYNC STATUS BADGE ───────────────────────────────────────────────────────

function SyncBadge({ status }) {
  const map = {
    idle:    { color: "#475569", label: "●  synced" },
    saving:  { color: "#fbbf24", label: "↑  saving..." },
    saved:   { color: "#4ade80", label: "✓  saved" },
    error:   { color: "#f87171", label: "✕  sync error" },
    loading: { color: "#60a5fa", label: "↓  loading..." },
  };
  const s = map[status] || map.idle;
  return (
    <div style={{ fontSize: 10, color: s.color, letterSpacing: 1, transition: "color 0.3s" }}>
      {s.label}
    </div>
  );
}

// ─── MAIN APP ────────────────────────────────────────────────────────────────

export default function App() {
  const [checked, setChecked] = useState({});
  const [filter, setFilter] = useState("All");
  const [syncStatus, setSyncStatus] = useState("idle");
  const [expanded, setExpanded] = useState(() => {
    const init = {};
    categories.forEach(c => { init[c.id] = true; });
    return init;
  });
  const [showSetup, setShowSetup] = useState(false);
  const [creds, setCreds] = useState(null); // { gistId, token }

  const debounceRef = useRef(null);

  // ── Load creds from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("flutter-checklist-creds");
    if (stored) {
      const parsed = JSON.parse(stored);
      setCreds(parsed);
    } else {
      setShowSetup(true);
    }
  }, []);

  // ── Load progress from Gist once creds are available
  useEffect(() => {
    if (!creds) return;
    setSyncStatus("loading");
    loadFromGist(creds.gistId, creds.token)
      .then(data => { setChecked(data); setSyncStatus("idle"); })
      .catch(() => setSyncStatus("error"));
  }, [creds]);

  // ── Save to Gist (debounced 1.5s after last change)
  const persistToGist = useCallback((nextChecked) => {
    if (!creds) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setSyncStatus("saving");
    debounceRef.current = setTimeout(async () => {
      try {
        await saveToGist(creds.gistId, creds.token, nextChecked);
        setSyncStatus("saved");
        setTimeout(() => setSyncStatus("idle"), 2000);
      } catch {
        setSyncStatus("error");
      }
    }, 1500);
  }, [creds]);

  const toggle = (id) => {
    setChecked(prev => {
      const next = { ...prev, [id]: !prev[id] };
      persistToGist(next);
      return next;
    });
  };

  const handleSetupSave = (gistId, token) => {
    const c = { gistId, token };
    localStorage.setItem("flutter-checklist-creds", JSON.stringify(c));
    setCreds(c);
    setShowSetup(false);
  };

  const resetCreds = () => {
    localStorage.removeItem("flutter-checklist-creds");
    setCreds(null);
    setChecked({});
    setShowSetup(true);
  };

  const toggleExpand = (id) => setExpanded(p => ({ ...p, [id]: !p[id] }));

  const allTopics = categories.flatMap(c => c.topics);
  const totalChecked = allTopics.filter(t => checked[t.id]).length;
  const total = allTopics.length;
  const pct = Math.round((totalChecked / total) * 100);
  const levels = ["All", "Must", "Mid", "Bonus"];

  const getReadiness = () => {
    if (pct >= 85) return { label: "Interview Ready 🚀", color: "#4ade80" };
    if (pct >= 65) return { label: "Almost There 💪", color: "#fbbf24" };
    if (pct >= 40) return { label: "Good Progress 📚", color: "#60a5fa" };
    return { label: "Keep Going 🌱", color: "#f87171" };
  };
  const readiness = getReadiness();

  const filteredCategories = categories.map(cat => ({
    ...cat,
    topics: cat.topics.filter(t => filter === "All" || t.level === filter),
  })).filter(cat => cat.topics.length > 0);

  return (
    <div style={{
      minHeight: "100vh", background: "#080c14", color: "#e2e8f0",
      fontFamily: "'JetBrains Mono', 'Fira Code', 'Courier New', monospace",
    }}>
      {showSetup && <SetupModal onSave={handleSetupSave} />}

      {/* ── HEADER ── */}
      <div style={{
        background: "linear-gradient(135deg, #0d1b2e 0%, #0a1628 50%, #0d1420 100%)",
        borderBottom: "1px solid #1e3a5f",
        padding: "28px 24px 20px",
        position: "sticky", top: 0, zIndex: 50,
      }}>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
            <div>
              <div style={{ fontSize: 10, color: "#00D4FF", letterSpacing: 4, marginBottom: 6 }}>◈ CODEZAM LABS</div>
              <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "#fff", lineHeight: 1.2 }}>
                Flutter Interview Topics
              </h1>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 6 }}>
                <div style={{ fontSize: 10, color: "#334155" }}>2 YOE → Tech Giants</div>
                <SyncBadge status={syncStatus} />
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 36, fontWeight: 800, color: readiness.color, lineHeight: 1 }}>{pct}%</div>
              <div style={{ fontSize: 11, color: readiness.color, marginTop: 2 }}>{readiness.label}</div>
              <div style={{ fontSize: 10, color: "#475569", marginTop: 2 }}>{totalChecked} / {total}</div>
            </div>
          </div>

          {/* Progress bar */}
          <div style={{ marginTop: 14, height: 3, background: "#1e293b", borderRadius: 2, overflow: "hidden" }}>
            <div style={{
              height: "100%", width: `${pct}%`,
              background: `linear-gradient(90deg, #00D4FF, ${readiness.color})`,
              transition: "width 0.4s ease", borderRadius: 2,
            }} />
          </div>

          {/* Filter row */}
          <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap", alignItems: "center" }}>
            {levels.map(l => (
              <button key={l} onClick={() => setFilter(l)} style={{
                padding: "4px 14px", borderRadius: 20,
                border: filter === l ? "1px solid #00D4FF" : "1px solid #1e3a5f",
                background: filter === l ? "#00D4FF18" : "transparent",
                color: filter === l ? "#00D4FF" : "#64748b",
                fontSize: 11, cursor: "pointer", letterSpacing: 1,
              }}>{l.toUpperCase()}</button>
            ))}
            <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
              <button onClick={resetCreds} style={{
                padding: "4px 12px", borderRadius: 20,
                border: "1px solid #1e3a5f", background: "transparent",
                color: "#475569", fontSize: 10, cursor: "pointer", letterSpacing: 1,
              }}>⚙ RECONFIGURE</button>
              <button onClick={() => setChecked({})} style={{
                padding: "4px 12px", borderRadius: 20,
                border: "1px solid #3f1515", background: "transparent",
                color: "#f87171", fontSize: 10, cursor: "pointer", letterSpacing: 1,
              }}>RESET</button>
            </div>
          </div>
        </div>
      </div>

      {/* ── CATEGORIES ── */}
      <div style={{ maxWidth: 860, margin: "0 auto", padding: "20px 16px 60px" }}>
        {filteredCategories.map(cat => {
          const catChecked = cat.topics.filter(t => checked[t.id]).length;
          const catPct = Math.round((catChecked / cat.topics.length) * 100);
          const isOpen = expanded[cat.id];

          return (
            <div key={cat.id} style={{
              marginBottom: 10, border: `1px solid ${cat.color}22`,
              borderRadius: 12, overflow: "hidden", background: "#0d1520",
            }}>
              <div onClick={() => toggleExpand(cat.id)} style={{
                display: "flex", alignItems: "center", padding: "13px 18px",
                cursor: "pointer", background: `linear-gradient(135deg, ${cat.color}0d, transparent)`,
                borderBottom: isOpen ? `1px solid ${cat.color}22` : "none",
                gap: 12, userSelect: "none",
              }}>
                <span style={{ fontSize: 15, color: cat.color }}>{cat.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#e2e8f0", letterSpacing: 0.5 }}>{cat.label}</div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 3 }}>
                    <span style={{
                      fontSize: 9, padding: "2px 8px", borderRadius: 10,
                      border: `1px solid ${weightColors[cat.weight]}44`,
                      color: weightColors[cat.weight], letterSpacing: 1,
                    }}>{cat.weight.toUpperCase()}</span>
                    <span style={{ fontSize: 10, color: "#475569" }}>{catChecked}/{cat.topics.length}</span>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 56, height: 3, background: "#1e293b", borderRadius: 2, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${catPct}%`, background: cat.color, borderRadius: 2, transition: "width 0.3s" }} />
                  </div>
                  <span style={{ fontSize: 11, color: cat.color, minWidth: 28, textAlign: "right" }}>{catPct}%</span>
                  <span style={{ fontSize: 10, color: "#475569", transform: isOpen ? "rotate(90deg)" : "rotate(0deg)", transition: "0.2s" }}>▶</span>
                </div>
              </div>

              {isOpen && (
                <div style={{ padding: "6px 0" }}>
                  {cat.topics.map(topic => {
                    const lc = levelColors[topic.level];
                    const isChecked = !!checked[topic.id];
                    return (
                      <div key={topic.id} onClick={() => toggle(topic.id)} style={{
                        display: "flex", alignItems: "center", gap: 12,
                        padding: "9px 18px", cursor: "pointer",
                        background: isChecked ? `${cat.color}08` : "transparent",
                        borderLeft: isChecked ? `2px solid ${cat.color}` : "2px solid transparent",
                        transition: "all 0.15s",
                      }}>
                        <div style={{
                          width: 17, height: 17, borderRadius: 4, flexShrink: 0,
                          border: `1.5px solid ${isChecked ? cat.color : "#2d3748"}`,
                          background: isChecked ? cat.color : "transparent",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          transition: "all 0.15s",
                        }}>
                          {isChecked && <span style={{ fontSize: 10, color: "#000", fontWeight: 800 }}>✓</span>}
                        </div>
                        <span style={{
                          flex: 1, fontSize: 12, lineHeight: 1.5, transition: "0.15s",
                          color: isChecked ? "#64748b" : "#cbd5e1",
                          textDecoration: isChecked ? "line-through" : "none",
                        }}>{topic.text}</span>
                        <span style={{
                          fontSize: 9, padding: "2px 8px", borderRadius: 10, flexShrink: 0,
                          background: lc.bg, color: lc.text, border: `1px solid ${lc.border}`,
                          letterSpacing: 1,
                        }}>{topic.level.toUpperCase()}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {/* Legend */}
        <div style={{
          marginTop: 20, padding: "14px 18px",
          background: "#0d1520", border: "1px solid #1e3a5f", borderRadius: 12,
        }}>
          <div style={{ fontSize: 10, color: "#475569", marginBottom: 10, letterSpacing: 2 }}>LEGEND</div>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            {Object.entries(levelColors).map(([key, val]) => (
              <div key={key} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{
                  fontSize: 9, padding: "2px 8px", borderRadius: 10,
                  background: val.bg, color: val.text, border: `1px solid ${val.border}`, letterSpacing: 1,
                }}>{key.toUpperCase()}</span>
                <span style={{ fontSize: 10, color: "#64748b" }}>
                  {key === "Must" ? "Non-negotiable" : key === "Mid" ? "Expected at 2 YOE" : "Bonus points"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
