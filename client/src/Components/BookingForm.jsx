import React, { useState } from 'react';
import axios from 'axios';

const BookingForm = ({ car, onCancel, onBookingComplete }) => {
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    rentalStartDate: '',
    rentalEndDate: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.customerName) newErrors.customerName = 'Name is required';
    if (!formData.customerEmail) newErrors.customerEmail = 'Email is required';
    if (!formData.customerPhone) newErrors.customerPhone = 'Phone is required';
    if (!formData.rentalStartDate) newErrors.rentalStartDate = 'Start date is required';
    if (!formData.rentalEndDate) newErrors.rentalEndDate = 'End date is required';
    
    if (formData.rentalStartDate && formData.rentalEndDate) {
      const start = new Date(formData.rentalStartDate);
      const end = new Date(formData.rentalEndDate);
      if (end <= start) {
        newErrors.rentalEndDate = 'End date must be after start date';
      }
    }
    return newErrors;
  };

  const calculateTotal = () => {
    if (!formData.rentalStartDate || !formData.rentalEndDate) return 0;
    const start = new Date(formData.rentalStartDate);
    const end = new Date(formData.rentalEndDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return days > 0 ? days * car.dailyRate : 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      await axios.post('http://localhost:5000/api/bookings', {
        carId: car._id,
        ...formData
      });
      setSuccess(true);
      setTimeout(() => {
        onBookingComplete();
      }, 2000);
    } catch (err) {
      setErrors({ submit: err.response?.data?.message || 'Failed to create booking' });
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="booking-success">
        <div className="success-icon">✓</div>
        <h3>Booking Confirmed!</h3>
        <p>Your booking for {car.make} {car.model} has been confirmed.</p>
        <p>Total Cost: ${calculateTotal()}</p>
      </div>
    );
  }

  return (
    <div className="booking-form-container">
      <h2>Book a Car</h2>
      <div className="car-info-summary">
        <h3>{car.make} {car.model}</h3>
        <p>Daily Rate: ${car.dailyRate}/day</p>
      </div>
      
      <form onSubmit={handleSubmit} className="booking-form">
        <div className="form-group">
          <label>Customer Name *</label>
          <input
            type="text"
            name="customerName"
            value={formData.customerName}
            onChange={handleChange}
            placeholder="Enter your full name"
          />
          {errors.customerName && <span className="error">{errors.customerName}</span>}
        </div>

        <div className="form-group">
          <label>Email *</label>
          <input
            type="email"
            name="customerEmail"
            value={formData.customerEmail}
            onChange={handleChange}
            placeholder="Enter your email"
          />
          {errors.customerEmail && <span className="error">{errors.customerEmail}</span>}
        </div>

        <div className="form-group">
          <label>Phone *</label>
          <input
            type="tel"
            name="customerPhone"
            value={formData.customerPhone}
            onChange={handleChange}
            placeholder="Enter your phone number"
          />
          {errors.customerPhone && <span className="error">{errors.customerPhone}</span>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Start Date *</label>
            <input
              type="date"
              name="rentalStartDate"
              value={formData.rentalStartDate}
              onChange={handleChange}
              min={new Date().toISOString().split('T')[0]}
            />
            {errors.rentalStartDate && <span className="error">{errors.rentalStartDate}</span>}
          </div>

          <div className="form-group">
            <label>End Date *</label>
            <input
              type="date"
              name="rentalEndDate"
              value={formData.rentalEndDate}
              onChange={handleChange}
              min={formData.rentalStartDate || new Date().toISOString().split('T')[0]}
            />
            {errors.rentalEndDate && <span className="error">{errors.rentalEndDate}</span>}
          </div>
        </div>

        <div className="cost-summary">
          <div className="cost-row">
            <span>Daily Rate:</span>
            <span>${car.dailyRate}/day</span>
          </div>
          <div className="cost-row">
            <span>Number of Days:</span>
            <span>
              {formData.rentalStartDate && formData.rentalEndDate
                ? Math.ceil((new Date(formData.rentalEndDate) - new Date(formData.rentalStartDate)) / (1000 * 60 * 60 * 24))
                : 0}
            </span>
          </div>
          <div className="cost-row total">
            <span>Total Cost:</span>
            <span>${calculateTotal()}</span>
          </div>
        </div>

        {errors.submit && <div className="error submit-error">{errors.submit}</div>}

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Booking...' : 'Confirm Booking'}
          </button>
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default BookingForm;
