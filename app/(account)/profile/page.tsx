'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { FaUser, FaEnvelope, FaPhone, FaSave } from 'react-icons/fa';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: session?.user?.name || '',
    email: session?.user?.email || '',
    phone: '',
    id:session?.user?.id
  });
 
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Profile updated successfully!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-7">
          <div className="card border-0 shadow-lg rounded-4 overflow-hidden">

            {/* Header */}
            <div className="bg-gradient text-white text-center py-5"
              style={{
                background: 'linear-gradient(135deg, #4f46e5, #3b82f6)'
              }}
            >
              <div
                className="bg-white text-primary rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3 shadow"
                style={{ width: 90, height: 90 }}
              >
                <FaUser size={40} />
              </div>
              <h3 className="fw-bold mb-1">My Profile</h3>
              <p className="mb-0 opacity-75">Manage your personal details</p>
            </div>

            {/* Body */}
            <div className="card-body p-4 p-md-5">
              <form onSubmit={handleSubmit}>
                <div className="mb-4 position-relative">
                  <label className="form-label fw-semibold">Full Name</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light">
                      <FaUser />
                    </span>
                    <input
                      type="text"
                      className="form-control rounded-end"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold">Email Address</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light">
                      <FaEnvelope />
                    </span>
                    <input
                      type="email"
                      className="form-control"
                      name="email"
                      value={formData.email}
                      disabled
                    />
                  </div>
                  <small className="text-muted">
                    Email cannot be changed
                  </small>
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold">Phone Number</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light">
                      <FaPhone />
                    </span>
                    <input
                      type="tel"
                      className="form-control"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Enter phone number"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg w-100 rounded-pill"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <FaSave className="me-2" />
                      Save Changes
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
