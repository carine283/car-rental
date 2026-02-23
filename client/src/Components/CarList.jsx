import React, { useState, useEffect } from 'react';
import axios from 'axios';

const CarList = ({ onBookCar }) => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCars();
  }, []);

  const fetchCars = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/api/cars/available');
      setCars(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch cars. Make sure the server is running.');
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading available cars...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="car-list">
      <h2>Available Cars for Rent</h2>
      {cars.length === 0 ? (
        <p>No cars available at the moment. Please check back later.</p>
      ) : (
        <div className="cars-grid">
          {cars.map((car) => (
            <div key={car._id} className="car-card">
              {car.imageUrl && (
                <img src={car.imageUrl} alt={`${car.make} ${car.model}`} className="car-image" />
              )}
              <div className="car-details">
                <h3>{car.make} {car.model}</h3>
                <p><strong>Year:</strong> {car.year}</p>
                <p><strong>Color:</strong> {car.color}</p>
                <p><strong>License Plate:</strong> {car.licensePlate}</p>
                <p><strong>Daily Rate:</strong> ${car.dailyRate}/day</p>
                {car.description && <p className="car-description">{car.description}</p>}
                <button 
                  onClick={() => onBookCar(car)}
                  className="btn-primary"
                >
                  Book Now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CarList;
