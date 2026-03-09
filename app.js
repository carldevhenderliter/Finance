const STORAGE_KEY = "finance-calendar-transactions-v1";
const CREDIT_CARD_STORAGE_KEY = "finance-calendar-credit-cards-v1";
const CREDIT_REMAINDER_RULE_STORAGE_KEY = "finance-calendar-credit-remainder-rule-v1";
const CREDIT_BILLING_DAY = 13;

const state = {
  transactions: [],
  creditCards: [],
  currentMonth: startOfMonth(new Date()),
  monthlyOverviewMonth: startOfMonth(new Date()),
  creditViewMonth: getCycleStartMonthForDate(new Date()),
  selectedDate: toIsoDate(new Date()),
  weekStartDate: startOfWeek(new Date()),
  overviewYear: new Date().getFullYear(),
  editId: null,
  creditEditId: null,
  creditRemainderRule: {
    enabled: false,
    percentage: 0,
    cardId: null,
  },
  activeView: "finance",
};

const elements = {
  appLayout: document.getElementById("app-layout"),
  monthControls: document.getElementById("month-controls"),
  tabFinance: document.getElementById("tab-finance"),
  tabCalendar: document.getElementById("tab-calendar"),
  tabMonthly: document.getElementById("tab-monthly"),
  tabCredit: document.getElementById("tab-credit"),
  tabWeekly: document.getElementById("tab-weekly"),
  tabOverview: document.getElementById("tab-overview"),
  summaryGrid: document.getElementById("summary-grid"),
  calendarShell: document.getElementById("calendar-shell"),
  monthlyPanel: document.getElementById("monthly-panel"),
  creditPanel: document.getElementById("credit-panel"),
  weeklyPanel: document.getElementById("weekly-panel"),
  overviewPanel: document.getElementById("overview-panel"),
  financePanel: document.getElementById("finance-panel"),
  monthLabel: document.getElementById("month-label"),
  prevMonth: document.getElementById("prev-month"),
  nextMonth: document.getElementById("next-month"),
  weekdayRow: document.getElementById("weekday-row"),
  calendarGrid: document.getElementById("calendar-grid"),
  incomeTotal: document.getElementById("income-total"),
  expenseTotal: document.getElementById("expense-total"),
  netTotal: document.getElementById("net-total"),
  prevOverviewMonth: document.getElementById("prev-overview-month"),
  nextOverviewMonth: document.getElementById("next-overview-month"),
  monthlyLabel: document.getElementById("monthly-label"),
  monthIncomeTotal: document.getElementById("month-income-total"),
  monthExpenseTotal: document.getElementById("month-expense-total"),
  monthNetTotal: document.getElementById("month-net-total"),
  monthExpenseCategoryList: document.getElementById("month-expense-category-list"),
  monthIncomeCategoryList: document.getElementById("month-income-category-list"),
  monthlyDailyBody: document.getElementById("monthly-daily-body"),
  prevCreditMonth: document.getElementById("prev-credit-month"),
  nextCreditMonth: document.getElementById("next-credit-month"),
  creditMonthLabel: document.getElementById("credit-month-label"),
  creditTotalBalance: document.getElementById("credit-total-balance"),
  creditTotalPayment: document.getElementById("credit-total-payment"),
  creditWeightedApr: document.getElementById("credit-weighted-apr"),
  creditCardForm: document.getElementById("credit-card-form"),
  creditEditId: document.getElementById("credit-edit-id"),
  creditName: document.getElementById("credit-name"),
  creditBalance: document.getElementById("credit-balance"),
  creditApr: document.getElementById("credit-apr"),
  creditPayment: document.getElementById("credit-payment"),
  cancelCreditEdit: document.getElementById("cancel-credit-edit"),
  creditRemainderForm: document.getElementById("credit-remainder-form"),
  creditRemainderEnabled: document.getElementById("credit-remainder-enabled"),
  creditRemainderPercent: document.getElementById("credit-remainder-percent"),
  creditRemainderCard: document.getElementById("credit-remainder-card"),
  creditRemainderSummary: document.getElementById("credit-remainder-summary"),
  creditCardBody: document.getElementById("credit-card-body"),
  prevWeek: document.getElementById("prev-week"),
  nextWeek: document.getElementById("next-week"),
  weekLabel: document.getElementById("week-label"),
  weekIncomeTotal: document.getElementById("week-income-total"),
  weekExpenseTotal: document.getElementById("week-expense-total"),
  weekNetTotal: document.getElementById("week-net-total"),
  weekExpenseCategoryList: document.getElementById("week-expense-category-list"),
  weekIncomeCategoryList: document.getElementById("week-income-category-list"),
  weeklyDailyBody: document.getElementById("weekly-daily-body"),
  prevYear: document.getElementById("prev-year"),
  nextYear: document.getElementById("next-year"),
  overviewYearLabel: document.getElementById("overview-year-label"),
  yearIncomeTotal: document.getElementById("year-income-total"),
  yearExpenseTotal: document.getElementById("year-expense-total"),
  yearNetTotal: document.getElementById("year-net-total"),
  expenseCategoryList: document.getElementById("expense-category-list"),
  incomeCategoryList: document.getElementById("income-category-list"),
  overviewMonthlyBody: document.getElementById("overview-monthly-body"),
  selectedDateLabel: document.getElementById("selected-date-label"),
  prevDay: document.getElementById("prev-day"),
  nextDay: document.getElementById("next-day"),
  transactionList: document.getElementById("transaction-list"),
  form: document.getElementById("transaction-form"),
  transactionId: document.getElementById("transaction-id"),
  date: document.getElementById("date"),
  type: document.getElementById("type"),
  creditCardField: document.getElementById("credit-card-field"),
  creditCardId: document.getElementById("credit-card-id"),
  recurrence: document.getElementById("recurrence"),
  category: document.getElementById("category"),
  amount: document.getElementById("amount"),
  note: document.getElementById("note"),
  cancelEdit: document.getElementById("cancel-edit"),
  exportData: document.getElementById("export-data"),
  importTrigger: document.getElementById("import-trigger"),
  importData: document.getElementById("import-data"),
  transactionTemplate: document.getElementById("transaction-template"),
};

init();

function init() {
  loadTransactions();
  loadCreditCards();
  loadCreditRemainderRule();
  if (ensureCreditRemainderRuleCardIsValid()) {
    saveCreditRemainderRule();
  }
  renderWeekdays();
  renderCreditCardOptions();
  renderCreditRemainderRuleForm();
  wireEvents();
  elements.date.value = state.selectedDate;
  updateCreditFieldVisibility();
  setActiveView(state.activeView);
  renderAll();
}

