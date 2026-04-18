import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import socket from '../utils/socket';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Check, X, Play, RefreshCw, Settings, Plus } from 'lucide-react';

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [salon, setSalon] = useState(null);
  const [queue, setQueue] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOwnerSalon = async () => {
      try {
        const config = {
          headers: { Authorization: `Bearer ${user.token}` }
        };
        // Fetch salons owned by this user
        const { data } = await axios.get(`http://localhost:5000/api/salons?owner=${user._id}`, config);
        
        if (data.length > 0) {
          const salonData = data[0]; // Assume one salon for now
          setSalon(salonData);
          
          const queueRes = await axios.get(`http://localhost:5000/api/queue/${salonData._id}`);
          setQueue(queueRes.data);
          
          socket.emit('joinSalon', salonData._id);
        }
        setLoading(false);
      } catch (error) {
        console.error('Error fetching dashboard data', error);
        setLoading(false);
      }
    };

    if (user) fetchOwnerSalon();

    socket.on('queueUpdated', (updatedQueue) => {
      setQueue(updatedQueue);
    });

    return () => {
      socket.off('queueUpdated');
    };
  }, [user]);

  const updateStatus = async (customerId, status) => {
    try {
      const config = {
        headers: { Authorization: `Bearer ${user.token}` }
      };
      await axios.put('http://localhost:5000/api/queue/status', {
        salonId: salon._id,
        customerId,
        status
      }, config);
    } catch (error) {
      alert('Error updating status');
    }
  };

  if (loading) return <div className="p-20 text-center">Opening your dashboard...</div>;
  if (!salon) return (
    <div className="container mx-auto p-20 text-center">
      <h2 className="text-2xl font-bold mb-4">No Salon Registered</h2>
      <p className="text-white/60 mb-8">You haven't registered your salon yet. Start growing your business today!</p>
      <button className="bg-accent-blue px-8 py-3 rounded-xl font-bold">Register Salon</button>
    </div>
  );

  const waitingCustomers = queue?.customers?.filter(c => c.status === 'waiting') || [];
  const servingCustomers = queue?.customers?.filter(c => c.status === 'serving') || [];

  return (
    <div className="container mx-auto px-6 py-10">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-bold">{salon.name} Dashboard</h1>
          <p className="text-white/40">Manage your live queue and customers</p>
        </div>
        <div className="flex gap-4">
          <button className="glass-btn flex items-center gap-2">
            <Settings size={18} /> Settings
          </button>
          <button className="bg-accent-blue px-6 py-2 rounded-full font-bold flex items-center gap-2">
            <Plus size={18} /> Add Customer
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Statistics */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card p-6 border-accent-blue/20">
            <h3 className="text-sm uppercase tracking-widest text-white/40 mb-4">Real-Time Stats</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl">
                <span>Waiting</span>
                <span className="text-2xl font-bold text-accent-blue">{waitingCustomers.length}</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl">
                <span>Being Served</span>
                <span className="text-2xl font-bold text-green-400">{servingCustomers.length}</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl">
                <span>Today's Total</span>
                <span className="text-2xl font-bold">12</span>
              </div>
            </div>
          </div>
        </div>

        {/* Live Queue Table */}
        <div className="lg:col-span-2">
          <div className="glass-card overflow-hidden">
            <div className="p-6 border-b border-white/10 flex justify-between items-center">
              <h3 className="font-bold">Live Queue</h3>
              <div className="text-xs text-white/40 flex items-center gap-2">
                <RefreshCw size={12} className="animate-spin-slow" /> Auto-updating
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-xs uppercase text-white/40 border-b border-white/5">
                    <th className="p-6">Customer</th>
                    <th className="p-6">Joined At</th>
                    <th className="p-6">Status</th>
                    <th className="p-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  <AnimatePresence>
                    {[...servingCustomers, ...waitingCustomers].map((customer) => (
                      <motion.tr 
                        key={customer._id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="hover:bg-white/5 transition-colors"
                      >
                        <td className="p-6">
                          <div className="font-bold">{customer.name}</div>
                          <div className="text-xs text-white/30">{customer.user ? 'App User' : 'Walk-in'}</div>
                        </td>
                        <td className="p-6 text-white/60">
                          {new Date(customer.joinedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="p-6">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                            customer.status === 'serving' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-accent-blue/20 text-accent-blue border border-accent-blue/30'
                          }`}>
                            {customer.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="p-6 text-right space-x-2">
                          {customer.status === 'waiting' && (
                            <button 
                              onClick={() => updateStatus(customer._id, 'serving')}
                              className="p-2 bg-green-500/10 text-green-400 rounded-lg hover:bg-green-500/20 transition-all"
                              title="Start Serving"
                            >
                              <Play size={16} fill="currentColor" />
                            </button>
                          )}
                          {customer.status === 'serving' && (
                            <button 
                              onClick={() => updateStatus(customer._id, 'completed')}
                              className="p-2 bg-accent-blue/10 text-accent-blue rounded-lg hover:bg-accent-blue/20 transition-all"
                              title="Complete"
                            >
                              <Check size={16} />
                            </button>
                          )}
                          <button 
                            onClick={() => updateStatus(customer._id, 'cancelled')}
                            className="p-2 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-all"
                            title="Remove"
                          >
                            <X size={16} />
                          </button>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                  {waitingCustomers.length === 0 && servingCustomers.length === 0 && (
                    <tr>
                      <td colSpan="4" className="p-20 text-center text-white/20 italic">
                        No customers in queue right now.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
