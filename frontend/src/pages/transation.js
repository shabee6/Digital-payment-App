import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function Transaction() {
  const [user, setUser] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [receiverUpi, setReceiverUpi] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [upimessage, setUpimessage] = useState("");
  const [upiPin, setUpiPin] = useState(""); // entered during transaction
  const [newPin, setNewPin] = useState(""); // to create new pin
  const [confirmPin, setConfirmPin] = useState("");

  useEffect(() => {
    const fetchUserAndTransactions = async () => {
      try {
        const storedUser = JSON.parse(localStorage.getItem("user"));
        if (storedUser) {
          setUser(storedUser);
          fetchTransactions(storedUser.upi_id);
          fetchBalance(storedUser.upi_id);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };
    fetchUserAndTransactions();
  }, []);

  const fetchTransactions = async (upi_id) => {
    try {
      const response = await axios.get(`/api/transactions/${upi_id}`);
      setTransactions(response.data);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
  };

  const fetchBalance = async (upi_id) => {
    try {
      const response = await axios.get(`/api/user/${upi_id}`);
      setUser(response.data);
    } catch (error) {
      console.error("Error fetching balance:", error);
    }
  };

  // Create UPI PIN
  const handleCreatePin = async () => {
    if (newPin !== confirmPin) {
      setUpimessage("Pins do not match");
      return;
    }
    try {
      const response = await axios.post("/api/create-pin", {
        upi_id: user.upi_id,
        pin: newPin,
      });
      setUpimessage(response.data.upimessage);
      if (response.status === 200) {
        fetchBalance(user.upi_id);
        setNewPin("");
        setConfirmPin("");
      }
    } catch (error) {
      console.error("Error creating pin:", error);
      setUpimessage("❌ Failed to create UPI PIN.");
    }
  };

  //Reset pin
    const handleReset = async (e) => {
    e.preventDefault();

    if (newPin !== confirmPin) {
      setUpimessage("Pins do not match");
      return;
    }

    try {
      const res = await axios.post("/api/reset-upi-pin", {
        upi_id: user.upi_id,
        pin: newPin,
      });
      setUpimessage(res.data.upimessage);
      setNewPin("");
      setConfirmPin("");
    } catch (err) {
      setUpimessage(err.response?.data?.message || "Error resetting PIN");
    }
  };

  // Handle Transaction
  const handleTransaction = async () => {
    if (!amount || !receiverUpi || !upiPin) {
      setMessage("⚠️ Please provide amount, receiver UPI ID, and PIN.");
      return;
    }
    try {
      const response = await axios.post("/api/transaction", {
        sender_upi_id: user.upi_id,
        receiver_upi_id: receiverUpi,
        amount: parseFloat(amount),
        pin: upiPin, // verify pin in backend
      });
      setMessage(response.data.message);
      if (response.status === 200) {
        fetchTransactions(user.upi_id);
        fetchBalance(user.upi_id);
        setAmount("");
        setReceiverUpi("");
        setUpiPin("");
      }
    } catch (error) {
      console.error("Error making transaction:", error);
      setMessage("❌ Transaction failed.");
    }
  };

  const chartData = transactions
    .map((tx) => ({
      timestamp: new Date(tx.timestamp).toLocaleDateString(),
      amount: tx.amount,
      type: tx.type,
    }))
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

  return (
    <div className="min-h-screen bg-gradient-to-r from-indigo-50 to-purple-100 p-6">
      {/* User Info */}
      {user && (
        <div className="bg-white shadow-lg rounded-xl p-6 mb-6 border-l-4 border-purple-600">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">👤 User Information</h2>
          <p className="mb-1">
            <strong>Name:</strong> {user.name}
          </p>
          <p className="mb-1">
            <strong>Email:</strong> {user.email}
          </p>
          <p className="mb-1">
            <strong>UPI ID:</strong> {user.upi_id}
          </p>
          <div className="mt-3 p-3 rounded-lg bg-purple-50 border border-purple-200 inline-block">
            <span className="text-lg font-semibold text-purple-700">
              💰 Balance: ₹{user.balance}
            </span>
          </div>
        </div>
      )}

      {/* Create UPI PIN (only show if no PIN exists) */}
      {user && !user.hasPin && (
        <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">🔐 Create UPI PIN</h2>
          <div className="flex flex-col md:flex-row gap-4">
            <input
              type="password"
              placeholder="Enter new 4-digit PIN"
              minLength="4"
              maxLength="4"
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              className="border p-3 rounded-lg flex-1 focus:ring-2 focus:ring-purple-500 outline-none text-center tracking-widest"
              required
              inputMode="numeric"
            />
            <input
              type="password"
              placeholder="Confirm New PIN"
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value)}
              className="border p-3 rounded-lg flex-1 focus:ring-2 focus:ring-purple-500 outline-none text-center tracking-widest"
              required
              minLength="4"
              maxLength="4"
              pattern="\d*"
              inputMode="numeric"
            />

            <button
              onClick={handleCreatePin}
              className="bg-purple-600 text-white px-6 py-3 rounded-lg shadow-md hover:bg-purple-700 transition"
            >
              Create PIN
            </button>
          </div>
          {upimessage && <p className="mt-3 text-sm text-red-500">{upimessage}</p>}
        </div>
      )}

{/* reset upi pin */}

  {user && user.hasPin && (
    <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">🔒 Reset UPI PIN</h2>

      <form
        onSubmit={handleReset}
        className="flex flex-col md:flex-row gap-4 items-center"
      >
        <input
          type="password"
          placeholder="Enter new 4-digit PIN"
          value={newPin}
          onChange={(e) => setNewPin(e.target.value)}
          className="border p-3 rounded-lg flex-1 focus:ring-2 focus:ring-purple-500 outline-none text-center tracking-widest"
          required
          minLength="4"
          maxLength="4"
          pattern="\d*"
          inputMode="numeric"
        />
        <input
          type="password"
          placeholder="Confirm New PIN"
          value={confirmPin}
          onChange={(e) => setConfirmPin(e.target.value)}
          className="border p-3 rounded-lg flex-1 focus:ring-2 focus:ring-purple-500 outline-none text-center tracking-widest"
          required
          minLength="4"
          maxLength="4"
          pattern="\d*"
          inputMode="numeric"
        />
        <button
          type="submit"
          className="bg-purple-600 text-white px-6 py-3 rounded-lg shadow-md hover:bg-purple-700 transition w-full md:w-auto"
        >
          Reset PIN
        </button>
      </form>

      {upimessage && (
        <p
          className={`mt-3 text-sm ${
            upimessage.toLowerCase().includes("success")
              ? "text-green-600"
              : "text-red-500"
          }`}
        >
          {upimessage}
        </p>
      )}
      </div>
    )
}







      {/* Transaction Form */}
      <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
        
        <h2 className="text-xl font-semibold text-gray-800 mb-4">💸 Initiate Transaction</h2>
        <div className="flex flex-col md:flex-row gap-4">
          <input
            type="text"
            placeholder="Receiver UPI ID"
            value={receiverUpi}
            onChange={(e) => setReceiverUpi(e.target.value)}
            className="border p-3 rounded-lg w-full focus:ring-2 focus:ring-purple-500 outline-none"
          />
          <input
            type="number"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="border p-3 rounded-lg w-full focus:ring-2 focus:ring-purple-500 outline-none"
          />
          <input
            type="password"
            placeholder="Enter UPI PIN"
            minLength="4"
            maxLength="4"
            value={upiPin}
            onChange={(e) => setUpiPin(e.target.value)}
            className="border p-3 rounded-lg w-full focus:ring-2 focus:ring-purple-500 outline-none"
          />
          <button
            onClick={handleTransaction}
            className="bg-purple-600 text-white px-6 py-3 rounded-lg shadow-md hover:bg-purple-700 transition"
          >
            Send
          </button>
        </div>
        {message && <p
          className={`mt-3 text-sm ${
            message.toLowerCase().includes("success")
              ? "text-green-600"
              : "text-red-500"
          }`}
        >
          {message}
          </p>}
      </div>


      


      

      {/* Transaction History */}
      <div className="bg-white shadow-lg rounded-xl p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">📜 Transaction History</h2>
        <div className="overflow-x-auto">
          <table className="table-auto w-full border-collapse">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 text-left">Type</th>
                <th className="p-3 text-left">Sender</th>
                <th className="p-3 text-left">Receiver</th>
                <th className="p-3 text-left">Amount</th>
                <th className="p-3 text-left">Time</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx, idx) => (
                <tr
                  key={tx._id}
                  className={`border-t ${idx % 2 === 0 ? "bg-gray-50" : "bg-white"}`}
                >
                  <td className="p-3">
                    {tx.sender_upi_id === user.upi_id ? (
                      <span className="text-red-600 font-semibold">🔺 Sent</span>
                    ) : (
                      <span className="text-green-600 font-semibold">⬇️ Received</span>
                    )}
                  </td>
                  <td
                    className={`p-3 ${
                      tx.sender_upi_id === user.upi_id ? "font-bold text-purple-700" : ""
                    }`}
                  >
                    {tx.sender_name} <br></br>
                    {tx.sender_upi_id}
                    
                  </td>
                  <td
                    className={`p-3 ${
                      tx.receiver_upi_id === user.upi_id ? "font-bold text-purple-700" : ""
                    }`}
                  >
                    {tx.receiver_name} <br></br>
                    {tx.receiver_upi_id}
                    
                  </td>
                  <td className="p-3">₹{tx.amount}</td>
                  <td className="p-3">{new Date(tx.timestamp).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Graph */}
      <div className="bg-white shadow-lg rounded-xl p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">📊 Transaction Graph</h2>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="timestamp" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="amount"
              stroke="#7c3aed"
              strokeWidth={2}
              dot={{ r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
