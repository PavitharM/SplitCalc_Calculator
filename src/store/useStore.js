import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { generateSettlement } from '../utils/calculations';

const useStore = create(
  persist(
    (set, get) => ({
      friends: [],
      transactions: [],
      deletedTransaction: null, // For undo functionality

      // Friends Actions
      addFriend: (name) =>
        set((state) => ({ friends: [...state.friends, { id: crypto.randomUUID(), name }] })),
      editFriend: (id, name) =>
        set((state) => ({
          friends: state.friends.map((f) => (f.id === id ? { ...f, name } : f)),
        })),
      deleteFriend: (id) =>
        set((state) => ({
          friends: state.friends.filter((f) => f.id !== id),
        })),

      // Transactions Actions
      addTransaction: (transaction) =>
        set((state) => {
          const newTx = { id: crypto.randomUUID(), ...transaction };
          return { transactions: [...state.transactions, newTx] };
        }),

      editTransaction: (id, updatedTx) =>
        set((state) => ({
          transactions: state.transactions.map((tx) =>
            tx.id === id ? { ...tx, ...updatedTx } : tx
          ),
        })),

      deleteTransaction: (id) =>
        set((state) => ({
          transactions: state.transactions.map((tx) =>
            tx.id === id ? { ...tx, isCancelled: !tx.isCancelled } : tx
          ),
        })),

      resetData: () => set({ transactions: [], deletedTransaction: null }),

      // Derived state getters
      getSettlements: () => {
        const { friends, transactions } = get();
        return generateSettlement(friends, transactions);
      },
    }),
    {
      name: 'group-expense-simple',
    }
  )
);

export default useStore;