function wireEvents() {
  elements.tabFinance.addEventListener("click", () => {
    setActiveView("finance");
  });

  elements.tabCalendar.addEventListener("click", () => {
    setActiveView("calendar");
  });

  elements.tabMonthly.addEventListener("click", () => {
    setActiveView("monthly");
  });

  elements.tabCredit.addEventListener("click", () => {
    setActiveView("credit");
  });

  elements.tabWeekly.addEventListener("click", () => {
    setActiveView("weekly");
  });

  elements.tabOverview.addEventListener("click", () => {
    setActiveView("overview");
  });

  elements.prevMonth.addEventListener("click", () => {
    state.currentMonth = shiftMonth(state.currentMonth, -1);
    renderAll();
  });

  elements.prevDay.addEventListener("click", () => {
    shiftSelectedDate(-1);
  });

  elements.nextDay.addEventListener("click", () => {
    shiftSelectedDate(1);
  });

  elements.nextMonth.addEventListener("click", () => {
    state.currentMonth = shiftMonth(state.currentMonth, 1);
    renderAll();
  });

  elements.prevOverviewMonth.addEventListener("click", () => {
    state.monthlyOverviewMonth = shiftMonth(state.monthlyOverviewMonth, -1);
    renderMonthlyOverview();
  });

  elements.nextOverviewMonth.addEventListener("click", () => {
    state.monthlyOverviewMonth = shiftMonth(state.monthlyOverviewMonth, 1);
    renderMonthlyOverview();
  });

  elements.prevCreditMonth.addEventListener("click", () => {
    state.creditViewMonth = shiftMonth(state.creditViewMonth, -1);
    renderCreditCards();
  });

  elements.nextCreditMonth.addEventListener("click", () => {
    state.creditViewMonth = shiftMonth(state.creditViewMonth, 1);
    renderCreditCards();
  });

  elements.prevWeek.addEventListener("click", () => {
    state.weekStartDate = addDays(state.weekStartDate, -7);
    renderWeeklyBreakdown();
  });

  elements.nextWeek.addEventListener("click", () => {
    state.weekStartDate = addDays(state.weekStartDate, 7);
    renderWeeklyBreakdown();
  });

  elements.prevYear.addEventListener("click", () => {
    state.overviewYear -= 1;
    renderYearlyOverview();
  });

  elements.nextYear.addEventListener("click", () => {
    state.overviewYear += 1;
    renderYearlyOverview();
  });

  elements.form.addEventListener("submit", handleFormSubmit);
  elements.type.addEventListener("change", updateCreditFieldVisibility);
  elements.creditCardForm.addEventListener("submit", handleCreditCardSubmit);
  elements.creditRemainderForm.addEventListener("submit", handleCreditRemainderRuleSubmit);

  elements.cancelEdit.addEventListener("click", () => {
    clearEditMode();
  });
  elements.cancelCreditEdit.addEventListener("click", () => {
    clearCreditCardEdit();
  });

  elements.exportData.addEventListener("click", exportTransactions);

  elements.importTrigger.addEventListener("click", () => {
    elements.importData.click();
  });

  elements.importData.addEventListener("change", importTransactions);
}

function setActiveView(view) {
  const targetView =
    view === "calendar" ||
    view === "overview" ||
    view === "weekly" ||
    view === "monthly" ||
    view === "credit"
      ? view
      : "finance";
  state.activeView = targetView;

  const isFinanceView = targetView === "finance";
  const isCalendarView = targetView === "calendar";
  const isMonthlyView = targetView === "monthly";
  const isCreditView = targetView === "credit";
  const isWeeklyView = targetView === "weekly";
  const isOverviewView = targetView === "overview";

  elements.monthControls.classList.toggle(
    "hidden",
    isOverviewView || isWeeklyView || isMonthlyView || isCreditView,
  );
  elements.summaryGrid.classList.toggle("hidden", !isFinanceView);
  elements.financePanel.classList.toggle("hidden", !isFinanceView);
  elements.calendarShell.classList.toggle("hidden", !isCalendarView);
  elements.monthlyPanel.classList.toggle("hidden", !isMonthlyView);
  elements.creditPanel.classList.toggle("hidden", !isCreditView);
  elements.weeklyPanel.classList.toggle("hidden", !isWeeklyView);
  elements.overviewPanel.classList.toggle("hidden", !isOverviewView);

  elements.tabFinance.classList.toggle("active", isFinanceView);
  elements.tabCalendar.classList.toggle("active", isCalendarView);
  elements.tabMonthly.classList.toggle("active", isMonthlyView);
  elements.tabCredit.classList.toggle("active", isCreditView);
  elements.tabWeekly.classList.toggle("active", isWeeklyView);
  elements.tabOverview.classList.toggle("active", isOverviewView);
  elements.tabFinance.setAttribute("aria-selected", isFinanceView ? "true" : "false");
  elements.tabCalendar.setAttribute("aria-selected", isCalendarView ? "true" : "false");
  elements.tabMonthly.setAttribute("aria-selected", isMonthlyView ? "true" : "false");
  elements.tabCredit.setAttribute("aria-selected", isCreditView ? "true" : "false");
  elements.tabWeekly.setAttribute("aria-selected", isWeeklyView ? "true" : "false");
  elements.tabOverview.setAttribute("aria-selected", isOverviewView ? "true" : "false");

  elements.appLayout.classList.toggle("finance-mode", isFinanceView);
  elements.appLayout.classList.toggle("calendar-mode", isCalendarView);
  elements.appLayout.classList.toggle("monthly-mode", isMonthlyView);
  elements.appLayout.classList.toggle("credit-mode", isCreditView);
  elements.appLayout.classList.toggle("weekly-mode", isWeeklyView);
  elements.appLayout.classList.toggle("overview-mode", isOverviewView);
}

function renderAll() {
  renderMonthLabel();
  renderCalendar();
  renderMonthlySummary();
  renderSelectedDateTransactions();
  renderMonthlyOverview();
  renderCreditCards();
  renderWeeklyBreakdown();
  renderYearlyOverview();
}

function renderWeekdays() {
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  elements.weekdayRow.innerHTML = "";

  weekdays.forEach((weekday) => {
    const cell = document.createElement("div");
    cell.className = "weekday-cell";
    cell.textContent = weekday;
    elements.weekdayRow.append(cell);
  });
}

function renderMonthLabel() {
  const label = state.currentMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  elements.monthLabel.textContent = label;
}

function renderCalendar() {
  elements.calendarGrid.innerHTML = "";

  const year = state.currentMonth.getFullYear();
  const month = state.currentMonth.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInCurrentMonth = new Date(year, month + 1, 0).getDate();
  const monthStartIso = toIsoDate(new Date(year, month, 1));
  const monthEndIso = toIsoDate(new Date(year, month + 1, 0));
  const transactionsByDate = groupByDate(buildOccurrencesInRange(monthStartIso, monthEndIso));

  for (let index = 0; index < firstWeekday; index += 1) {
    const placeholder = document.createElement("div");
    placeholder.className = "day-cell placeholder";
    placeholder.setAttribute("aria-hidden", "true");
    elements.calendarGrid.append(placeholder);
  }

  for (let day = 1; day <= daysInCurrentMonth; day += 1) {
    const date = new Date(year, month, day);
    const isoDate = toIsoDate(date);
    const transactions = transactionsByDate.get(isoDate) || [];
    const income = sumByType(transactions, "income");
    const expense = sumByType(transactions, "expense");

    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "day-cell";
    cell.style.animationDelay = `${((firstWeekday + day - 1) % 7) * 25}ms`;

    if (isoDate === state.selectedDate) {
      cell.classList.add("selected");
    }

    cell.innerHTML = `
      <div class="day-head">
        <span class="day-number">${date.getDate()}</span>
        <span class="tx-count">${transactions.length > 0 ? `${transactions.length} tx` : ""}</span>
      </div>
      <div class="day-totals">
        ${income > 0 ? `<span class="amount-income">+${formatCurrency(income)}</span>` : ""}
        ${expense > 0 ? `<span class="amount-expense">-${formatCurrency(expense)}</span>` : ""}
      </div>
    `;

    cell.addEventListener("click", () => {
      setSelectedDateContext(date);
      clearEditMode();
      renderAll();
    });

    elements.calendarGrid.append(cell);
  }

  const usedCells = firstWeekday + daysInCurrentMonth;
  const trailingPlaceholders = (7 - (usedCells % 7)) % 7;
  for (let index = 0; index < trailingPlaceholders; index += 1) {
    const placeholder = document.createElement("div");
    placeholder.className = "day-cell placeholder";
    placeholder.setAttribute("aria-hidden", "true");
    elements.calendarGrid.append(placeholder);
  }
}

