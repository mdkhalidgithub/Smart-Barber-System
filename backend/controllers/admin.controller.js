const User = require('../models/User');
const Salon = require('../models/Salon');
const Queue = require('../models/Queue');
const Booking = require('../models/Booking');

exports.getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalOwners = await User.countDocuments({ role: 'owner' });
    const totalSalons = await Salon.countDocuments();
    const activeQueues = await Queue.countDocuments(); // Simplification

    res.json({
      totalUsers,
      totalOwners,
      totalSalons,
      activeQueues,
      recentUsers: await User.find().sort({ createdAt: -1 }).limit(5).select('-password'),
      recentSalons: await Salon.find().sort({ createdAt: -1 }).limit(5),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllSalons = async (req, res) => {
  try {
    const salons = await Salon.find().populate('owner', 'name email');
    res.json(salons);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteSalon = async (req, res) => {
  try {
    const salon = await Salon.findById(req.params.id);
    if (!salon) return res.status(404).json({ message: 'Salon not found' });
    
    await Queue.findOneAndDelete({ salon: salon._id });
    await Salon.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Salon removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
