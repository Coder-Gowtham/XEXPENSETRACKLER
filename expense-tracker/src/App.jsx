import { useEffect, useState } from "react";
import Modal from "react-modal";
import {
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from "recharts";
import { Trash2, Pencil } from "lucide-react";
import "./App.css";

const COLORS = {
  Food: "#9b00ff",
  Entertainment: "#ff9f1c",
  Travel: "#ffe347",
};

const categories = ["Food", "Entertainment", "Travel"];

function App() {
  const [balance, setBalance] = useState(() => {
    return Number(localStorage.getItem("balance")) || 5000;
  });

  const [expenses, setExpenses] = useState(() => {
    return JSON.parse(localStorage.getItem("expenses")) || [];
  });

  const [incomeModal, setIncomeModal] = useState(false);
  const [expenseModal, setExpenseModal] = useState(false);
  const [editExpense, setEditExpense] = useState(null);

  const [incomeAmount, setIncomeAmount] = useState("");

  const [form, setForm] = useState({
    title: "",
    amount: "",
    category: "",
    date: "",
  });

  useEffect(() => {
    localStorage.setItem("balance", balance);
    localStorage.setItem("expenses", JSON.stringify(expenses));
  }, [balance, expenses]);

  const totalExpenses = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount),
    0
  );

  const chartData = categories.map((category) => ({
    name: category,
    value: expenses
      .filter((expense) => expense.category === category)
      .reduce((sum, expense) => sum + Number(expense.amount), 0),
  }));

  function addBalance(e) {
    e.preventDefault();

    if (!incomeAmount) return;

    setBalance(balance + Number(incomeAmount));
    setIncomeAmount("");
    setIncomeModal(false);
  }

  function openExpenseModal() {
    setForm({
      title: "",
      amount: "",
      category: "",
      date: "",
    });
    setEditExpense(null);
    setExpenseModal(true);
  }

  function addOrUpdateExpense(e) {
    e.preventDefault();

    const amount = Number(form.amount);

    if (!form.title || !form.amount || !form.category || !form.date) {
      alert("Please fill all fields");
      return;
    }

    if (editExpense) {
      const oldAmount = Number(editExpense.amount);
      const balanceAfterRefund = balance + oldAmount;

      if (amount > balanceAfterRefund) {
        alert("You cannot spend more than your wallet balance");
        return;
      }

      setExpenses(
        expenses.map((expense) =>
          expense.id === editExpense.id
            ? { ...form, id: editExpense.id, amount }
            : expense
        )
      );

      setBalance(balanceAfterRefund - amount);
    } else {
      if (amount > balance) {
        alert("You cannot spend more than your wallet balance");
        return;
      }

      const newExpense = {
        id: Date.now(),
        ...form,
        amount,
      };

      setExpenses([newExpense, ...expenses]);
      setBalance(balance - amount);
    }

    setForm({
      title: "",
      amount: "",
      category: "",
      date: "",
    });

    setEditExpense(null);
    setExpenseModal(false);
  }

  function deleteExpense(id) {
    const expense = expenses.find((item) => item.id === id);

    setExpenses(expenses.filter((item) => item.id !== id));
    setBalance(balance + Number(expense.amount));
  }

  function startEdit(expense) {
    setEditExpense(expense);
    setForm({
      title: expense.title,
      amount: expense.amount,
      category: expense.category,
      date: expense.date,
    });
    setExpenseModal(true);
  }

  return (
    <div className="app">
      <h1>Expense Tracker</h1>

      <section className="summary">
        <div className="card">
          <h2>
            Wallet Balance: <span className="green">₹{balance}</span>
          </h2>
          <button className="income-btn" onClick={() => setIncomeModal(true)}>
            + Add Income
          </button>
        </div>

        <div className="card">
          <h2>
            Expenses: <span className="orange">₹{totalExpenses}</span>
          </h2>
          <button className="expense-btn" onClick={openExpenseModal}>
            + Add Expense
          </button>
        </div>

        <div className="pie-box">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                outerRadius={80}
                label
              >
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={COLORS[entry.name]} />
                ))}
              </Pie>
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>

      <main className="content">
        <section className="transactions">
          <h2 className="section-title">Recent Transactions</h2>

          <div className="transaction-list">
            {expenses.length === 0 ? (
              <p>No transactions!</p>
            ) : (
              expenses.map((expense) => (
                <div className="transaction" key={expense.id}>
                  <div>
                    <h3>{expense.title}</h3>
                    <p>{expense.date}</p>
                  </div>

                  <strong>₹{expense.amount}</strong>

                  <button
                    className="delete-btn"
                    onClick={() => deleteExpense(expense.id)}
                  >
                    <Trash2 size={16} />
                  </button>

                  <button
                    className="edit-btn"
                    onClick={() => startEdit(expense)}
                  >
                    <Pencil size={16} />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="trends">
          <h2 className="section-title">Top Expenses</h2>

          <div className="bar-box">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData} layout="vertical">
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" />
                <Bar dataKey="value" fill="#8b7bd8" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </main>

      <Modal
        isOpen={incomeModal}
        onRequestClose={() => setIncomeModal(false)}
        className="modal"
        overlayClassName="overlay"
      >
        <h2>Add Balance</h2>

        <form onSubmit={addBalance} className="modal-form">
          <input
            type="number"
            placeholder="Income Amount"
            value={incomeAmount}
            required
            onChange={(e) => setIncomeAmount(e.target.value)}
          />

          <button className="yellow-btn" type="submit">
            Add Balance
          </button>

          <button type="button" onClick={() => setIncomeModal(false)}>
            Cancel
          </button>
        </form>
      </Modal>

      <Modal
        isOpen={expenseModal}
        onRequestClose={() => setExpenseModal(false)}
        className="modal expense-modal"
        overlayClassName="overlay"
      >
        <h2>{editExpense ? "Edit Expense" : "Add Expenses"}</h2>

        <form onSubmit={addOrUpdateExpense} className="expense-form">
          <input
            type="text"
            placeholder="Title"
            value={form.title}
            required
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />

          <input
            type="number"
            placeholder="Price"
            value={form.amount}
            required
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
          />

          <select
            value={form.category}
            required
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            <option value="">Select category</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={form.date}
            required
            onChange={(e) => setForm({ ...form, date: e.target.value })}
          />

          <button className="yellow-btn" type="submit">
            {editExpense ? "Update Expense" : "Add Expense"}
          </button>

          <button type="button" onClick={() => setExpenseModal(false)}>
            Cancel
          </button>
        </form>
      </Modal>
    </div>
  );
}

export default App;