function renderMonthlySummary() {
  const monthStartIso = toIsoDate(startOfMonth(state.currentMonth));
  const monthEndIso = toIsoDate(new Date(state.currentMonth.getFullYear(), state.currentMonth.getMonth() + 1, 0));
  const currentMonthTransactions = buildOccurrencesInRange(monthStartIso, monthEndIso);
  const income = sumByType(currentMonthTransactions, "income");
  const expense = sumByType(currentMonthTransactions, "expense");
  const net = income - expense;

  elements.incomeTotal.textContent = formatCurrency(income);
  elements.expenseTotal.textContent = formatCurrency(expense);
  elements.netTotal.textContent = formatCurrency(net);
  elements.netTotal.style.color = net < 0 ? "var(--expense)" : "var(--accent)";
}

function renderMonthlyOverview() {
  const monthStart = startOfMonth(state.monthlyOverviewMonth);
  const monthEnd = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0);
  state.monthlyOverviewMonth = monthStart;

  const monthStartIso = toIsoDate(monthStart);
  const monthEndIso = toIsoDate(monthEnd);
  const monthlyTransactions = buildOccurrencesInRange(monthStartIso, monthEndIso);

  const income = sumByType(monthlyTransactions, "income");
  const expense = sumByType(monthlyTransactions, "expense");
  const net = income - expense;

  elements.monthlyLabel.textContent = monthStart.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  elements.monthIncomeTotal.textContent = formatCurrency(income);
  elements.monthExpenseTotal.textContent = formatCurrency(expense);
  elements.monthNetTotal.textContent = formatCurrency(net);
  elements.monthNetTotal.style.color = net < 0 ? "var(--expense)" : "var(--accent)";

  renderCategoryBreakdown(
    elements.monthExpenseCategoryList,
    monthlyTransactions.filter((transaction) => transaction.type === "expense"),
  );
  renderCategoryBreakdown(
    elements.monthIncomeCategoryList,
    monthlyTransactions.filter((transaction) => transaction.type === "income"),
  );
  renderMonthlyDailyRollup(monthStart, monthEnd.getDate(), monthlyTransactions);
}

function renderCreditCards() {
  const cycleMonthRef = startOfMonth(state.creditViewMonth);
  state.creditViewMonth = cycleMonthRef;
  const { cycleStart, cycleEnd } = getCreditCycleRange(cycleMonthRef);

  elements.creditMonthLabel.textContent = formatCycleLabel(cycleStart, cycleEnd);

  const extraData = getCreditCardExtraPaymentsForMonth(cycleStart, cycleEnd);
  const {
    byCard,
    total,
    manualTotal,
    sweepTotal,
    sweepWeeks,
  } = extraData;
  const projectedBalances = new Map();
  state.creditCards.forEach((card) => {
    projectedBalances.set(card.id, projectCardBalanceAtCycleStart(card, cycleMonthRef));
  });
  const totalBalance = state.creditCards.reduce(
    (sum, card) => sum + (projectedBalances.get(card.id) || 0),
    0,
  );
  const totalPayment = state.creditCards.reduce(
    (sum, card) => sum + card.monthlyPayment + (byCard.get(card.id) || 0),
    0,
  );
  const weightedApr =
    totalBalance > 0
      ? state.creditCards.reduce(
        (sum, card) => sum + (projectedBalances.get(card.id) || 0) * card.apr,
        0,
      ) / totalBalance
      : 0;

  elements.creditTotalBalance.textContent = formatCurrency(totalBalance);
  elements.creditTotalPayment.textContent = formatCurrency(totalPayment);
  elements.creditWeightedApr.textContent = `${weightedApr.toFixed(2)}%`;
  elements.creditRemainderSummary.textContent =
    state.creditRemainderRule.enabled && sweepTotal > 0
      ? `Weekly sweep applied ${formatCurrency(
        sweepTotal,
      )} across ${sweepWeeks} week(s) this cycle and is projected monthly until payoff.`
      : state.creditRemainderRule.enabled
        ? "Weekly sweep is enabled, but no positive remainder was available in this cycle."
        : "Weekly remainder sweep is disabled.";

  elements.creditCardBody.innerHTML = "";
  if (state.creditCards.length === 0) {
    const row = document.createElement("tr");
    row.innerHTML = `<td colspan="8" class="empty-state">No credit cards added yet.</td>`;
    elements.creditCardBody.append(row);
    return;
  }

  state.creditCards
    .slice()
    .sort((left, right) => left.name.localeCompare(right.name))
    .forEach((card) => {
      const projectedBalance = projectedBalances.get(card.id) || 0;
      const extraPayment = byCard.get(card.id) || 0;
      const monthlyPayment = card.monthlyPayment + extraPayment;
      const payoff = estimatePayoff(card, projectedBalance, cycleMonthRef);
      const payoffText = payoff.never
        ? "Never (increase payment)"
        : `${payoff.months} mo (${payoff.payoffDate})`;

      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${escapeHtml(card.name)}</td>
        <td>${formatCurrency(projectedBalance)}</td>
        <td>${card.apr.toFixed(2)}%</td>
        <td>${formatCurrency(card.monthlyPayment)}</td>
        <td>${formatCurrency(extraPayment)}</td>
        <td>${formatCurrency(monthlyPayment)}</td>
        <td>${payoffText}</td>
        <td>
          <button class="mini-btn credit-edit-btn" type="button">Edit</button>
          <button class="mini-btn credit-delete-btn" type="button">Delete</button>
        </td>
      `;
      row.querySelector(".credit-edit-btn").addEventListener("click", () => {
        setCreditCardEdit(card);
      });
      row.querySelector(".credit-delete-btn").addEventListener("click", () => {
        deleteCreditCard(card.id);
      });
      elements.creditCardBody.append(row);
    });

  if (total > 0) {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><strong>Total Extra (manual + sweep)</strong></td>
      <td></td>
      <td></td>
      <td></td>
      <td><strong>${formatCurrency(total)}</strong></td>
      <td></td>
      <td></td>
      <td></td>
    `;
    elements.creditCardBody.append(row);

    const detailRow = document.createElement("tr");
    detailRow.innerHTML = `
      <td><span class="empty-state">Manual: ${formatCurrency(manualTotal)} | Sweep: ${formatCurrency(
      sweepTotal,
    )}</span></td>
      <td></td>
      <td></td>
      <td></td>
      <td></td>
      <td></td>
      <td></td>
      <td></td>
    `;
    elements.creditCardBody.append(detailRow);
  }
}

function renderWeeklyBreakdown() {
  const weekStart = startOfWeek(state.weekStartDate);
  const weekEnd = addDays(weekStart, 6);
  state.weekStartDate = weekStart;

  const weekStartIso = toIsoDate(weekStart);
  const weekEndIso = toIsoDate(weekEnd);
  const weeklyTransactions = buildOccurrencesInRange(weekStartIso, weekEndIso);

  const income = sumByType(weeklyTransactions, "income");
  const expense = sumByType(weeklyTransactions, "expense");
  const net = income - expense;

  elements.weekLabel.textContent = formatWeekLabel(weekStart, weekEnd);
  elements.weekIncomeTotal.textContent = formatCurrency(income);
  elements.weekExpenseTotal.textContent = formatCurrency(expense);
  elements.weekNetTotal.textContent = formatCurrency(net);
  elements.weekNetTotal.style.color = net < 0 ? "var(--expense)" : "var(--accent)";

  renderCategoryBreakdown(
    elements.weekExpenseCategoryList,
    weeklyTransactions.filter((transaction) => transaction.type === "expense"),
  );
  renderCategoryBreakdown(
    elements.weekIncomeCategoryList,
    weeklyTransactions.filter((transaction) => transaction.type === "income"),
  );
  renderWeeklyDailyRollup(weekStart, weeklyTransactions);
}

function renderYearlyOverview() {
  const year = state.overviewYear;
  const yearStartIso = `${year}-01-01`;
  const yearEndIso = `${year}-12-31`;
  const yearlyTransactions = buildOccurrencesInRange(yearStartIso, yearEndIso, {
    capWeeklyPerYear: true,
  });

  const income = sumByType(yearlyTransactions, "income");
  const expense = sumByType(yearlyTransactions, "expense");
  const net = income - expense;

  elements.overviewYearLabel.textContent = String(year);
  elements.yearIncomeTotal.textContent = formatCurrency(income);
  elements.yearExpenseTotal.textContent = formatCurrency(expense);
  elements.yearNetTotal.textContent = formatCurrency(net);
  elements.yearNetTotal.style.color = net < 0 ? "var(--expense)" : "var(--accent)";

  renderCategoryBreakdown(
    elements.expenseCategoryList,
    yearlyTransactions.filter((transaction) => transaction.type === "expense"),
  );
  renderCategoryBreakdown(
    elements.incomeCategoryList,
    yearlyTransactions.filter((transaction) => transaction.type === "income"),
  );
  renderYearlyMonthlyRollup(year, yearlyTransactions);
}

function renderWeeklyDailyRollup(weekStart, weeklyTransactions) {
  elements.weeklyDailyBody.innerHTML = "";

  const dailyBuckets = Array.from({ length: 7 }, () => []);
  weeklyTransactions.forEach((transaction) => {
    const dayIndex = daysBetween(weekStart, parseIsoDate(transaction.date));
    if (dayIndex >= 0 && dayIndex < 7) {
      dailyBuckets[dayIndex].push(transaction);
    }
  });

  for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
    const dayDate = addDays(weekStart, dayIndex);
    const dayTransactions = dailyBuckets[dayIndex];
    const income = sumByType(dayTransactions, "income");
    const expense = sumByType(dayTransactions, "expense");
    const net = income - expense;

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${dayDate.toLocaleDateString("en-US", { weekday: "short", month: "numeric", day: "numeric" })}</td>
      <td>${formatCurrency(income)}</td>
      <td>${formatCurrency(expense)}</td>
      <td class="${net < 0 ? "net-negative" : "net-positive"}">${formatCurrency(net)}</td>
    `;
    elements.weeklyDailyBody.append(row);
  }
}

function renderMonthlyDailyRollup(monthStart, daysInMonth, monthlyTransactions) {
  elements.monthlyDailyBody.innerHTML = "";

  const dailyBuckets = Array.from({ length: daysInMonth }, () => []);
  monthlyTransactions.forEach((transaction) => {
    const dayIndex = parseIsoDate(transaction.date).getDate() - 1;
    if (dayIndex >= 0 && dayIndex < daysInMonth) {
      dailyBuckets[dayIndex].push(transaction);
    }
  });

  for (let dayIndex = 0; dayIndex < daysInMonth; dayIndex += 1) {
    const dayDate = new Date(monthStart.getFullYear(), monthStart.getMonth(), dayIndex + 1);
    const dayTransactions = dailyBuckets[dayIndex];
    const income = sumByType(dayTransactions, "income");
    const expense = sumByType(dayTransactions, "expense");
    const net = income - expense;

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${dayDate.toLocaleDateString("en-US", { weekday: "short", month: "numeric", day: "numeric" })}</td>
      <td>${formatCurrency(income)}</td>
      <td>${formatCurrency(expense)}</td>
      <td class="${net < 0 ? "net-negative" : "net-positive"}">${formatCurrency(net)}</td>
    `;
    elements.monthlyDailyBody.append(row);
  }
}

