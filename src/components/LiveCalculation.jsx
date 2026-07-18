import useStore from '../store/useStore';
import { calculateWallet, calculateFriendBalance, formatCurrency } from '../utils/calculations';
import { FaWallet, FaCheckCircle, FaArrowRight } from 'react-icons/fa';

export default function LiveCalculation() {
  const { friends, transactions, getSettlements } = useStore();

  const { totalInvested, totalExpenses, remainingCash } = calculateWallet(transactions);
  const settlements = getSettlements();

  return (
    <section className="space-y-6">
      {/* Wallet Summary */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-6">
          <FaWallet className="text-blue-600" /> Wallet Overview
        </h2>
        
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-xs text-gray-500 font-medium mb-1">Total Invested</p>
            <p className="text-lg font-bold text-gray-900">{formatCurrency(totalInvested, 'LKR')}</p>
          </div>
          <div className="border-l border-r border-gray-100">
            <p className="text-xs text-gray-500 font-medium mb-1">Total Expenses</p>
            <p className="text-lg font-bold text-red-600">{formatCurrency(totalExpenses, 'LKR')}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium mb-1">Remaining</p>
            <p className="text-lg font-bold text-green-600">{formatCurrency(remainingCash, 'LKR')}</p>
          </div>
        </div>
      </div>

      {/* Friend Summary */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Friend Summary</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500">
                <th className="pb-3 font-medium">Name</th>
                <th className="pb-3 font-medium text-right">Invested</th>
                <th className="pb-3 font-medium text-right">Share</th>
                <th className="pb-3 font-medium text-right">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {friends.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-6 text-center text-gray-400">No friends added</td>
                </tr>
              ) : (
                friends.map(f => {
                  const b = calculateFriendBalance(f.id, transactions);
                  const bal = b.currentBalance;
                  return (
                    <tr key={f.id} className="text-gray-900">
                      <td className="py-3 font-medium flex items-center gap-2">
                        <span className="text-[10px]">👤</span> {f.name}
                      </td>
                      <td className="py-3 text-right">{b.invested}</td>
                      <td className="py-3 text-right">{b.sharedExpenseShare + b.personalExpense}</td>
                      <td className={`py-3 text-right font-bold ${bal > 0.01 ? 'text-green-600' : bal < -0.01 ? 'text-red-600' : 'text-gray-400'}`}>
                        {bal > 0.01 ? '+' : ''}{bal.toFixed(2)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Settlement */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-lg font-bold text-gray-900 mb-6">Settlement</h2>
        
        {friends.length === 0 || settlements.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <FaCheckCircle className="w-12 h-12 text-green-500 mb-3" />
            <h3 className="text-gray-900 font-bold mb-1">All Settled</h3>
            <p className="text-sm text-gray-500">Nobody owes money to anyone.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {settlements.map((s, idx) => {
              const from = friends.find(f => f.id === s.from)?.name;
              const to = friends.find(f => f.id === s.to)?.name;
              return (
                <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-semibold text-gray-900">{from}</span>
                    <FaArrowRight className="text-gray-400 text-xs mx-1" />
                    <span className="font-semibold text-gray-900">{to}</span>
                  </div>
                  <span className="font-bold text-gray-900">
                    {formatCurrency(s.amount, 'LKR')}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
