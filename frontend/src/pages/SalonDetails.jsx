import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axios from 'axios';
import socket from '../utils/socket';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Clock, Users, ArrowLeft, CheckCircle } from 'lucide-react';

const SalonDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  
  const [salon, setSalon] = useState(null);
  const [queue, setQueue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await axios.get(`http://localhost:5000/api/salons/${id}`);
        setSalon(data.salon);
        setQueue(data.queue);
        setLoading(false);

        // Join socket room
        socket.emit('joinSalon', id);
      } catch (error) {
        console.error('Error fetching salon details', error);
        setLoading(false);
      }
    };

    fetchData();

    // Listen for socket updates
    socket.on('queueUpdated', (updatedQueue) => {
      if (updatedQueue.salon === id) {
        setQueue(updatedQueue);
      }
    });

    return () => {
      socket.off('queueUpdated');
    };
  }, [id]);

  const onJoinQueue = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      setJoining(true);
      const config = {
        headers: { Authorization: `Bearer ${user.token}` }
      };
      const { data } = await axios.post('http://localhost:5000/api/queue/join', { salonId: id }, config);
      setQueue(data);
      setJoining(false);
    } catch (error) {
      alert(error.response?.data?.message || 'Error joining queue');
      setJoining(false);
    }
  };

  if (loading) return <div className="p-20 text-center">Loading salon intelligence...</div>;
  if (!salon) return <div className="p-20 text-center">Salon not found</div>;

  const waitTime = (queue?.customers?.filter(c => c.status === 'waiting').length || 0) * 15;
  const isUserInQueue = queue?.customers?.some(c => c.user === user?._id && c.status === 'waiting');

  return (
    <div className="container mx-auto px-6 py-10">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-white/40 hover:text-white mb-8 transition-colors">
        <ArrowLeft size={18} /> Back to Search
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left Column: Info */}
        <div className="lg:col-span-2 space-y-8">
          <div className="glass-card p-8">
            <h1 className="text-4xl font-bold mb-4">{salon.name}</h1>
            <div className="flex items-center gap-2 text-white/60 mb-6">
              <MapPin size={18} />
              <span>{salon.address}</span>
            </div>
            <p className="text-white/80 leading-relaxed">{salon.description || "Premium styling and grooming services tailored for you."}</p>
          </div>

          <div className="glass-card p-8">
            <h2 className="text-2xl font-bold mb-6">Services</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {salon.services?.length > 0 ? salon.services.map((s, idx) => (
                <div key={idx} className="flex justify-between items-center p-4 bg-white/5 rounded-xl border border-white/5">
                  <div>
                    <div className="font-bold">{s.name}</div>
                    <div className="text-xs text-white/40">{s.duration} mins</div>
                  </div>
                  <div className="text-accent-blue font-bold">${s.price}</div>
                </div>
              )) : (
                <p className="text-white/40 italic">Check in-store for pricing.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Live Queue */}
        <div className="space-y-6">
          <div className="glass-card p-8 border-accent-blue/20 bg-accent-blue/5">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <h2 className="text-xl font-bold tracking-tight">Live Queue Status</h2>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="text-center p-4 bg-white/5 rounded-2xl">
                <div className="text-white/40 text-[10px] uppercase mb-1">Queue Size</div>
                <div className="text-2xl font-bold text-accent-blue">{queue?.customers?.filter(c => c.status === 'waiting').length || 0}</div>
              </div>
              <div className="text-center p-4 bg-white/5 rounded-2xl">
                <div className="text-white/40 text-[10px] uppercase mb-1">Est. Wait</div>
                <div className="text-2xl font-bold text-accent-blue">{waitTime} min</div>
              </div>
            </div>

            {isUserInQueue ? (
              <div className="bg-green-500/20 border border-green-500/50 p-4 rounded-xl flex items-center gap-3 text-green-400">
                <CheckCircle size={20} />
                <span className="font-bold">You are in the queue!</span>
              </div>
            ) : (
              <button
                onClick={onJoinQueue}
                disabled={joining}
                className="w-full bg-accent-blue hover:bg-accent-blue/80 text-white font-bold py-4 rounded-2xl shadow-lg shadow-accent-blue/20 transition-all flex items-center justify-center gap-2"
              >
                {joining ? 'Processing...' : (
                  <>
                    <Users size={20} /> Join Queue
                  </>
                )}
              </button>
            )}
          </div>

          <div className="glass-card p-6">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Clock size={16} className="text-white/40" /> Recent Activity
            </h3>
            <div className="space-y-4">
              <AnimatePresence mode='popLayout'>
                {queue?.customers?.slice(-3).reverse().map((c, idx) => (
                  <motion.div 
                    key={c._id || idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-3 text-sm text-white/60"
                  >
                    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[10px]">
                      {c.name?.charAt(0)}
                    </div>
                    <div>
                      <span className="text-white">{c.name}</span> {c.status === 'waiting' ? 'just joined' : 'is being served'}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalonDetails;