function renderSelectedDateTransactions() {
  const selectedDate = parseIsoDate(state.selectedDate);
  elements.selectedDateLabel.textContent = selectedDate.toLocaleDateString("en-US", {
    weekday: "short",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const selectedTransactions = buildOccurrencesInRange(state.selectedDate, state.selectedDate)
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));

  elements.transactionList.innerHTML = "";

  if (selectedTransactions.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No transactions on this date.";
    elements.transactionList.append(empty);
    return;
  }

  selectedTransactions.forEach((transaction) => {
    const node = elements.transactionTemplate.content.firstElementChild.cloneNode(true);
    const title = node.querySelector(".transaction-title");
    const note = node.querySelector(".transaction-note");
    const amount = node.querySelector(".transaction-amount");
    const editButton = node.querySelector(".edit-btn");
    const deleteButton = node.querySelector(".delete-btn");

    const recurrenceSuffix = formatRecurrenceLabel(transaction.recurrence);
    const cardSuffix = transaction.creditCardId
      ? ` -> ${getCreditCardName(transaction.creditCardId)}`
      : "";
    if (transaction.isGeneratedSweep) {
      title.textContent = `Weekly Remainder Sweep${cardSuffix}`;
      note.textContent = transaction.note || "Auto-generated at week end";
      editButton.classList.add("hidden");
      deleteButton.classList.add("hidden");
    } else {
      title.textContent = `${transaction.category} (${transaction.type}${recurrenceSuffix})${cardSuffix}`;
      note.textContent = transaction.note || "No note";
    }
    amount.textContent =
      transaction.type === "income"
        ? `+${formatCurrency(transaction.amount)}`
        : `-${formatCurrency(transaction.amount)}`;
    amount.classList.add(transaction.type === "income" ? "amount-income" : "amount-expense");

    editButton.addEventListener("click", () => {
      setEditMode(transaction.sourceTransaction || transaction);
    });

    deleteButton.addEventListener("click", () => {
      deleteTransaction(transaction.sourceId || transaction.id);
    });

    elements.transactionList.append(node);
  });
}

function handleFormSubmit(event) {
  event.preventDefault();

  const parsedAmount = Number(elements.amount.value);
  if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    window.alert("Amount must be greater than zero.");
    return;
  }

  const record = {
    id: state.editId || createId(),
    date: elements.date.value,
    type: elements.type.value,
    creditCardId: elements.type.value === "expense" ? normalizeCreditCardId(elements.creditCardId.value) : null,
    recurrence: elements.recurrence.value,
    category: elements.category.value.trim(),
    amount: Number(parsedAmount.toFixed(2)),
    note: elements.note.value.trim(),
    createdAt: new Date().toISOString(),
  };

  if (!record.date || !record.category) {
    window.alert("Date and category are required.");
    return;
  }

  if (state.editId) {
    const target = state.transactions.find((transaction) => transaction.id === state.editId);
    if (target) {
      record.createdAt = target.createdAt;
    }
    state.transactions = state.transactions.map((transaction) =>
      transaction.id === state.editId ? record : transaction,
    );
  } else {
    state.transactions.push(record);
  }

  setSelectedDateContext(parseIsoDate(record.date));
  saveTransactions();
  clearEditMode();
  renderAll();
}

function shiftSelectedDate(daysDelta) {
  const selectedDate = parseIsoDate(state.selectedDate);
  const nextDate = addDays(selectedDate, daysDelta);
  setSelectedDateContext(nextDate);
  clearEditMode();
  renderAll();
}

