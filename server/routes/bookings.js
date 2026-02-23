import express from 'express';
import Booking from '../models/Booking.js';
import Car from '../models/Car.js';

const router = express.Router();

// Get all bookings (for admin)
router.get('/', async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('car')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single booking
router.get('/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('car');
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a new booking
router.post('/', async (req, res) => {
  try {
    const { carId, customerName, customerEmail, customerPhone, rentalStartDate, rentalEndDate } = req.body;
    
    // Get the car
    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }
    
    if (!car.available) {
      return res.status(400).json({ message: 'Car is not available for booking' });
    }
    
    // Calculate total days and cost
    const startDate = new Date(rentalStartDate);
    const endDate = new Date(rentalEndDate);
    const totalDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    const totalCost = totalDays * car.dailyRate;
    
    const booking = new Booking({
      car: carId,
      customerName,
      customerEmail,
      customerPhone,
      rentalStartDate: startDate,
      rentalEndDate: endDate,
      totalDays,
      totalCost,
      status: 'confirmed'
    });
    
    // Mark car as unavailable
    car.available = false;
    await car.save();
    
    const newBooking = await booking.save();
    res.status(201).json(newBooking);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update booking status
router.put('/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    // If cancelling, make car available again
    if (status === 'cancelled' && booking.status !== 'cancelled') {
      await Car.findByIdAndUpdate(booking.car, { available: true });
    }
    
    booking.status = status;
    const updatedBooking = await booking.save();
    res.json(updatedBooking);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete a booking
router.delete('/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    // Make car available again
    await Car.findByIdAndUpdate(booking.car, { available: true });
    
    await Booking.findByIdAndDelete(req.params.id);
    res.json({ message: 'Booking deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
