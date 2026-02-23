import React, { useState } from 'react';
import CarList from '../Components/CarList';
import BookingForm from '../Components/BookingForm';

const Home = () => {
  const [selectedCar, setSelectedCar] = useState(null);

  const handleBookCar = (car) => {
    setSelectedCar(car);
  };

  const handleBookingComplete = () => {
    setSelectedCar(null);
  };

  const handleCancelBooking = () => {
    setSelectedCar(null);
  };

  if (selectedCar) {
    return (
      <BookingForm
        car={selectedCar}
        onCancel={handleCancelBooking}
        onBookingComplete={handleBookingComplete}
      />
    );
  }

  return (
    <div className="home-page">
      <div className="hero-section">
        <h1>Welcome to ABC Car Rental</h1>
        <p>Find your perfect ride from our wide selection of vehicles</p>
      </div>
      <CarList onBookCar={handleBookCar} />
    </div>
  );
};

export default Home;
