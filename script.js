/*

Connor Smith - Budget Planner JS

*/

// 2D array of categories - each category is [id, name, group]
// We are using const keyword here because the list of categories never changes
const categories = [
    ["housing", "Housing", "needs"],
    ["groceries", "Groceries", "needs"],
    ["transport", "Transport", "needs"],
    ["utilities", "Utilities and phone", "needs"],
    ["eating-out", "Eating out", "wants"],
    ["subscriptions", "Subscriptions", "wants"],
    ["shopping", "Shopping and fun", "wants"],
    ["savings", "Monthly savings", "savings"]
];

// Target percentages of income for the 50/30/20 rule
const needsTarget = 50;
const wantsTarget = 30;
const savingsTarget = 20;

// 2D array to store expenses - each expense is [categoryId, amount, note]
// We are using let keyword here because the array changes
let expenses = [];

// Get DOM elements
const expenseCategory = document.getElementById('expense-category');
const expenseAmount = document.getElementById('expense-amount');
const expenseNote = document.getElementById('expense-note');
const expenseList = document.getElementById('expense-list');
const spendingSummary = document.getElementById('spending-summary');

// Function to get a number from an input field (returns 0 if it is empty or invalid)
// this is a fruitful function that returns the number
function getNumber(id) {
    const value = parseFloat(document.getElementById(id).value);

    if (isNaN(value) || value < 0) {
        return 0;
    }
    return value;
}

// Function to format a number as money, like $12.50
function formatMoney(amount) {
    return "$" + amount.toFixed(2);
}

// Function to find the name of a category from its id
function getCategoryName(categoryId) {
    for (let i = 0; i < categories.length; i++) {
        if (categories[i][0] === categoryId) {
            return categories[i][1];
        }
    }
    return categoryId;
}

// Function to add up the planned amounts for a group (needs, wants, or savings)
function getPlannedTotal(group) {
    let total = 0;

    for (let i = 0; i < categories.length; i++) {
        if (categories[i][2] === group) {
            total += getNumber(categories[i][0]);
        }
    }
    return total;
}

// Function to add up everything spent in one category
function getSpent(categoryId) {
    let total = 0;

    for (let i = 0; i < expenses.length; i++) {
        if (expenses[i][0] === categoryId) {
            total += expenses[i][1];
        }
    }
    return total;
}

// Function to compare a planned group total to its target
// Needs and wants should stay under the target, savings should reach it
function describeGroup(name, planned, income, target, isSavings) {
    const targetAmount = income * target / 100;
    const percent = (planned / income * 100).toFixed(0);
    let status = "";

    if (isSavings) {
        if (planned >= targetAmount) {
            status = "meets your target";
        } else {
            status = formatMoney(targetAmount - planned) + " short of your target";
        }
    } else {
        if (planned <= targetAmount) {
            status = "within your target";
        } else {
            status = formatMoney(planned - targetAmount) + " over your target";
        }
    }

    return `${name}: ${formatMoney(planned)} planned (${percent}% of income, target ${target}%) - ${status}`;
}

// Function to calculate the budget based on the income and planned amounts
function calculateBudget() {
    const income = getNumber("income");
    const resultElement = document.getElementById("budget-result");
    const assessmentElement = document.getElementById("budget-assessment");

    // Validate that an income was entered
    if (income === 0) {
        resultElement.textContent = "Please enter your monthly income first.";
        assessmentElement.textContent = "";
        return;
    }

    const needs = getPlannedTotal("needs");
    const wants = getPlannedTotal("wants");
    const savings = getPlannedTotal("savings");
    const leftOver = income - needs - wants - savings;

    resultElement.innerHTML = `Income: ${formatMoney(income)}<br>` +
        `${describeGroup("Needs", needs, income, needsTarget, false)}<br>` +
        `${describeGroup("Wants", wants, income, wantsTarget, false)}<br>` +
        `${describeGroup("Savings", savings, income, savingsTarget, true)}`;

    // Update the assessment display with text and color
    if (leftOver >= 0) {
        assessmentElement.textContent = `Budget Assessment: ${formatMoney(leftOver)} of your income is still unplanned`;
        assessmentElement.style.color = "#1e8449"; // Green
    } else {
        assessmentElement.textContent = `Budget Assessment: your plan is ${formatMoney(-leftOver)} over your income`;
        assessmentElement.style.color = "#c0392b"; // Red
    }
    assessmentElement.style.fontWeight = "bold";

    updateSpendingSummary();
}

// Function to clear the income, planned amounts, and budget results
function clearBudget() {
    document.getElementById("income").value = "";

    for (let i = 0; i < categories.length; i++) {
        document.getElementById(categories[i][0]).value = "";
    }

    document.getElementById("budget-result").textContent = "";
    document.getElementById("budget-assessment").textContent = "";
    updateSpendingSummary();
}

// Function to add an expense
function addExpense() {
    const categoryId = expenseCategory.value;
    const amount = parseFloat(expenseAmount.value);
    const note = expenseNote.value.trim();

    if (isNaN(amount) || amount <= 0) {
        alert('Please enter an amount greater than 0!');
        return;
    }

    // Create expense array [categoryId, amount, note]
    const expense = [categoryId, amount, note];

    expenses.push(expense);
    updateExpenseDisplay();
    clearExpenseInputs();
}

// Function to handle keypress (for Enter key)
function handleKeyPress(event) {
    if (event.key === 'Enter') {
        addExpense();
    }
}

