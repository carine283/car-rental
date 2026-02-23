import React, { useState, useEffect } from 'react';
import axios from 'axios';
import CarForm from '../Components/CarForm';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('cars');
  const [cars, setCars] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCarForm, setShowCarForm] = useState(false);
  const [editingCar, setEditingCar] = useState(null);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'cars') {
        const response = await axios.get('http://localhost:5000/api/cars');
        setCars(response.data);
      } else {
        const response = await axios.get('http://localhost:5000/api/bookings');
        setBookings(response.data);
      }
      setError('');
    } catch (err) {
      setError('Failed to fetch data. Make sure the server is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCar = () => {
    setEditingCar(null);
    setShowCarForm(true);
  };

  const handleEditCar = (car) => {
    setEditingCar(car);
    setShowCarForm(true);
  };

  const handleSaveCar = async (carData) => {
    try {
      if (editingCar) {
        await axios.put(`http://localhost:5000/api/cars/${editingCar._id}`, carData);
      } else {
        await axios.post('http://localhost:5000/api/cars', carData);
      }
      setShowCarForm(false);
      setEditingCar(null);
      fetchData();
    } catch (err) {
      throw err;
    }
  };

  const handleDeleteCar = async (carId) => {
    if (!window.confirm('Are you sure you want to delete this car?')) return;
    
    try {
      await axios.delete(`http://localhost:5000/api/cars/${carId}`);
      fetchData();
    } catch (err) {
      alert('Failed to delete car');
    }
  };

  const handleUpdateBookingStatus = async (bookingId, status) => {
    try {
      await axios.put(`http://localhost:5000/api/bookings/${bookingId}`, { status });
      fetchData();
    } catch (err) {
      alert('Failed to update booking status');
    }
  };

  const handleDeleteBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to delete this booking?')) return;
    
    try {
      await axios.delete(`http://localhost:5000/api/bookings/${bookingId}`);
      fetchData();
    } catch (err) {
      alert('Failed to delete booking');
    }
  };

  const handleCancelForm = () => {
    setShowCarForm(false);
    setEditingCar(null);
  };

  if (showCarForm) {
    return (
      <div className="admin-dashboard">
        <div className="dashboard-header">
          <h2>{editingCar ? 'Edit Car' : 'Add New Car'}</h2>
          <button className="btn-secondary" onClick={handleCancelForm}>
            Back to Dashboard
          </button>
        </div>
        <CarForm
          car={editingCar}
          onSave={handleSaveCar}
          onCancel={handleCancelForm}
        />
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <h2>Admin Dashboard</h2>
      
      <div className="tabs">
        <button
          className={`tab ${activeTab === 'cars' ? 'active' : ''}`}
          onClick={() => setActiveTab('cars')}
        >
          Manage Cars
        </button>
        <button
          className={`tab ${activeTab === 'bookings' ? 'active' : ''}`}
          onClick={() => setActiveTab('bookings')}
        >
          Manage Bookings
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <>
          {activeTab === 'cars' && (
            <div className="cars-management">
              <div className="section-header">
                <h3>Cars Management</h3>
                <button className="btn-primary" onClick={handleAddCar}>
                  Add New Car
                </button>
              </div>
              
              {cars.length === 0 ? (
                <p>No cars added yet.</p>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Make</th>
                      <th>Model</th>
                      <th>Year</th>
                      <th>License Plate</th>
                      <th>Daily Rate</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cars.map((car) => (
                      <tr key={car._id}>
                        <td>{car.make}</td>
                        <td>{car.model}</td>
                        <td>{car.year}</td>
                        <td>{car.licensePlate}</td>
                        <td>${car.dailyRate}</td>
                        <td>
                          <span className={`status ${car.available ? 'available' : 'unavailable'}`}>
                            {car.available ? 'Available' : 'Rented'}
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn-small"
                            onClick={() => handleEditCar(car)}
                          >
                            Edit
                          </button>
                          <button
                            className="btn-small btn-danger"
                            onClick={() => handleDeleteCar(car._id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === 'bookings' && (
            <div className="bookings-management">
              <h3>Bookings Management</h3>
              
              {bookings.length === 0 ? (
                <p>No bookings yet.</p>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Car</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Total Cost</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking._id}>
                        <td>
                          <div>{booking.customerName}</div>
                          <div className="small-text">{booking.customerEmail}</div>
                        </td>
                        <td>
                          {booking.car ? `${booking.car.make} ${booking.car.model}` : 'N/A'}
                        </td>
                        <td>{new Date(booking.rentalStartDate).toLocaleDateString()}</td>
                        <td>{new Date(booking.rentalEndDate).toLocaleDateString()}</td>
                        <td>${booking.totalCost}</td>
                        <td>
                          <span className={`status status-${booking.status}`}>
                            {booking.status}
                          </span>
                        </td>
                        <td>
                          {booking.status === 'confirmed' && (
                            <button
                              className="btn-small"
                              onClick={() => handleUpdateBookingStatus(booking._id, 'completed')}
                            >
                              Complete
                            </button>
                          )}
                          {booking.status !== 'cancelled' && booking.status !== 'completed' && (
                            <button
                              className="btn-small btn-danger"
                              onClick={() => handleUpdateBookingStatus(booking._id, 'cancelled')}
                            >
                              Cancel
                            </button>
                          )}
                          <button
                            className="btn-small btn-danger"
                            onClick={() => handleDeleteBooking(booking._id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
