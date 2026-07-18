import { useState } from 'react';
import useStore from '../store/useStore';
import { formatCurrency } from '../utils/calculations';
import { FaTrash, FaUndo, FaList, FaMoneyBillWave } from 'react-icons/fa';
import toast from 'react-hot-toast';

export default function TransactionList() {
  const { transactions, friends, deleteTransaction } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterFriend, setFilterFriend] = useState('');

  const getFriendName = (id) => friends.find((f) => f.id === id)?.name || 'Unknown';

  const handleToggleCancel = (tx) => {
    if (tx.isCancelled) {
      deleteTransaction(tx.id);
      toast.success('Transaction restored');
    } else {
      if (confirm('Cancel this transaction? It will be removed from calculations but kept in history.')) {
        deleteTransaction(tx.id);
        toast.success('Transaction cancelled');
      }
    }
  };

  const filteredTransactions = transactions
    .filter((tx) => {
      // Exclude internal settlement transactions if we are hiding them, but we want to show all.
      if (tx.type === 'settlement') return false; // Usually not shown here or handled separately
      
      const searchStr = searchTerm.toLowerCase();
      const matchesSearch = 
        tx.category?.toLowerCase().includes(searchStr) || 
        tx.note?.toLowerCase().includes(searchStr) ||
        getFriendName(tx.paidBy || tx.friendId).toLowerCase().includes(searchStr);
      
      const matchesFriend = filterFriend 
        ? (tx.paidBy === filterFriend || tx.friendId === filterFriend)
        : true;
        
      return matchesSearch && matchesFriend;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <FaList className="text-blue-600" /> Transactions
        </h2>
      </div>

      {transactions.length > 0 && (
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 h-9 px-3 rounded-md border border-gray-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <select
            value={filterFriend}
            onChange={(e) => setFilterFriend(e.target.value)}
            className="h-9 px-3 rounded-md border border-gray-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="">All Friends</option>
            {friends.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
        </div>
      )}

      {filteredTransactions.length === 0 ? (
        <div className="text-center py-8 text-gray-500 text-sm border-2 border-dashed border-gray-200 rounded-lg">
          No transactions found.
        </div>
      ) : (
        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
          {filteredTransactions.map((tx) => {
            const isMoney = tx.type === 'add_money';
            return (
              <div key={tx.id} className={`flex justify-between items-center p-3 border border-gray-100 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors group ${tx.isCancelled ? 'opacity-50 grayscale' : ''}`}>
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center ${isMoney ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
                    <FaMoneyBillWave className="text-lg" />
                  </div>
                  <div className="min-w-0">
                    <p className={`font-medium text-gray-900 text-sm truncate ${tx.isCancelled ? 'line-through' : ''}`}>
                      {isMoney ? (
                        <span><strong className="font-semibold">{getFriendName(tx.friendId)}</strong> added money</span>
                      ) : (
                        <span><strong className="font-semibold">{getFriendName(tx.paidBy)}</strong> paid for {tx.category}</span>
                      )}
                    </p>
                    <p className="text-xs text-gray-500 truncate flex gap-2">
                      <span>{new Date(tx.date).toLocaleDateString()}</span>
                      {tx.note && <span>• {tx.note}</span>}
                      {tx.isCancelled && <span className="text-red-500 font-semibold">• Cancelled</span>}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 shrink-0 pl-2">
                  <span className={`font-bold text-sm ${tx.isCancelled ? 'line-through text-gray-500' : isMoney ? 'text-green-600' : 'text-gray-900'}`}>
                    {isMoney ? '+' : '-'}{formatCurrency(tx.amount, 'LKR')}
                  </span>
                  
                  <button
                    onClick={() => handleToggleCancel(tx)}
                    className={`p-1.5 rounded transition-opacity ${tx.isCancelled ? 'text-blue-500 hover:bg-blue-50 opacity-100' : 'text-gray-400 hover:text-red-600 hover:bg-red-50 md:opacity-0 md:group-hover:opacity-100'}`}
                    title={tx.isCancelled ? "Restore" : "Cancel Transaction"}
                  >
                    {tx.isCancelled ? <FaUndo className="text-xs" /> : <FaTrash className="text-xs" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