// Assign the onkeydown property directly
expenseAmount.onkeydown = handleKeyPress;
expenseNote.onkeydown = handleKeyPress;

// Function to clear the expense input fields
function clearExpenseInputs() {
    expenseAmount.value = '';
    expenseNote.value = '';
    expenseAmount.focus();
}

// Function to update the expense display
function updateExpenseDisplay() {
    // Clear current expense list
    expenseList.innerHTML = '';

    if (expenses.length === 0) {
        const emptyMessage = document.createElement('li');
        emptyMessage.className = 'empty-message';
        emptyMessage.textContent = 'No expenses logged yet.';
        expenseList.appendChild(emptyMessage);
    }

    // Add each expense item using for loop (newest expense first)
    for (let i = expenses.length - 1; i >= 0; i--) {
        const expense = expenses[i];
        const categoryId = expense[0];
        const amount = expense[1];
        const note = expense[2];

        const listItem = document.createElement('li');
        listItem.className = 'expense-item';

        // Create expense details container
        const expenseDetails = document.createElement('div');
        expenseDetails.className = 'expense-details';

        // Create expense text element with the category and amount
        const expenseText = document.createElement('span');
        expenseText.className = 'expense-text';
        expenseText.textContent = `${getCategoryName(categoryId)} - ${formatMoney(amount)}`;

        // Create note text
        const noteText = document.createElement('span');
        noteText.className = 'expense-note';
        noteText.textContent = note;

        // Create delete button with onclick attribute
        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Delete';
        deleteButton.className = 'delete-button';
        deleteButton.setAttribute('onclick', `deleteExpense(${i})`);

        // Append elements to containers
        expenseDetails.appendChild(expenseText);
        if (note !== '') {
            expenseDetails.appendChild(noteText);
        }

        listItem.appendChild(expenseDetails);
        listItem.appendChild(deleteButton);

        // Append list item to expense list
        expenseList.appendChild(listItem);
    }

    updateSpendingSummary();
}

// Function to delete a specific expense
function deleteExpense(index) {
    expenses.splice(index, 1);
    updateExpenseDisplay();
}

// Function to clear all expenses
function clearExpenses() {
    expenses = [];
    updateExpenseDisplay();
}

// Function to show what has been spent in each category compared to the plan
// Savings are left out because they are not spending
function updateSpendingSummary() {
    spendingSummary.innerHTML = '';

    let totalSpent = 0;
    let totalPlanned = 0;

    for (let i = 0; i < categories.length; i++) {
        const categoryId = categories[i][0];
        const name = categories[i][1];
        const group = categories[i][2];

        if (group !== "savings") {
            const planned = getNumber(categoryId);
            const spent = getSpent(categoryId);
            totalPlanned += planned;
            totalSpent += spent;

            // Only show categories that have a plan or some spending
            if (planned > 0 || spent > 0) {
                const listItem = document.createElement('li');

                if (planned === 0) {
                    listItem.textContent = `${name}: ${formatMoney(spent)} spent (nothing planned)`;
                    listItem.className = 'over';
                } else if (spent > planned) {
                    listItem.textContent = `${name}: ${formatMoney(spent)} spent of ${formatMoney(planned)} planned (${formatMoney(spent - planned)} over)`;
                    listItem.className = 'over';
                } else {
                    listItem.textContent = `${name}: ${formatMoney(spent)} spent of ${formatMoney(planned)} planned (${formatMoney(planned - spent)} left)`;
                }

                spendingSummary.appendChild(listItem);
            }
        }
    }

    const totalElement = document.getElementById('total-spent');

    if (totalPlanned === 0) {
        totalElement.textContent = `Total spent: ${formatMoney(totalSpent)}`;
    } else if (totalSpent > totalPlanned) {
        totalElement.textContent = `Total spent: ${formatMoney(totalSpent)} (${formatMoney(totalSpent - totalPlanned)} over your planned ${formatMoney(totalPlanned)})`;
    } else {
        totalElement.textContent = `Total spent: ${formatMoney(totalSpent)} (${formatMoney(totalPlanned - totalSpent)} left of your planned ${formatMoney(totalPlanned)})`;
    }
}

// Function to calculate how much to save each month for a savings goal
function calculateGoal() {
    const goal = getNumber("goal-amount");
    const months = parseInt(document.getElementById("goal-months").value);
    const resultElement = document.getElementById("goal-result");

    // Validate the inputs
    if (goal === 0 || isNaN(months) || months <= 0) {
        resultElement.textContent = "Please enter a goal amount and a number of months.";
        return;
    }

    const neededPerMonth = goal / months;
    const plannedSavings = getNumber("savings");
    let message = `To reach ${formatMoney(goal)} in ${months} month(s), you need to save ${formatMoney(neededPerMonth)} a month. `;

    if (plannedSavings >= neededPerMonth) {
        message += `Your planned savings of ${formatMoney(plannedSavings)} covers it.`;
    } else {
        message += `You plan to save ${formatMoney(plannedSavings)}, which is ${formatMoney(neededPerMonth - plannedSavings)} short.`;
    }

    resultElement.textContent = message;
}

// Function to clear the savings goal
function clearGoal() {
    document.getElementById("goal-amount").value = "";
    document.getElementById("goal-months").value = "";
    document.getElementById("goal-result").textContent = "";
}

// Initial update of expense display
updateExpenseDisplay();
