import { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { FaCalculator, FaTrash, FaExclamationTriangle } from 'react-icons/fa';
import FriendsSection from './components/FriendsSection';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import LiveCalculation from './components/LiveCalculation';
import useStore from './store/useStore';
import toast from 'react-hot-toast';

function App() {
  const { resetData } = useStore();
  const [showResetModal, setShowResetModal] = useState(false);

  const confirmReset = () => {
    resetData();
    setShowResetModal(false);
    toast.success("Calculations cleared successfully");
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 font-sans pb-20">
      <header className="bg-white shadow-sm sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-blue-600 font-bold text-xl">
            <FaCalculator className="w-6 h-6" />
            <span>SplitCalc</span>
          </div>
          <button 
            onClick={() => setShowResetModal(true)}
            className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg font-medium transition-colors"
          >
            <FaTrash className="text-xs" /> Reset All
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        <FriendsSection />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-8">
            <TransactionForm />
            <TransactionList />
          </div>
          <div className="space-y-8 md:sticky md:top-24 self-start">
            <LiveCalculation />
          </div>
        </div>
      </main>

      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center gap-3 text-red-600 mb-4">
              <FaExclamationTriangle className="w-6 h-6" />
              <h3 className="text-lg font-bold text-gray-900">Reset Calculations?</h3>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to reset? This will clear all transactions and calculations, but keep your friends list.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmReset}
                className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700 shadow-sm transition-colors"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      <Toaster 
        position="bottom-center" 
        toastOptions={{ 
          className: 'rounded-xl shadow-md bg-gray-900 text-white',
          style: {
            background: '#111827',
            color: '#fff',
          }
        }} 
      />
    </div>
  );
}

export default App;