function setSelectedDateContext(date) {
  const selectedDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const isoDate = toIsoDate(selectedDate);
  state.selectedDate = isoDate;
  state.currentMonth = startOfMonth(selectedDate);
  state.monthlyOverviewMonth = startOfMonth(selectedDate);
  state.creditViewMonth = getCycleStartMonthForDate(selectedDate);
  state.weekStartDate = startOfWeek(selectedDate);
  elements.date.value = isoDate;
}

function setEditMode(transaction) {
  state.editId = transaction.id;
  elements.transactionId.value = transaction.id;
  elements.date.value = transaction.date;
  elements.type.value = transaction.type;
  elements.creditCardId.value = normalizeCreditCardId(transaction.creditCardId) || "";
  elements.recurrence.value = transaction.recurrence || "none";
  elements.category.value = transaction.category;
  elements.amount.value = transaction.amount.toFixed(2);
  elements.note.value = transaction.note;
  updateCreditFieldVisibility();
  elements.cancelEdit.classList.remove("hidden");
  elements.form.querySelector("button[type='submit']").textContent = "Update";
}

function clearEditMode() {
  state.editId = null;
  elements.transactionId.value = "";
  elements.form.reset();
  elements.date.value = state.selectedDate;
  elements.type.value = "income";
  elements.creditCardId.value = "";
  elements.recurrence.value = "none";
  updateCreditFieldVisibility();
  elements.cancelEdit.classList.add("hidden");
  elements.form.querySelector("button[type='submit']").textContent = "Save";
}

function handleCreditCardSubmit(event) {
  event.preventDefault();

  const parsedBalance = Number(elements.creditBalance.value);
  const parsedApr = Number(elements.creditApr.value);
  const parsedPayment = Number(elements.creditPayment.value);
  const cardName = elements.creditName.value.trim();

  if (!cardName) {
    window.alert("Card name is required.");
    return;
  }
  if (!Number.isFinite(parsedBalance) || parsedBalance <= 0) {
    window.alert("Balance must be greater than zero.");
    return;
  }
  if (!Number.isFinite(parsedApr) || parsedApr < 0) {
    window.alert("APR must be zero or greater.");
    return;
  }
  if (!Number.isFinite(parsedPayment) || parsedPayment <= 0) {
    window.alert("Monthly payment must be greater than zero.");
    return;
  }

  const card = {
    id: state.creditEditId || createId(),
    name: cardName.slice(0, 40),
    balance: Number(parsedBalance.toFixed(2)),
    apr: Number(parsedApr.toFixed(2)),
    monthlyPayment: Number(parsedPayment.toFixed(2)),
    createdAt: new Date().toISOString(),
  };

  if (state.creditEditId) {
    const target = state.creditCards.find((creditCard) => creditCard.id === state.creditEditId);
    if (target) {
      card.createdAt = target.createdAt;
    }
    state.creditCards = state.creditCards.map((creditCard) =>
      creditCard.id === state.creditEditId ? card : creditCard,
    );
  } else {
    state.creditCards.push(card);
  }

  saveCreditCards();
  renderCreditCardOptions();
  clearCreditCardEdit();
  renderAll();
}

function setCreditCardEdit(creditCard) {
  state.creditEditId = creditCard.id;
  elements.creditEditId.value = creditCard.id;
  elements.creditName.value = creditCard.name;
  elements.creditBalance.value = creditCard.balance.toFixed(2);
  elements.creditApr.value = creditCard.apr.toFixed(2);
  elements.creditPayment.value = creditCard.monthlyPayment.toFixed(2);
  elements.cancelCreditEdit.classList.remove("hidden");
  elements.creditCardForm.querySelector("button[type='submit']").textContent = "Update Card";
}

function clearCreditCardEdit() {
  state.creditEditId = null;
  elements.creditEditId.value = "";
  elements.creditCardForm.reset();
  elements.cancelCreditEdit.classList.add("hidden");
  elements.creditCardForm.querySelector("button[type='submit']").textContent = "Save Card";
}

function handleCreditRemainderRuleSubmit(event) {
  event.preventDefault();

  const enabled = elements.creditRemainderEnabled.checked;
  const percentage = Number(elements.creditRemainderPercent.value);
  const cardId = normalizeCreditCardId(elements.creditRemainderCard.value);

  if (enabled) {
    if (!Number.isFinite(percentage) || percentage <= 0 || percentage > 100) {
      window.alert("Remainder percentage must be greater than 0 and no more than 100.");
      return;
    }
    if (!cardId || !state.creditCards.some((creditCard) => creditCard.id === cardId)) {
      window.alert("Select a valid credit card for the remainder sweep.");
      return;
    }
  }

  state.creditRemainderRule = {
    enabled,
    percentage: enabled ? Number(percentage.toFixed(2)) : 0,
    cardId: enabled ? cardId : null,
  };
  saveCreditRemainderRule();
  renderCreditRemainderRuleForm();
  renderCreditCards();
}

function renderCreditRemainderRuleForm() {
  const rule = state.creditRemainderRule;
  elements.creditRemainderEnabled.checked = rule.enabled;
  elements.creditRemainderPercent.value = rule.percentage > 0 ? rule.percentage.toString() : "0";

  elements.creditRemainderCard.innerHTML = "";
  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "Select a credit card";
  elements.creditRemainderCard.append(defaultOption);

  state.creditCards
    .slice()
    .sort((left, right) => left.name.localeCompare(right.name))
    .forEach((creditCard) => {
      const option = document.createElement("option");
      option.value = creditCard.id;
      option.textContent = creditCard.name;
      elements.creditRemainderCard.append(option);
    });

  if (rule.cardId && state.creditCards.some((creditCard) => creditCard.id === rule.cardId)) {
    elements.creditRemainderCard.value = rule.cardId;
  } else {
    elements.creditRemainderCard.value = "";
  }
}

function deleteCreditCard(id) {
  const target = state.creditCards.find((creditCard) => creditCard.id === id);
  if (!target) {
    return;
  }

  const ok = window.confirm(
    `Delete credit card ${target.name}? Linked transactions will remain but won't be tied to a card.`,
  );
  if (!ok) {
    return;
  }

  state.creditCards = state.creditCards.filter((creditCard) => creditCard.id !== id);
  if (state.creditRemainderRule.cardId === id) {
    state.creditRemainderRule = {
      enabled: false,
      percentage: 0,
      cardId: null,
    };
    saveCreditRemainderRule();
  }
  state.transactions = state.transactions.map((transaction) =>
    transaction.creditCardId === id ? { ...transaction, creditCardId: null } : transaction,
  );
  saveCreditCards();
  saveTransactions();
  renderCreditCardOptions();
  renderCreditRemainderRuleForm();
  clearCreditCardEdit();
  clearEditMode();
  renderAll();
}

function deleteTransaction(id) {
  const target = state.transactions.find((transaction) => transaction.id === id);
  if (!target) {
    return;
  }

  const recurrenceNotice =
    target.recurrence && target.recurrence !== "none"
      ? " This will remove every occurrence in this recurring series."
      : "";
  const ok = window.confirm(
    `Delete ${target.type} transaction for ${formatCurrency(target.amount)} in ${target.category}?${recurrenceNotice}`,
  );
  if (!ok) {
    return;
  }

  state.transactions = state.transactions.filter((transaction) => transaction.id !== id);
  saveTransactions();
  clearEditMode();
  renderAll();
}

