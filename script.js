
const form = document.getElementById("transactionForm");

const description = document.getElementById("description");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const date = document.getElementById("date");

let transactions = JSON.parse(
  localStorage.getItem("transactions") || "[]"
);

// Set today's date
date.value = new Date().toLocaleDateString("en-CA");

// Set current month
document.getElementById("monthFilter").value =
  new Date().toLocaleDateString("en-CA").slice(0, 7);

// Save data
function saveData() {
  localStorage.setItem(
    "transactions",
    JSON.stringify(transactions)
  );
}

// Format money
function money(value) {
  return "₹" + value.toLocaleString("en-IN", {
    maximumFractionDigits: 2
  });
}

// Add income or expense
form.addEventListener("submit", function(e) {
  e.preventDefault();

  const transaction = {
    id: Date.now(),
    description: description.value.trim(),
    amount: Number(amount.value),
    type: type.value,
    category: category.value,
    date: date.value
  };

  if (!transaction.description ||
      !transaction.date ||
      !Number.isFinite(transaction.amount) ||
      transaction.amount <= 0) {
    alert("Please enter valid transaction details!");
    return;
  }

  transactions.push(transaction);

  saveData();
  updateDashboard();

  form.reset();
  date.value = new Date().toLocaleDateString("en-CA");
});

// Calculate totals
function calculateTotals(items) {
  let income = 0;
  let expense = 0;

  items.forEach(item => {
    if (item.type === "income") {
      income += item.amount;
    } else {
      expense += item.amount;
    }
  });

  return {
    income,
    expense,
    balance: income - expense
  };
}

// Update dashboard
function updateDashboard() {
  const totals = calculateTotals(transactions);

  document.getElementById("totalIncome").textContent =
    money(totals.income);

  document.getElementById("totalExpense").textContent =
    money(totals.expense);

  document.getElementById("balance").textContent =
    money(totals.balance);

  updateHistory();
  updateChart();
  updateMonthlyReport();
}

// Transaction history
function updateHistory() {
  const list = document.getElementById("transactionList");
  const empty = document.getElementById("emptyMessage");

  list.innerHTML = "";

  const sorted = [...transactions].sort(
    (a, b) => b.date.localeCompare(a.date) || b.id - a.id
  );

  empty.style.display = sorted.length ? "none" : "block";

  sorted.forEach(item => {
    const tr = document.createElement("tr");

    const values = [
      item.date,
      item.description,
      item.category,
      item.type.toUpperCase(),
      (item.type === "income" ? "+" : "-") +
        money(item.amount)
    ];

    values.forEach((value, index) => {
      const td = document.createElement("td");
      td.textContent = value;

      if (index === 4) {
        td.className = item.type === "income"
          ? "income-text"
          : "expense-text";
      }

      tr.appendChild(td);
    });

    const action = document.createElement("td");
    const deleteBtn = document.createElement("button");

    deleteBtn.textContent = "Delete";
    deleteBtn.className = "delete-btn";

    deleteBtn.addEventListener("click", () => {
      if (confirm("Delete this transaction?")) {
        transactions = transactions.filter(
          t => t.id !== item.id
        );

        saveData();
        updateDashboard();
      }
    });

    action.appendChild(deleteBtn);
    tr.appendChild(action);

    list.appendChild(tr);
  });
}

// Expense chart
let expenseChart;

function updateChart() {
  const expenses = transactions.filter(
    t => t.type === "expense"
  );

  const categoryTotals = {};

  expenses.forEach(item => {
    categoryTotals[item.category] =
      (categoryTotals[item.category] || 0) + item.amount;
  });

  const labels = Object.keys(categoryTotals);
  const values = Object.values(categoryTotals);

  document.getElementById("chartMessage").textContent =
    labels.length ? "" : "Add an expense to see your chart.";

  if (expenseChart) {
    expenseChart.destroy();
  }

  expenseChart = new Chart(
    document.getElementById("expenseChart"),
    {
      type: "doughnut",

      data: {
        labels: labels,
        datasets: [{
          data: values,
          backgroundColor: [
            "#3b82f6",
            "#ef4444",
            "#10b981",
            "#f59e0b",
            "#8b5cf6",
            "#ec4899",
            "#14b8a6"
          ],
          borderWidth: 2
        }]
      },

      options: {
        responsive: true,
        plugins: {
          legend: {
            position: "bottom"
          }
        }
      }
    }
  );
}

// Monthly report
function updateMonthlyReport() {
  const selectedMonth =
    document.getElementById("monthFilter").value;

  const monthlyTransactions = transactions.filter(
    item => item.date.startsWith(selectedMonth)
  );

  const totals = calculateTotals(monthlyTransactions);

  document.getElementById("monthlyIncome").textContent =
    money(totals.income);

  document.getElementById("monthlyExpense").textContent =
    money(totals.expense);

  document.getElementById("monthlyBalance").textContent =
    money(totals.balance);
}

// Change report month
document.getElementById("monthFilter")
  .addEventListener("change", updateMonthlyReport);

// Dark and light mode
const themeBtn = document.getElementById("themeBtn");

function setTheme(dark) {
  document.body.classList.toggle("dark", dark);
  themeBtn.textContent = dark
    ? "☀️ Light Mode"
    : "🌙 Dark Mode";

  localStorage.setItem("theme", dark ? "dark" : "light");
}

themeBtn.addEventListener("click", () => {
  setTheme(!document.body.classList.contains("dark"));
});

// Load saved theme
setTheme(localStorage.getItem("theme") === "dark");

// Initial dashboard
updateDashboard();
