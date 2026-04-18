import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { MapPin, Clock, Users, Search, Filter } from 'lucide-react';
import { useGeolocation } from '../hooks/useGeolocation';
import { Link } from 'react-router-dom';

const Home = () => {
  const [salons, setSalons] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useGeolocation();

  useEffect(() => {
    const fetchSalons = async () => {
      try {
        let url = 'http://localhost:5000/api/salons';
        if (location.loaded && !location.error) {
          url += `?lat=${location.coordinates.lat}&lng=${location.coordinates.lng}`;
        }
        const { data } = await axios.get(url);
        setSalons(data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching salons', error);
        setLoading(false);
      }
    };

    fetchSalons();
  }, [location]);

  return (
    <div className="container mx-auto px-6 py-10">
      {/* Hero Section */}
      <section className="text-center mb-16">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl md:text-7xl font-bold mb-6 tracking-tighter"
        >
          Skip the Queue, <br />
          <span className="text-accent-blue neon-text">Style Your Time.</span>
        </motion.h1>
        <p className="text-white/60 text-lg max-w-2xl mx-auto mb-10">
          Find the best salons nearby, check real-time wait times, and join the queue from your phone.
        </p>
        
        <div className="flex flex-col md:flex-row gap-4 max-w-2xl mx-auto glass-card p-2 rounded-2xl">
          <div className="flex-1 flex items-center px-4 gap-3 border-r border-white/10">
            <Search className="text-white/30" size={20} />
            <input type="text" placeholder="Search salons, services..." className="bg-transparent w-full outline-none py-3" />
          </div>
          <button className="bg-accent-blue px-8 py-3 rounded-xl font-bold hover:bg-accent-blue/80 transition-all">
            Find Now
          </button>
        </div>
      </section>

      {/* Salons List */}
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold">Nearby Salons</h2>
        <button className="flex items-center gap-2 text-sm text-white/60 hover:text-white">
          <Filter size={16} /> Filter
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[1,2,3].map(i => (
            <div key={i} className="glass-card h-80 animate-pulse"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {salons.map((salon) => (
            <Link key={salon._id} to={`/salon/${salon._id}`}>
              <motion.div 
                whileHover={{ y: -10 }}
                className="glass-card overflow-hidden group cursor-pointer"
              >
                <div className="h-48 bg-white/5 relative">
                  {/* Placeholder image */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <MapPin className="text-white/10 w-12 h-12" />
                  </div>
                  <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold border border-white/10">
                    {salon.status}
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold mb-2 group-hover:text-accent-blue transition-colors">{salon.name}</h3>
                  <p className="text-white/40 text-sm mb-4 line-clamp-1">{salon.address}</p>
                  
                  <div className="flex justify-between items-center text-xs text-white/60">
                    <div className="flex items-center gap-1">
                      <Users size={14} /> <span>{Math.floor(Math.random() * 10)} in queue</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock size={14} /> <span>~25 min wait</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </Link>
          ))}
          {salons.length === 0 && (
            <div className="col-span-full text-center py-20 glass-card">
              <p className="text-white/40">No salons found near you. Try searching in another area.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Home;