function exportTransactions() {
  const payload = {
    version: 3,
    exportedAt: new Date().toISOString(),
    transactions: state.transactions,
    creditCards: state.creditCards,
    creditRemainderRule: state.creditRemainderRule,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `finance-calendar-${toIsoDate(new Date())}.json`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function importTransactions(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const raw = JSON.parse(String(reader.result));
      const rawTransactions = Array.isArray(raw) ? raw : raw.transactions;
      const rawCreditCards = Array.isArray(raw?.creditCards) ? raw.creditCards : [];
      const rawCreditRemainderRule = raw?.creditRemainderRule;
      if (!Array.isArray(rawTransactions)) {
        throw new Error("Invalid import format");
      }

      const normalized = rawTransactions
        .map((transaction) => normalizeTransaction(transaction))
        .filter(Boolean);
      const normalizedCards = rawCreditCards
        .map((creditCard) => normalizeCreditCard(creditCard))
        .filter(Boolean);
      const normalizedRule = normalizeCreditRemainderRule(rawCreditRemainderRule);

      if (normalized.length === 0 && rawTransactions.length > 0) {
        throw new Error("No valid transactions in file");
      }

      const ok = window.confirm(
        "Replace current transactions with imported data? This cannot be undone.",
      );
      if (!ok) {
        elements.importData.value = "";
        return;
      }

      state.transactions = normalized;
      state.creditCards = normalizedCards;
      state.creditRemainderRule = normalizedRule;
      ensureCreditRemainderRuleCardIsValid();
      saveTransactions();
      saveCreditCards();
      saveCreditRemainderRule();
      renderCreditCardOptions();
      renderCreditRemainderRuleForm();
      clearCreditCardEdit();
      clearEditMode();
      renderAll();
      elements.importData.value = "";
    } catch (error) {
      window.alert(`Import failed: ${error.message}`);
      elements.importData.value = "";
    }
  };
  reader.readAsText(file);
}

function loadTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      state.transactions = [];
      return;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      state.transactions = [];
      return;
    }
    state.transactions = parsed.map((transaction) => normalizeTransaction(transaction)).filter(Boolean);
  } catch {
    state.transactions = [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.transactions));
}

function loadCreditCards() {
  try {
    const raw = localStorage.getItem(CREDIT_CARD_STORAGE_KEY);
    if (!raw) {
      state.creditCards = [];
      return;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      state.creditCards = [];
      return;
    }
    state.creditCards = parsed.map((creditCard) => normalizeCreditCard(creditCard)).filter(Boolean);
  } catch {
    state.creditCards = [];
  }
}

function saveCreditCards() {
  localStorage.setItem(CREDIT_CARD_STORAGE_KEY, JSON.stringify(state.creditCards));
}

function loadCreditRemainderRule() {
  try {
    const raw = localStorage.getItem(CREDIT_REMAINDER_RULE_STORAGE_KEY);
    if (!raw) {
      state.creditRemainderRule = normalizeCreditRemainderRule(null);
      return;
    }
    const parsed = JSON.parse(raw);
    state.creditRemainderRule = normalizeCreditRemainderRule(parsed);
  } catch {
    state.creditRemainderRule = normalizeCreditRemainderRule(null);
  }
}

function saveCreditRemainderRule() {
  localStorage.setItem(
    CREDIT_REMAINDER_RULE_STORAGE_KEY,
    JSON.stringify(state.creditRemainderRule),
  );
}

function normalizeTransaction(input) {
  if (!input || typeof input !== "object") {
    return null;
  }
  if (input.type !== "income" && input.type !== "expense") {
    return null;
  }

  const amount = Number(input.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return null;
  }

  const date = String(input.date || "");
  const category = String(input.category || "").trim();
  if (!isValidIsoDate(date) || category.length === 0) {
    return null;
  }

  const recurrence = isValidRecurrence(input.recurrence) ? input.recurrence : "none";
  const creditCardId = input.type === "expense" ? normalizeCreditCardId(input.creditCardId) : null;

  return {
    id: String(input.id || createId()),
    date,
    type: input.type,
    creditCardId,
    recurrence,
    category: category.slice(0, 40),
    amount: Number(amount.toFixed(2)),
    note: String(input.note || "").slice(0, 120),
    createdAt: isIsoDateTime(input.createdAt) ? input.createdAt : new Date().toISOString(),
  };
}

function normalizeCreditCard(input) {
  if (!input || typeof input !== "object") {
    return null;
  }

  const name = String(input.name || "").trim();
  const balance = Number(input.balance);
  const apr = Number(input.apr);
  const monthlyPayment = Number(input.monthlyPayment);

  if (!name) {
    return null;
  }
  if (!Number.isFinite(balance) || balance < 0) {
    return null;
  }
  if (!Number.isFinite(apr) || apr < 0) {
    return null;
  }
  if (!Number.isFinite(monthlyPayment) || monthlyPayment <= 0) {
    return null;
  }

  return {
    id: String(input.id || createId()),
    name: name.slice(0, 40),
    balance: Number(balance.toFixed(2)),
    apr: Number(apr.toFixed(2)),
    monthlyPayment: Number(monthlyPayment.toFixed(2)),
    createdAt: isIsoDateTime(input.createdAt) ? input.createdAt : new Date().toISOString(),
  };
}

function normalizeCreditRemainderRule(input) {
  const base = {
    enabled: false,
    percentage: 0,
    cardId: null,
  };
  if (!input || typeof input !== "object") {
    return base;
  }

  const enabled = Boolean(input.enabled);
  const percentageRaw = Number(input.percentage);
  const percentage =
    Number.isFinite(percentageRaw) && percentageRaw > 0 && percentageRaw <= 100
      ? Number(percentageRaw.toFixed(2))
      : 0;
  const cardId = normalizeCreditCardId(input.cardId);

  if (!enabled || percentage === 0 || !cardId) {
    return base;
  }

  return {
    enabled: true,
    percentage,
    cardId,
  };
}

function ensureCreditRemainderRuleCardIsValid() {
  const rule = state.creditRemainderRule;
  if (!rule.enabled) {
    return false;
  }
  const hasCard = state.creditCards.some((creditCard) => creditCard.id === rule.cardId);
  if (!hasCard) {
    state.creditRemainderRule = {
      enabled: false,
      percentage: 0,
      cardId: null,
    };
    return true;
  }
  return false;
}

function renderCreditCardOptions() {
  if (ensureCreditRemainderRuleCardIsValid()) {
    saveCreditRemainderRule();
  }
  const previousValue = elements.creditCardId.value;
  elements.creditCardId.innerHTML = "";

  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "Not a credit card payment";
  elements.creditCardId.append(defaultOption);

  state.creditCards
    .slice()
    .sort((left, right) => left.name.localeCompare(right.name))
    .forEach((creditCard) => {
      const option = document.createElement("option");
      option.value = creditCard.id;
      option.textContent = creditCard.name;
      elements.creditCardId.append(option);
    });

  if (previousValue && state.creditCards.some((creditCard) => creditCard.id === previousValue)) {
    elements.creditCardId.value = previousValue;
  } else {
    elements.creditCardId.value = "";
  }

  renderCreditRemainderRuleForm();
}

function updateCreditFieldVisibility() {
  const isExpense = elements.type.value === "expense";
  elements.creditCardField.classList.toggle("hidden", !isExpense);
  if (!isExpense) {
    elements.creditCardId.value = "";
  }
}

function groupByDate(transactions) {
  const map = new Map();
  transactions.forEach((transaction) => {
    const items = map.get(transaction.date) || [];
    items.push(transaction);
    map.set(transaction.date, items);
  });
  return map;
}

function sumByType(transactions, type) {
  return transactions
    .filter((transaction) => transaction.type === type)
    .reduce((total, transaction) => total + transaction.amount, 0);
}

