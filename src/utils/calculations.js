export const calculateWallet = (transactions) => {
  let totalInvested = 0;
  let totalExpenses = 0;

  transactions.forEach((tx) => {
    if (tx.isCancelled) return;
    if (tx.type === 'add_money') {
      totalInvested += tx.amount;
    } else if (tx.type === 'expense') {
      totalExpenses += tx.amount;
    }
  });

  return {
    totalInvested,
    totalExpenses,
    remainingCash: totalInvested - totalExpenses,
  };
};

export const calculateFriendBalance = (friendId, transactions) => {
  let invested = 0;
  let moneyPaid = 0; // Paid for shared expenses
  let personalExpense = 0;
  let sharedExpenseShare = 0;
  let settlementsReceived = 0;
  let settlementsPaid = 0;

  transactions.forEach((tx) => {
    if (tx.isCancelled) return;
    if (tx.type === 'add_money' && tx.friendId === friendId) {
      invested += tx.amount;
    }

    if (tx.type === 'expense') {
      if (tx.paidBy === friendId) {
        moneyPaid += tx.amount;
      }

      if (tx.expenseType === 'personal') {
        if (tx.paidBy === friendId) {
          personalExpense += tx.amount;
        }
      } else if (tx.expenseType === 'shared') {
        // Find their share in this transaction
        const theirShare = tx.split?.find((s) => s.friendId === friendId);
        if (theirShare) {
          sharedExpenseShare += theirShare.amount;
        }
      }
    }

    if (tx.type === 'settlement') {
      if (tx.from === friendId) {
        settlementsPaid += tx.amount;
      }
      if (tx.to === friendId) {
        settlementsReceived += tx.amount;
      }
    }
  });

  const currentBalance = invested + settlementsPaid - personalExpense - sharedExpenseShare - settlementsReceived;

  return {
    invested,
    moneyPaid,
    personalExpense,
    sharedExpenseShare,
    settlementsPaid,
    settlementsReceived,
    currentBalance,
  };
};

// Generates the minimum number of settlements
export const generateSettlement = (friends, transactions) => {
  const balances = friends.map((f) => {
    const { currentBalance } = calculateFriendBalance(f.id, transactions);
    return { ...f, balance: currentBalance };
  });

  const debtors = balances.filter((b) => b.balance < -0.01).sort((a, b) => a.balance - b.balance); // most negative first
  const creditors = balances.filter((b) => b.balance > 0.01).sort((a, b) => b.balance - a.balance); // most positive first

  let settlements = [];
  let i = 0; // debtors index
  let j = 0; // creditors index

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];

    const amount = Math.min(-debtor.balance, creditor.balance);
    
    // Round to 2 decimal places to prevent floating point issues
    const settledAmount = Math.round(amount * 100) / 100;

    if (settledAmount > 0) {
      settlements.push({
        id: crypto.randomUUID(),
        from: debtor.id,
        to: creditor.id,
        amount: settledAmount,
      });
    }

    debtor.balance += amount;
    creditor.balance -= amount;

    if (Math.abs(debtor.balance) < 0.01) i++;
    if (Math.abs(creditor.balance) < 0.01) j++;
  }

  return settlements;
};

export const formatCurrency = (amount, currency = 'LKR') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
  }).format(amount);
};
