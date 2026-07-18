import { useState, useEffect } from 'react';
import useStore from '../store/useStore';
import toast from 'react-hot-toast';
import { 
  FaPlus, FaMinus, FaReceipt, FaMugHot, FaCookieBite, FaEllipsisH, FaPlane
} from 'react-icons/fa';
import { GiBowlOfRice } from 'react-icons/gi';

const CATEGORIES = [
  { id: 'Tea', icon: FaMugHot, color: 'text-orange-500', bg: 'bg-orange-100' },
  { id: 'Rice', icon: GiBowlOfRice, color: 'text-blue-500', bg: 'bg-blue-100' },
  { id: 'Snacks', icon: FaCookieBite, color: 'text-pink-500', bg: 'bg-pink-100' },
  { id: 'Travel', icon: FaPlane, color: 'text-sky-500', bg: 'bg-sky-100' },
  { id: 'Other', icon: FaEllipsisH, color: 'text-gray-500', bg: 'bg-gray-100' },
];

export default function TransactionForm() {
  const { friends, addTransaction } = useStore();

  const [type, setType] = useState('expense'); // 'add_money' | 'expense'
  const [friendId, setFriendId] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');
  
  const [category, setCategory] = useState('Tea');
  const [expenseType, setExpenseType] = useState('shared'); // 'personal' | 'shared'
  const [splitType, setSplitType] = useState('equal'); // 'equal' | 'custom'
  
  const [selectedFriends, setSelectedFriends] = useState([]);
  const [customSplits, setCustomSplits] = useState({});

  useEffect(() => {
    if (friends.length > 0 && !friendId) {
      setFriendId(friends[0].id);
    }
  }, [friends, friendId]);

  useEffect(() => {
    if (type === 'expense' && expenseType === 'shared' && splitType === 'equal') {
      const numPeople = selectedFriends.length;
      if (numPeople > 0 && amount) {
        const val = parseFloat(amount);
        if (!isNaN(val)) {
          const splitAmt = Number((val / numPeople).toFixed(2));
          const splits = {};
          let currentSum = 0;
          selectedFriends.forEach((id, idx) => {
            if (idx === selectedFriends.length - 1) {
              splits[id] = Number((val - currentSum).toFixed(2));
            } else {
              splits[id] = splitAmt;
              currentSum += splitAmt;
            }
          });
          setCustomSplits(splits);
        }
      }
    }
  }, [amount, selectedFriends, splitType, expenseType, type]);

  const handleFriendSelection = (id) => {
    setSelectedFriends((prev) => 
      prev.includes(id) ? prev.filter((fid) => fid !== id) : [...prev, id]
    );
  };

  const handleCustomSplitChange = (id, value) => {
    setCustomSplits((prev) => ({
      ...prev,
      [id]: parseFloat(value) || 0
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    if (!friendId) {
      toast.error('Please select a friend');
      return;
    }

    const txAmount = parseFloat(amount);

    if (type === 'add_money') {
      addTransaction({
        type: 'add_money',
        friendId,
        amount: txAmount,
        date,
        note,
      });
      toast.success('Money added');
    } else {
      if (expenseType === 'shared') {
        if (selectedFriends.length === 0) {
          toast.error('Please select members to split with');
          return;
        }

        const totalSplit = Object.values(customSplits).reduce((sum, val) => sum + val, 0);
        if (Math.abs(totalSplit - txAmount) > 0.1) {
          toast.error(`Total split (${totalSplit}) must match amount (${txAmount})`);
          return;
        }
      }

      let split = [];
      if (expenseType === 'shared') {
        split = selectedFriends.map((id) => ({
          friendId: id,
          amount: customSplits[id] || 0
        }));
      } else {
        split = [{ friendId, amount: txAmount }];
      }

      addTransaction({
        type: 'expense',
        paidBy: friendId,
        amount: txAmount,
        category,
        date,
        note,
        expenseType,
        splitType,
        split,
      });
      toast.success('Expense added');
    }

    setAmount('');
    setNote('');
  };

  if (friends.length === 0) {
    return null;
  }

  const isCustom = splitType === 'custom';

  return (
    <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <div className="flex items-center gap-2 mb-6">
        <FaReceipt className="text-blue-600 text-lg" />
        <h2 className="text-lg font-bold text-gray-900">Add Transaction</h2>
      </div>

      <div className="flex p-1 bg-gray-100 rounded-lg w-full mb-6">
        <button
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${type === 'expense' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          onClick={() => setType('expense')}
        >
          <FaMinus className="inline mr-2 text-xs" />
          Expense
        </button>
        <button
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${type === 'add_money' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          onClick={() => setType('add_money')}
        >
          <FaPlus className="inline mr-2 text-xs" />
          Add Money
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {type === 'expense' ? 'Paid By' : 'Friend'}
            </label>
            <select
              className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={friendId}
              onChange={(e) => setFriendId(e.target.value)}
            >
              {friends.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Note (Optional)</label>
            <input
              type="text"
              placeholder="What was this for?"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {type === 'expense' && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <div className="grid grid-cols-4 md:grid-cols-7 gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`flex flex-col items-center justify-center p-2 rounded-lg border-2 transition-all ${category === cat.id ? 'border-blue-500 bg-blue-50' : 'border-transparent hover:bg-gray-50'}`}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-1 ${cat.bg} ${cat.color}`}>
                      <cat.icon className="w-4 h-4" />
                    </div>
                    <span className="text-[9px] font-medium text-gray-600">{cat.id}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Expense Type</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" className="text-blue-600 focus:ring-blue-500" checked={expenseType === 'shared'} onChange={() => setExpenseType('shared')} />
                  <span className="text-sm">Shared (Group)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" className="text-blue-600 focus:ring-blue-500" checked={expenseType === 'personal'} onChange={() => setExpenseType('personal')} />
                  <span className="text-sm">Personal (Only me)</span>
                </label>
              </div>
            </div>

            {expenseType === 'shared' && (
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700">Split With</label>
                    <button
                      type="button"
                      onClick={() => setSelectedFriends(selectedFriends.length === friends.length ? [] : friends.map(f => f.id))}
                      className="text-xs text-blue-600 font-medium hover:underline"
                    >
                      {selectedFriends.length === friends.length ? 'Clear All' : 'Select All'}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {friends.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => handleFriendSelection(f.id)}
                        className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all border ${selectedFriends.includes(f.id) ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-300'}`}
                      >
                        {f.name}
                      </button>
                    ))}
                  </div>
                </div>

                {selectedFriends.length > 0 && (
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <label className="block text-sm font-medium text-gray-700">Split Method</label>
                      <div className="flex gap-1 bg-gray-200 p-0.5 rounded-md">
                        <button
                          type="button"
                          className={`text-xs font-medium px-2 py-1 rounded ${!isCustom ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}
                          onClick={() => setSplitType('equal')}
                        >
                          Equal
                        </button>
                        <button
                          type="button"
                          className={`text-xs font-medium px-2 py-1 rounded ${isCustom ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}
                          onClick={() => setSplitType('custom')}
                        >
                          Custom
                        </button>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      {selectedFriends.map((id) => {
                        const friend = friends.find(f => f.id === id);
                        return (
                          <div key={id} className="flex items-center justify-between gap-4">
                            <span className="text-sm font-medium text-gray-700 truncate">{friend?.name}</span>
                            <div className="relative w-28 shrink-0">
                              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs">LKR</span>
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                disabled={!isCustom}
                                value={customSplits[id] === undefined ? '' : customSplits[id]}
                                onChange={(e) => handleCustomSplitChange(id, e.target.value)}
                                className="w-full h-8 pl-6 pr-2 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        <button type="submit" className="w-full py-2.5 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors mt-2">
          Save {type === 'expense' ? 'Expense' : 'Money'}
        </button>
      </form>
    </section>
  );
}