function renderCategoryBreakdown(listElement, transactions) {
  listElement.innerHTML = "";

  const categories = aggregateByCategory(transactions);
  if (categories.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = "No transactions in this period.";
    listElement.append(empty);
    return;
  }

  categories.forEach((category) => {
    const row = document.createElement("li");
    row.className = "overview-list-row";
    const name = document.createElement("p");
    name.textContent = category.name;
    const total = document.createElement("p");
    total.textContent = formatCurrency(category.total);
    row.append(name, total);
    listElement.append(row);
  });
}

function renderYearlyMonthlyRollup(year, yearlyTransactions) {
  elements.overviewMonthlyBody.innerHTML = "";

  const monthlyBuckets = Array.from({ length: 12 }, () => []);
  yearlyTransactions.forEach((transaction) => {
    const date = parseIsoDate(transaction.date);
    if (date.getFullYear() === year) {
      monthlyBuckets[date.getMonth()].push(transaction);
    }
  });

  for (let monthIndex = 0; monthIndex < 12; monthIndex += 1) {
    const monthTransactions = monthlyBuckets[monthIndex];
    const income = sumByType(monthTransactions, "income");
    const expense = sumByType(monthTransactions, "expense");
    const net = income - expense;
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${new Date(year, monthIndex, 1).toLocaleDateString("en-US", { month: "short" })}</td>
      <td>${formatCurrency(income)}</td>
      <td>${formatCurrency(expense)}</td>
      <td class="${net < 0 ? "net-negative" : "net-positive"}">${formatCurrency(net)}</td>
    `;
    elements.overviewMonthlyBody.append(row);
  }
}

function aggregateByCategory(transactions) {
  const totals = new Map();
  transactions.forEach((transaction) => {
    const current = totals.get(transaction.category) || 0;
    totals.set(transaction.category, current + transaction.amount);
  });

  return Array.from(totals.entries())
    .map(([name, total]) => ({ name, total }))
    .sort((left, right) => right.total - left.total);
}

function getCreditCardExtraPaymentsForMonth(monthStart, monthEnd) {
  const monthTransactions = buildOccurrencesInRange(toIsoDate(monthStart), toIsoDate(monthEnd), {
    includeSweepEntries: false,
  }).filter((transaction) => transaction.type === "expense" && transaction.creditCardId);
  const manualByCard = new Map();
  monthTransactions.forEach((transaction) => {
    const current = manualByCard.get(transaction.creditCardId) || 0;
    manualByCard.set(transaction.creditCardId, current + transaction.amount);
  });
  const sweepData = calculateWeeklyRemainderSweepForMonth(monthStart, monthEnd);
  const byCard = new Map(manualByCard);
  sweepData.byCard.forEach((amount, cardId) => {
    const current = byCard.get(cardId) || 0;
    byCard.set(cardId, Number((current + amount).toFixed(2)));
  });

  const manualTotal = monthTransactions.reduce((sum, transaction) => sum + transaction.amount, 0);
  const total = Number((manualTotal + sweepData.total).toFixed(2));

  return {
    byCard,
    manualByCard,
    sweepByCard: sweepData.byCard,
    total,
    manualTotal: Number(manualTotal.toFixed(2)),
    sweepTotal: sweepData.total,
    sweepWeeks: sweepData.weeksApplied,
  };
}

function calculateWeeklyRemainderSweepForMonth(monthStart, monthEnd) {
  const sweepEntries = buildSweepEntriesInRange(monthStart, monthEnd);
  const byCard = new Map();
  let total = 0;
  sweepEntries.forEach((entry) => {
    if (!entry.creditCardId) {
      return;
    }
    const current = byCard.get(entry.creditCardId) || 0;
    byCard.set(entry.creditCardId, Number((current + entry.amount).toFixed(2)));
    total = Number((total + entry.amount).toFixed(2));
  });

  return {
    byCard,
    total,
    weeksApplied: sweepEntries.length,
  };
}

function buildSweepEntriesInRange(rangeStart, rangeEnd) {
  const rule = state.creditRemainderRule;
  if (!rule.enabled || !rule.cardId || rule.percentage <= 0) {
    return [];
  }
  if (!state.creditCards.some((creditCard) => creditCard.id === rule.cardId)) {
    return [];
  }

  const entries = [];
  let weekEnd = addDays(startOfWeek(rangeStart), 6);
  while (weekEnd < rangeStart) {
    weekEnd = addDays(weekEnd, 7);
  }

  while (weekEnd <= rangeEnd) {
    const weekStart = addDays(weekEnd, -6);
    const weeklyTransactions = buildOccurrencesInRange(toIsoDate(weekStart), toIsoDate(weekEnd), {
      includeSweepEntries: false,
    });
    const weeklyIncome = sumByType(weeklyTransactions, "income");
    const weeklyExpense = sumByType(weeklyTransactions, "expense");
    const weeklyRemainder = weeklyIncome - weeklyExpense;

    if (weeklyRemainder > 0) {
      const allocation = Number(((weeklyRemainder * rule.percentage) / 100).toFixed(2));
      if (allocation > 0) {
        entries.push(createSweepTransaction(rule.cardId, weekEnd, allocation, rule.percentage));
      }
    }

    weekEnd = addDays(weekEnd, 7);
  }

  return entries;
}

function createSweepTransaction(cardId, weekEndDate, amount, percentage) {
  const isoDate = toIsoDate(weekEndDate);
  const createdAt = new Date(
    Date.UTC(weekEndDate.getFullYear(), weekEndDate.getMonth(), weekEndDate.getDate(), 23, 59, 59),
  ).toISOString();
  return {
    id: `sweep-${cardId}-${isoDate}`,
    sourceId: `sweep-${cardId}-${isoDate}`,
    date: isoDate,
    type: "expense",
    creditCardId: cardId,
    recurrence: "none",
    category: "Credit Card Sweep",
    amount: Number(amount.toFixed(2)),
    note: `Auto sweep ${Number(percentage).toFixed(2)}% of weekly remainder`,
    createdAt,
    isGeneratedSweep: true,
  };
}

function estimatePayoff(card, startingBalance, startMonth) {
  if (startingBalance <= 0) {
    return {
      never: false,
      months: 0,
      payoffDate: startMonth.toLocaleDateString("en-US", { month: "short", year: "numeric" }),
    };
  }

  let currentBalance = startingBalance;
  let monthCursor = startOfMonth(startMonth);
  let months = 0;
  const maxMonths = 1200;

  while (currentBalance > 0 && months < maxMonths) {
    const previousBalance = currentBalance;
    const projected = projectCardCycle(card, monthCursor, currentBalance);
    currentBalance = projected.nextBalance;
    monthCursor = shiftMonth(monthCursor, 1);
    months += 1;

    if (projected.paymentUsed <= 0 || currentBalance >= previousBalance) {
      return { never: true };
    }
  }

  if (months >= maxMonths) {
    return { never: true };
  }

  return {
    never: false,
    months,
    payoffDate: formatCycleMonth(monthCursor),
  };
}

function projectCardBalanceAtCycleStart(card, targetCycleMonth) {
  const baselineCycleMonth = getCycleStartMonthForDate(new Date());
  const target = startOfMonth(targetCycleMonth);
  if (target <= baselineCycleMonth) {
    return card.balance;
  }

  let balance = card.balance;
  let monthCursor = baselineCycleMonth;
  while (monthCursor < target && balance > 0) {
    const projected = projectCardCycle(card, monthCursor, balance);
    balance = projected.nextBalance;
    monthCursor = shiftMonth(monthCursor, 1);
  }
  return Number(balance.toFixed(2));
}

function projectCardCycle(card, cycleMonthRef, balanceAtStart) {
  const { cycleStart, cycleEnd } = getCreditCycleRange(cycleMonthRef);
  const extraData = getCreditCardExtraPaymentsForMonth(cycleStart, cycleEnd);
  const extraPayment = extraData.byCard.get(card.id) || 0;
  const paymentUsed = Number((card.monthlyPayment + extraPayment).toFixed(2));
  const nextBalance = applyCardPaymentCycle(balanceAtStart, card.apr, paymentUsed);
  return {
    paymentUsed,
    nextBalance,
  };
}

function applyCardPaymentCycle(balance, apr, payment) {
  if (balance <= 0) {
    return 0;
  }
  const monthlyRate = apr / 100 / 12;
  let nextBalance = balance + balance * monthlyRate - payment;
  if (!Number.isFinite(nextBalance)) {
    return balance;
  }
  if (nextBalance < 0) {
    nextBalance = 0;
  }
  return Number(nextBalance.toFixed(2));
}

function normalizeCreditCardId(value) {
  if (!value) {
    return null;
  }
  const id = String(value).trim();
  return id.length > 0 ? id : null;
}

function getCreditCardName(creditCardId) {
  const card = state.creditCards.find((creditCard) => creditCard.id === creditCardId);
  return card ? card.name : "Unknown Card";
}

function buildOccurrencesInRange(rangeStartIso, rangeEndIso, options = {}) {
  const rangeStart = parseIsoDate(rangeStartIso);
  const rangeEnd = parseIsoDate(rangeEndIso);
  const results = [];

  state.transactions.forEach((transaction) => {
    const occurrences = expandTransactionInRange(transaction, rangeStart, rangeEnd, options);
    occurrences.forEach((occurrence) => {
      results.push(occurrence);
    });
  });

  if (options.includeSweepEntries !== false) {
    const sweepEntries = buildSweepEntriesInRange(rangeStart, rangeEnd);
    sweepEntries.forEach((entry) => {
      results.push(entry);
    });
  }

  return results;
}

function expandTransactionInRange(transaction, rangeStart, rangeEnd, options = {}) {
  const frequency = transaction.recurrence || "none";
  const startDate = parseIsoDate(transaction.date);
  const occurrences = [];

  if (startDate > rangeEnd) {
    return occurrences;
  }

  if (frequency === "none") {
    if (startDate >= rangeStart && startDate <= rangeEnd) {
      occurrences.push(buildOccurrence(transaction, transaction.date));
    }
    return occurrences;
  }

  if (frequency === "weekly") {
    let cursor = startDate;
    if (cursor < rangeStart) {
      const diffInDays = daysBetween(cursor, rangeStart);
      const weeksToSkip = Math.ceil(diffInDays / 7);
      cursor = addDays(cursor, weeksToSkip * 7);
    }

    const yearlyCounts = new Map();
    while (cursor <= rangeEnd) {
      const year = cursor.getFullYear();
      const currentYearCount = yearlyCounts.get(year) || 0;
      const capReached = options.capWeeklyPerYear && currentYearCount >= 52;
      if (!capReached) {
        occurrences.push(buildOccurrence(transaction, toIsoDate(cursor)));
        yearlyCounts.set(year, currentYearCount + 1);
      }
      cursor = addDays(cursor, 7);
    }
    return occurrences;
  }

  let monthOffset = 0;
  const firstMonthInRange = new Date(rangeStart.getFullYear(), rangeStart.getMonth(), 1);
  const firstMonthAtStart = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
  if (firstMonthAtStart < firstMonthInRange) {
    monthOffset = monthsBetween(firstMonthAtStart, firstMonthInRange);
  }

  let cursor = addMonthsClamped(startDate, monthOffset);
  while (cursor < rangeStart) {
    monthOffset += 1;
    cursor = addMonthsClamped(startDate, monthOffset);
  }

  while (cursor <= rangeEnd) {
    occurrences.push(buildOccurrence(transaction, toIsoDate(cursor)));
    monthOffset += 1;
    cursor = addMonthsClamped(startDate, monthOffset);
  }

  return occurrences;
}

function buildOccurrence(transaction, occurrenceDate) {
  return {
    ...transaction,
    date: occurrenceDate,
    sourceId: transaction.id,
    sourceTransaction: transaction,
  };
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

function shiftMonth(date, delta) {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1);
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function getCycleStartMonthForDate(date) {
  const monthStart = startOfMonth(date);
  if (date.getDate() >= CREDIT_BILLING_DAY) {
    return monthStart;
  }
  return shiftMonth(monthStart, -1);
}

function getCreditCycleRange(cycleMonthRef) {
  const cycleMonth = startOfMonth(cycleMonthRef);
  const cycleStart = new Date(cycleMonth.getFullYear(), cycleMonth.getMonth(), CREDIT_BILLING_DAY);
  const nextCycleStart = new Date(
    cycleMonth.getFullYear(),
    cycleMonth.getMonth() + 1,
    CREDIT_BILLING_DAY,
  );
  const cycleEnd = addDays(nextCycleStart, -1);
  return { cycleStart, cycleEnd };
}

function startOfWeek(date) {
  const weekStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  return new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate());
}

function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function daysBetween(start, end) {
  const millisPerDay = 24 * 60 * 60 * 1000;
  const startUtc = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const endUtc = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  return Math.floor((endUtc - startUtc) / millisPerDay);
}

function addMonthsClamped(date, monthsToAdd) {
  const firstOfTargetMonth = new Date(date.getFullYear(), date.getMonth() + monthsToAdd, 1);
  const daysInTargetMonth = new Date(
    firstOfTargetMonth.getFullYear(),
    firstOfTargetMonth.getMonth() + 1,
    0,
  ).getDate();
  const targetDay = Math.min(date.getDate(), daysInTargetMonth);
  return new Date(firstOfTargetMonth.getFullYear(), firstOfTargetMonth.getMonth(), targetDay);
}

function monthsBetween(startMonth, endMonth) {
  return (
    (endMonth.getFullYear() - startMonth.getFullYear()) * 12 +
    (endMonth.getMonth() - startMonth.getMonth())
  );
}

function toIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseIsoDate(isoDate) {
  const [year, month, day] = isoDate.split("-").map((part) => Number(part));
  return new Date(year, month - 1, day);
}

function isValidIsoDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function isIsoDateTime(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value);
}

function isValidRecurrence(value) {
  return value === "none" || value === "weekly" || value === "monthly";
}

function formatRecurrenceLabel(recurrence) {
  if (!isValidRecurrence(recurrence) || recurrence === "none") {
    return "";
  }
  return `, ${recurrence}`;
}

function formatWeekLabel(weekStart, weekEnd) {
  const startOptions = { month: "short", day: "numeric" };
  const endOptions = { month: "short", day: "numeric", year: "numeric" };

  if (weekStart.getFullYear() !== weekEnd.getFullYear()) {
    startOptions.year = "numeric";
  }

  const startLabel = weekStart.toLocaleDateString("en-US", startOptions);
  const endLabel = weekEnd.toLocaleDateString("en-US", endOptions);
  return `${startLabel} - ${endLabel}`;
}

function formatCycleMonth(cycleMonthRef) {
  return startOfMonth(cycleMonthRef).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

function formatCycleLabel(cycleStart, cycleEnd) {
  const startLabel = cycleStart.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const endLabel = cycleEnd.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return `${startLabel} - ${endLabel}`;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
