const Queue = require('../models/Queue');
const Salon = require('../models/Salon');

exports.joinQueue = async (req, res) => {
  try {
    const { salonId } = req.body;
    const queue = await Queue.findOne({ salon: salonId });
    if (!queue) return res.status(404).json({ message: 'Queue not found' });

    // Check if user already in queue
    const alreadyIn = queue.customers.find(c => c.user && c.user.toString() === req.user._id.toString() && c.status === 'waiting');
    if (alreadyIn) return res.status(400).json({ message: 'Already in queue' });

    const newCustomer = {
      user: req.user._id,
      name: req.user.name,
      status: 'waiting',
      joinedAt: new Date()
    };

    queue.customers.push(newCustomer);
    await queue.save();

    // Emit socket event
    const io = req.app.get('socketio');
    io.to(salonId).emit('queueUpdated', queue);

    res.status(201).json(queue);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateCustomerStatus = async (req, res) => {
  try {
    const { salonId, customerId, status } = req.body;
    const queue = await Queue.findOne({ salon: salonId });
    if (!queue) return res.status(404).json({ message: 'Queue not found' });

    const customer = queue.customers.id(customerId);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });

    customer.status = status;
    await queue.save();

    // Emit socket event
    const io = req.app.get('socketio');
    io.to(salonId).emit('queueUpdated', queue);

    res.json(queue);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const calculateWaitTime = async (salonId, queue) => {
  const salon = await Salon.findById(salonId);
  const avgTime = salon.avgServiceTime || 20;
  
  const waitingCount = queue.customers.filter(c => c.status === 'waiting').length;
  return waitingCount * avgTime;
};

exports.getQueue = async (req, res) => {
  try {
    const queue = await Queue.findOne({ salon: req.params.salonId }).populate('customers.user', 'name phone');
    if (!queue) return res.status(404).json({ message: 'Queue not found for this salon' });
    
    const estimatedWaitTime = await calculateWaitTime(req.params.salonId, queue);
    res.json({ ...queue._doc, estimatedWaitTime });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
