import React, { useState, useEffect } from 'react';
import axios from 'axios';

const CarForm = ({ car, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    make: '',
    model: '',
    year: '',
    color: '',
    licensePlate: '',
    dailyRate: '',
    description: '',
    imageUrl: '',
    available: true
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (car) {
      setFormData({
        make: car.make || '',
        model: car.model || '',
        year: car.year || '',
        color: car.color || '',
        licensePlate: car.licensePlate || '',
        dailyRate: car.dailyRate || '',
        description: car.description || '',
        imageUrl: car.imageUrl || '',
        available: car.available !== undefined ? car.available : true
      });
    }
  }, [car]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.make) newErrors.make = 'Make is required';
    if (!formData.model) newErrors.model = 'Model is required';
    if (!formData.year) newErrors.year = 'Year is required';
    if (!formData.color) newErrors.color = 'Color is required';
    if (!formData.licensePlate) newErrors.licensePlate = 'License plate is required';
    if (!formData.dailyRate) newErrors.dailyRate = 'Daily rate is required';
    return newErrors;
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
      const data = {
        ...formData,
        year: parseInt(formData.year),
        dailyRate: parseFloat(formData.dailyRate)
      };
      await onSave(data);
    } catch (err) {
      setErrors({ submit: err.response?.data?.message || 'Failed to save car' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="car-form-container">
      <h2>{car ? 'Edit Car' : 'Add New Car'}</h2>
      <form onSubmit={handleSubmit} className="car-form">
        <div className="form-row">
          <div className="form-group">
            <label>Make *</label>
            <input
              type="text"
              name="make"
              value={formData.make}
              onChange={handleChange}
              placeholder="e.g., Toyota"
            />
            {errors.make && <span className="error">{errors.make}</span>}
          </div>
          <div className="form-group">
            <label>Model *</label>
            <input
              type="text"
              name="model"
              value={formData.model}
              onChange={handleChange}
              placeholder="e.g., Camry"
            />
            {errors.model && <span className="error">{errors.model}</span>}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Year *</label>
            <input
              type="number"
              name="year"
              value={formData.year}
              onChange={handleChange}
              placeholder="e.g., 2023"
              min="1900"
              max="2030"
            />
            {errors.year && <span className="error">{errors.year}</span>}
          </div>
          <div className="form-group">
            <label>Color *</label>
            <input
              type="text"
              name="color"
              value={formData.color}
              onChange={handleChange}
              placeholder="e.g., Silver"
            />
            {errors.color && <span className="error">{errors.color}</span>}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>License Plate *</label>
            <input
              type="text"
              name="licensePlate"
              value={formData.licensePlate}
              onChange={handleChange}
              placeholder="e.g., ABC-1234"
            />
            {errors.licensePlate && <span className="error">{errors.licensePlate}</span>}
          </div>
          <div className="form-group">
            <label>Daily Rate ($) *</label>
            <input
              type="number"
              name="dailyRate"
              value={formData.dailyRate}
              onChange={handleChange}
              placeholder="e.g., 50"
              min="0"
              step="0.01"
            />
            {errors.dailyRate && <span className="error">{errors.dailyRate}</span>}
          </div>
        </div>

        <div className="form-group">
          <label>Image URL</label>
          <input
            type="text"
            name="imageUrl"
            value={formData.imageUrl}
            onChange={handleChange}
            placeholder="https://example.com/car-image.jpg"
          />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Additional details about the car..."
            rows="3"
          />
        </div>

        <div className="form-group checkbox-group">
          <label>
            <input
              type="checkbox"
              name="available"
              checked={formData.available}
              onChange={handleChange}
            />
            Available for Rent
          </label>
        </div>

        {errors.submit && <div className="error submit-error">{errors.submit}</div>}

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Saving...' : (car ? 'Update Car' : 'Add Car')}
          </button>
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default CarForm;
