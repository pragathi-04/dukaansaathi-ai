
import { useState, useEffect } from "react";
import {
  Mic,
  Store,
  Wallet,
  Package,
  Users,
  ArrowUpRight,
  Plus,
  Volume2
} from "lucide-react";

import "./App.css";

// Backend API URL
const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/transactions";

// Understand the spoken transaction
function parseTransaction(text) {
  const amountMatch = text.match(
    /₹\s*([\d,]+)|([\d,]+)\s*(?:rupees?|rs\.?|रुपये?|रुपया|रु)/i
  );

  if (!amountMatch) return null;

  const amount = Number(
    (amountMatch[1] || amountMatch[2]).replace(/,/g, "")
  );

  const customerName = text
    .replace(
      /₹\s*[\d,]+|[\d,]+\s*(?:rupees?|rs\.?|रुपये?|रुपया|रु)/gi,
      ""
    )
    .replace(
      /\b(add|credit|credits|to|for|rupees?|rs|udhaar|record|give|enter)\b/gi,
      ""
    )
    .replace(
      /ऐड|एड|क्रेडिट|टू|उधार|जोड़ो|करो|का|की|के|में/g,
      ""
    )
    .replace(/[.,!?]/g, "")
    .trim();

  if (!customerName || amount <= 0) return null;

  return { customerName, amount };
}

