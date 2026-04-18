const Salon = require('../models/Salon');
const Queue = require('../models/Queue');

exports.createSalon = async (req, res) => {
  try {
    const { name, description, address, coordinates, services } = req.body;
    
    const salon = await Salon.create({
      owner: req.user._id,
      name,
      description,
      address,
      location: {
        type: 'Point',
        coordinates // [longitude, latitude]
      },
      services
    });

    // Create empty queue for this salon
    await Queue.create({ salon: salon._id });

    res.status(201).json(salon);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getSalons = async (req, res) => {
  try {
    const { lat, lng, radius = 5000 } = req.query; // radius in meters

    let query = {};
    if (lat && lng) {
      query.location = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseInt(radius)
        }
      };
    }

    const salons = await Salon.find(query);
    res.json(salons);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getSalonById = async (req, res) => {
  try {
    const salon = await Salon.findById(req.params.id).populate('owner', 'name');
    if (!salon) return res.status(404).json({ message: 'Salon not found' });
    
    const queue = await Queue.findOne({ salon: salon._id });
    
    res.json({ salon, queue });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateSalon = async (req, res) => {
  try {
    const salon = await Salon.findById(req.params.id);
    if (!salon) return res.status(404).json({ message: 'Salon not found' });

    if (salon.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updatedSalon = await Salon.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedSalon);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.suggestSalon = async (req, res) => {
  try {
    const { query } = req.query;
    const salons = await Salon.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { address: { $regex: query, $options: 'i' } }
      ]
    }).limit(5);
    res.json(salons);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const salon = await Salon.findById(req.params.id);

    if (salon) {
      const alreadyReviewed = salon.reviews.find(
        (r) => r.user.toString() === req.user._id.toString()
      );

      if (alreadyReviewed) {
        return res.status(400).json({ message: 'Salon already reviewed' });
      }

      const review = {
        name: req.user.name,
        rating: Number(rating),
        comment,
        user: req.user._id,
      };

      salon.reviews.push(review);
      salon.numReviews = salon.reviews.length;
      salon.rating =
        salon.reviews.reduce((acc, item) => item.rating + acc, 0) /
        salon.reviews.length;

      await salon.save();
      res.status(201).json({ message: 'Review added' });
    } else {
      res.status(404).json({ message: 'Salon not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
