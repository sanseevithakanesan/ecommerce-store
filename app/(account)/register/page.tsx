'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';


export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    role: 'USER',
    address: '',
  });

  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('/avatar-placeholder.png');

  const handleChange = (e:any) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAvatarChange = (e:any) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    setAvatar(file);

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setAvatarPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e:any) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    const payload = new FormData();
    Object.entries(formData).forEach(([key, value]) =>
      payload.append(key, value)
    );
    payload.append('is_active', 'true');
    if (avatar) payload.append('avatar', avatar);

    try {
      setLoading(true);

      const res = await fetch('/api/auth/register', {
        method: 'POST',
        body: payload,
      });

      const data = await res.json();

      if (res.ok) {
        alert('Account created successfully');
        router.push('/login');
      } else {
        alert(data.error || 'Registration failed');
      }
    } catch {
      alert('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <link 
        href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" 
        rel="stylesheet"
      />
      <link 
        href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css" 
        rel="stylesheet"
      />
      
      <style>{`
        body {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }
        
        .register-container {
          min-height: 100vh;
          display: flex;
          align-items: center;
          padding: 40px 0;
        }
        
        .register-card {
          background: white;
          border-radius: 30px;
          overflow: hidden;
          box-shadow: 0 30px 60px rgba(0,0,0,0.3);
          animation: fadeInUp 0.6s ease;
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .brand-side {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 60px 40px;
          position: relative;
          overflow: hidden;
        }
        
        .brand-side::before {
          content: '';
          position: absolute;
          width: 500px;
          height: 500px;
          background: rgba(255,255,255,0.1);
          border-radius: 50%;
          top: -250px;
          right: -250px;
        }
        
        .brand-side::after {
          content: '';
          position: absolute;
          width: 300px;
          height: 300px;
          background: rgba(255,255,255,0.1);
          border-radius: 50%;
          bottom: -150px;
          left: -150px;
        }
        
        .brand-content {
          position: relative;
          z-index: 1;
        }
        
        .brand-logo {
          font-size: 3rem;
          margin-bottom: 30px;
        }
        
        .feature-item {
          background: rgba(255,255,255,0.15);
          padding: 20px;
          border-radius: 15px;
          margin-bottom: 20px;
          backdrop-filter: blur(10px);
          transition: all 0.3s ease;
        }
        
        .feature-item:hover {
          background: rgba(255,255,255,0.25);
          transform: translateX(10px);
        }
        
        .form-side {
          padding: 60px 50px;
        }
        
        .avatar-upload {
          position: relative;
          width: 140px;
          height: 140px;
          margin: 0 auto 40px;
          cursor: pointer;
        }
        
        .avatar-preview {
          width: 140px;
          height: 140px;
          border-radius: 50%;
          object-fit: cover;
          border: 5px solid #667eea;
          box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
          transition: all 0.3s ease;
        }
        
        .avatar-upload:hover .avatar-preview {
          transform: scale(1.05);
          box-shadow: 0 15px 40px rgba(102, 126, 234, 0.4);
        }
        
        .avatar-icon {
          position: absolute;
          bottom: 5px;
          right: 5px;
          width: 45px;
          height: 45px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 20px;
          border: 4px solid white;
          box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        }
        
        .input-group-custom {
          position: relative;
          margin-bottom: 25px;
        }
        
        .input-group-custom i {
          position: absolute;
          left: 20px;
          top: 50%;
          transform: translateY(-50%);
          color: #667eea;
          font-size: 18px;
          z-index: 10;
        }
        
        .form-control-custom {
          height: 55px;
          border: 2px solid #e8e8e8;
          border-radius: 15px;
          padding-left: 55px;
          font-size: 15px;
          transition: all 0.3s ease;
        }
        
        .form-control-custom:focus {
          border-color: #667eea;
          box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.15);
        }
        
        .form-select-custom {
          height: 55px;
          border: 2px solid #e8e8e8;
          border-radius: 15px;
          padding-left: 20px;
          font-size: 15px;
          transition: all 0.3s ease;
        }
        
        .form-select-custom:focus {
          border-color: #667eea;
          box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.15);
        }
        
        textarea.form-control-custom {
          height: auto;
          padding-top: 15px;
          padding-left: 55px;
          resize: none;
        }
        
        .btn-register {
          height: 60px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none;
          border-radius: 15px;
          font-size: 18px;
          font-weight: 600;
          letter-spacing: 1px;
          transition: all 0.3s ease;
          box-shadow: 0 10px 25px rgba(102, 126, 234, 0.3);
        }
        
        .btn-register:hover {
          transform: translateY(-3px);
          box-shadow: 0 15px 35px rgba(102, 126, 234, 0.4);
        }
        
        .btn-register:disabled {
          opacity: 0.6;
          transform: none;
        }
        
        .login-link {
          color: #667eea;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.3s ease;
        }
        
        .login-link:hover {
          color: #764ba2;
          text-decoration: underline;
        }
        
        .spinner-border-sm {
          width: 20px;
          height: 20px;
          border-width: 2px;
        }
        
        @media (max-width: 768px) {
          .brand-side {
            padding: 40px 30px;
          }
          
          .form-side {
            padding: 40px 30px;
          }
          
          .register-card {
            border-radius: 20px;
          }
        }
      `}</style>

      <div className="register-container">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-11 col-xl-10">
              <div className="register-card">
                <div className="row g-0">
                  
                  {/* Brand Side */}
                  <div className="col-lg-5 d-none d-lg-block">
                    <div className="brand-side h-100">
                      <div className="brand-content">
                        <div className="brand-logo">
                          <i className="bi bi-shop"></i>
                        </div>
                        <h2 className="display-5 fw-bold mb-3">Welcome to ShopHub</h2>
                        <p className="lead mb-5">Join thousands of happy customers shopping with us every day!</p>
                        
                        <div className="feature-item">
                          <div className="d-flex align-items-start">
                            <i className="bi bi-tag-fill fs-3 me-3"></i>
                            <div>
                              <h5 className="fw-bold mb-2">Exclusive Deals</h5>
                              <p className="mb-0 small">Get access to member-only discounts and special offers</p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="feature-item">
                          <div className="d-flex align-items-start">
                            <i className="bi bi-truck fs-3 me-3"></i>
                            <div>
                              <h5 className="fw-bold mb-2">Fast Delivery</h5>
                              <p className="mb-0 small">Quick and reliable shipping to your doorstep</p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="feature-item">
                          <div className="d-flex align-items-start">
                            <i className="bi bi-headset fs-3 me-3"></i>
                            <div>
                              <h5 className="fw-bold mb-2">24/7 Support</h5>
                              <p className="mb-0 small">Our team is always here to help you</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Form Side */}
                  <div className="col-lg-7">
                    <div className="form-side">
                      <div className="text-center mb-4">
                        <h3 className="display-6 fw-bold text-dark mb-2">Create Account</h3>
                        <p className="text-muted">Fill in your details to get started</p>
                      </div>

                      {/* Avatar Upload */}
                      <label htmlFor="avatarUpload" className="avatar-upload">
                        <img
                          src={avatarPreview}
                          alt="Avatar"
                          className="avatar-preview"
                        />
                        <div className="avatar-icon">
                          <i className="bi bi-camera-fill"></i>
                        </div>
                        <input
                          id="avatarUpload"
                          type="file"
                          className="d-none"
                          accept="image/*"
                          onChange={handleAvatarChange}
                        />
                      </label>

                      {/* Form */}
                      <div onSubmit={handleSubmit}>
                        <div className="input-group-custom">
                          <i className="bi bi-person-fill"></i>
                          <input
                            className="form-control form-control-custom"
                            name="name"
                            placeholder="Full Name"
                            onChange={handleChange}
                            required
                          />
                        </div>

                        <div className="input-group-custom">
                          <i className="bi bi-envelope-fill"></i>
                          <input
                            className="form-control form-control-custom"
                            type="email"
                            name="email"
                            placeholder="Email Address"
                            onChange={handleChange}
                            required
                          />
                        </div>

                        <div className="input-group-custom">
                          <i className="bi bi-lock-fill"></i>
                          <input
                            className="form-control form-control-custom"
                            type="password"
                            name="password"
                            placeholder="Password"
                            onChange={handleChange}
                            required
                          />
                        </div>

                        <div className="input-group-custom">
                          <i className="bi bi-lock-fill"></i>
                          <input
                            className="form-control form-control-custom"
                            type="password"
                            name="confirmPassword"
                            placeholder="Confirm Password"
                            onChange={handleChange}
                            required
                          />
                        </div>

                        <div className="input-group-custom">
                          <i className="bi bi-telephone-fill"></i>
                          <input
                            className="form-control form-control-custom"
                            name="phone"
                            placeholder="Phone Number"
                            onChange={handleChange}
                          />
                        </div>

                        <div className="mb-4">
                          <select
                            className="form-select form-select-custom"
                            name="role"
                            onChange={handleChange}
                          >
                            <option value="USER">User Account</option>
                            <option value="ADMIN">Admin Account</option>
                          </select>
                        </div>

                        <div className="input-group-custom">
                          <i className="bi bi-geo-alt-fill"></i>
                          <textarea
                            className="form-control form-control-custom"
                            name="address"
                            placeholder="Delivery Address"
                            rows={3}
                            onChange={handleChange}
                          />
                        </div>

                        <button
                          type="submit"
                          className="btn btn-primary btn-register w-100"
                          disabled={loading}
                          onClick={handleSubmit}
                        >
                          {loading ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2"></span>
                              Creating Account...
                            </>
                          ) : (
                            'Create Account'
                          )}
                        </button>

                        <p className="text-center mt-4 mb-0">
                          Already have an account?{' '}
                          <a href="/login" className="login-link">Login here</a>
                        </p>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}