function App() {
  // Dashboard states
  const [transactions, setTransactions] = useState([]);
  const [transactionError, setTransactionError] = useState("");
  const [loading, setLoading] = useState(true);

  // Voice assistant states
  const [listening, setListening] = useState(false);
  const [language, setLanguage] = useState("hi-IN");
  const [transcript, setTranscript] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const [pendingTransaction, setPendingTransaction] = useState(null);
  const [saveMessage, setSaveMessage] = useState("");

  // Fetch transactions from backend
  const loadTransactions = async () => {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to fetch transactions");
      }

      const data = await response.json();

      setTransactions(data);
      setTransactionError("");
    } catch (error) {
      setTransactionError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Load transactions when dashboard opens
  useEffect(() => {
    loadTransactions();
  }, []);

  // Calculate dashboard statistics
  const totalUdhaar = transactions.reduce(
    (total, item) => total + Number(item.amount),
    0
  );

  const customerCount = new Set(
    transactions.map((item) =>
      item.customerName.trim().toLowerCase()
    )
  ).size;

  // Start microphone
  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError(
        "Speech recognition is not supported. Try Chrome or Edge."
      );
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = false;

    setTranscript("");
    setVoiceError("");
    setSaveMessage("");
    setPendingTransaction(null);
    setListening(true);

    recognition.onresult = (event) => {
      const spokenText = event.results[0][0].transcript;

      setTranscript(spokenText);
      setVoiceError("");

      const result = parseTransaction(spokenText);

      if (result) {
        setPendingTransaction(result);
      } else {
        setPendingTransaction(null);
        setVoiceError(
          "Could not identify the customer or amount. Please try again."
        );
      }
    };

    recognition.onerror = (event) => {
      setVoiceError("Microphone error: " + event.error);
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    try {
      recognition.start();
    } catch (error) {
      setListening(false);
      setVoiceError(
        "Could not start microphone: " + error.message
      );
    }
  };

  // Save confirmed transaction
  const confirmTransaction = async () => {
    if (!pendingTransaction) return;

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(pendingTransaction)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not save transaction"
        );
      }

      setSaveMessage(
        `Successfully saved ₹${data.transaction.amount} udhaar for ${data.transaction.customerName}!`
      );

      // Refresh dashboard after saving
      await loadTransactions();

      // Speak confirmation
      if ("speechSynthesis" in window) {
        const speech = new SpeechSynthesisUtterance(
          `Transaction saved successfully for ${pendingTransaction.customerName}. Amount ${pendingTransaction.amount} rupees.`
        );

        speech.lang = language;
        window.speechSynthesis.speak(speech);
      }

      setPendingTransaction(null);
    } catch (error) {
      setSaveMessage("Error: " + error.message);
    }
  };

  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2>
          <Store /> DukaanSaathi AI
        </h2>

        <p className="muted">YOUR BUSINESS PARTNER</p>

        <nav>
          <p className="active">Dashboard</p>
          <p>Udhaar Records</p>
          <p>Sales</p>
          <p>Inventory</p>
        </nav>

        <div className="sidebar-bottom">
          <p>Made for Kirana Shops</p>
          <span>Simple. Smart. Voice-first.</span>
        </div>
      </aside>

      {/* Main Dashboard */}
      <main className="main">

        {/* Header */}
        <header>
          <div>
            <p className="muted">
              DUKAANSAATHI AI DASHBOARD
            </p>

            <h1>Namaste, Shopkeeper! 👋</h1>

            <p className="muted">
              Let's manage your shop smarter today.
            </p>
          </div>

          <button className="add-btn">
            <Plus size={18} /> Add Transaction
          </button>
        </header>

        {/* Dashboard Statistics */}
        <section className="stats">

          {/* Total Udhaar */}
          <div className="stat-card">
            <Wallet />

            <p>Total Udhaar</p>

            <h2>
              ₹{totalUdhaar.toLocaleString("en-IN")}
            </h2>

            <span>Recorded customer credit</span>
          </div>

          {/* Transaction Count */}
          <div className="stat-card">
            <ArrowUpRight />

            <p>Udhaar Entries</p>

            <h2>{transactions.length}</h2>

            <span>Total recorded transactions</span>
          </div>

          {/* Customers */}
          <div className="stat-card">
            <Users />

            <p>Customers</p>

            <h2>{customerCount}</h2>

            <span>Unique recorded customers</span>
          </div>

          {/* Inventory */}
          <div className="stat-card">
            <Package />

            <p>Low Stock Items</p>

            <h2>—</h2>

            <span>Inventory module coming soon</span>
          </div>

        </section>

        {/* Backend Error */}
        {transactionError && (
          <div className="error-message">
            Backend connection error: {transactionError}
          </div>
        )}

        {/* Voice Assistant */}
        <section className="voice-card">
          <div className="voice-content">

            <span className="tag">
              VOICE ASSISTANT
            </span>

            <h2>Talk to your DukaanSaathi</h2>

            <p>
              Speak naturally in Telugu, Hindi or English.
              I'll help manage your shop.
            </p>

            {/* Language Selection */}
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="language-select"
            >
              <option value="hi-IN">Hindi</option>
              <option value="te-IN">Telugu</option>
              <option value="en-IN">English</option>
            </select>

            {/* Microphone */}
            <button
              className={`mic-btn ${listening ? "listening" : ""}`}
              onClick={startListening}
              disabled={listening}
            >
              <Mic size={30} />
            </button>

            <h3>
              {listening ? "Listening..." : "Tap to speak"}
            </h3>

            <span className="muted">
              <Volume2 size={14} /> Voice assistance
            </span>

            {/* Speech Transcript */}
            {transcript && (
              <div className="transcript-box">
                <strong>You said:</strong>
                <p>{transcript}</p>
              </div>
            )}

            {/* Voice Error */}
            {voiceError && (
              <p className="error-message">
                {voiceError}
              </p>
            )}

            {/* Transaction Confirmation */}
            {pendingTransaction && (
              <div className="transcript-box">

                <h3>Confirm Udhaar Transaction</h3>

                <p>
                  Customer: {pendingTransaction.customerName}
                </p>

                <p>
                  Amount: ₹{pendingTransaction.amount}
                </p>

                <button onClick={confirmTransaction}>
                  Confirm & Save
                </button>

                <button
                  onClick={() => setPendingTransaction(null)}
                >
                  Cancel
                </button>

              </div>
            )}

            {/* Save Message */}
            {saveMessage && (
              <div className="transcript-box">
                <strong>{saveMessage}</strong>
              </div>
            )}

          </div>
        </section>

        {/* Bottom Dashboard */}
        <section className="bottom-grid">

          {/* Recent Transactions */}
          <div className="panel">

            <h3>Recent Udhaar</h3>

            {loading ? (
              <p>Loading transactions...</p>
            ) : transactions.length === 0 ? (
              <p>No transactions recorded yet.</p>
            ) : (
              transactions
                .slice(-5)
                .reverse()
                .map((item) => (
                  <p key={item.id}>
                    {item.customerName} — ₹
                    {Number(item.amount).toLocaleString("en-IN")}
                  </p>
                ))
            )}

          </div>

          {/* Quick Actions */}
          <div className="panel">

            <h3>Quick Actions</h3>

            <button
              onClick={startListening}
              disabled={listening}
            >
              Record Udhaar
            </button>

            <button disabled>
              Record Repayment
            </button>

            <button disabled>
              Check Balance
            </button>

          </div>

        </section>

      </main>
    </div>
  );
}

export default App;
