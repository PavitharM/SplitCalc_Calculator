import { useState } from 'react';
import useStore from '../store/useStore';
import { FaUserPlus, FaEdit, FaTrash, FaUser } from 'react-icons/fa';
import toast from 'react-hot-toast';

export default function FriendsSection() {
  const { friends, addFriend, editFriend, deleteFriend } = useStore();
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingId) {
      editFriend(editingId, name.trim());
      toast.success('Friend updated');
      setEditingId(null);
    } else {
      addFriend(name.trim());
      toast.success('Friend added');
    }
    setName('');
  };

  const handleEdit = (friend) => {
    setName(friend.name);
    setEditingId(friend.id);
  };

  const handleDelete = (id) => {
    if (confirm('Delete this friend? Transactions might be affected.')) {
      deleteFriend(id);
      toast.success('Friend deleted');
      if (editingId === id) {
        setEditingId(null);
        setName('');
      }
    }
  };

  return (
    <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <FaUser className="text-blue-600" /> Friends
          </h2>
          <p className="text-sm text-gray-500">Manage your group members.</p>
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Friend Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-10 px-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
          <button
            type="submit"
            disabled={!name.trim()}
            className="h-10 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm flex items-center gap-2"
          >
            {editingId ? <FaEdit /> : <FaUserPlus />}
            {editingId ? 'Save' : 'Add'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setName('');
              }}
              className="h-10 px-3 text-gray-500 hover:bg-gray-100 rounded-lg text-sm"
            >
              Cancel
            </button>
          )}
        </form>
      </div>

      {friends.length === 0 ? (
        <div className="text-center py-4 text-gray-500 text-sm border-2 border-dashed border-gray-200 rounded-lg">
          No friends added yet. Add someone to start splitting!
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {friends.map((friend) => (
            <div
              key={friend.id}
              className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full group"
            >
              <span className="text-sm font-medium text-gray-900 flex items-center gap-1.5">
                <span className="text-[10px]">👤</span>
                {friend.name}
              </span>
              <div className="flex items-center gap-1 ml-1">
                <button
                  onClick={() => handleEdit(friend)}
                  className="text-gray-400 hover:text-blue-600 p-1"
                  aria-label="Edit"
                >
                  <FaEdit className="w-3 h-3" />
                </button>
                <button
                  onClick={() => handleDelete(friend.id)}
                  className="text-gray-400 hover:text-red-600 p-1"
                  aria-label="Delete"
                >
                  <FaTrash className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
