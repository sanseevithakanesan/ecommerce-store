'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {FaEnvelope, FaLock } from 'react-icons/fa';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      setLoading(true);
      const result = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        toast.error('Invalid email or password');
      } else {
        toast.success('Login successful!');
        router.push('/');
        router.refresh();
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="login-page-wrapper">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-10 col-xl-9">
              <div className="login-card-custom">
                <div className="row g-0">
                  
                  {/* Brand Side */}
                  <div className="col-lg-5 d-none d-lg-block">
                    <div className="brand-side-login">
                      <div className="brand-content-login">
                        <div className="brand-logo-login">
                          <i className="bi bi-shop"></i>
                        </div>
                        <h2 className="display-5 fw-bold mb-3">ShopHub</h2>
                        <p className="lead mb-5">Your favorite shopping destination with thousands of products!</p>
                        
                        <div className="stat-card-login">
                          <div className="stat-number-login">50K+</div>
                          <div className="mt-2">Happy Customers</div>
                        </div>
                        
                        <div className="stat-card-login">
                          <div className="stat-number-login">100K+</div>
                          <div className="mt-2">Products Available</div>
                        </div>
                        
                        <div className="stat-card-login">
                          <div className="stat-number-login">24/7</div>
                          <div className="mt-2">Customer Support</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Form Side */}
                  <div className="col-lg-7">
                    <div className="form-side-login">
                      <div className="text-center mb-4">
                        <span className="welcome-badge-login">Welcome Back</span>
                        <h2 className="fw-bold mt-3 mb-2">Login to Your Account</h2>
                        <p className="text-muted">Enter your credentials to continue</p>
                      </div>

                      <form onSubmit={handleSubmit(onSubmit)}>
                        <div className="mb-3">
                          <label htmlFor="email" className="form-label form-label-custom">
                            <FaEnvelope className="me-2" />
                            Email Address
                          </label>
                          <input
                            type="email"
                            className={`form-control form-control-login ${errors.email ? 'is-invalid' : ''}`}
                            id="email"
                            placeholder="Enter your email"
                            {...register('email')}
                          />
                          {errors.email && (
                            <div className="invalid-feedback">
                              {errors.email.message}
                            </div>
                          )}
                        </div>

                        <div className="mb-4">
                          <label htmlFor="password" className="form-label form-label-custom">
                            <FaLock className="me-2" />
                            Password
                          </label>
                          <input
                            type="password"
                            className={`form-control form-control-login ${errors.password ? 'is-invalid' : ''}`}
                            id="password"
                            placeholder="Enter your password"
                            {...register('password')}
                          />
                          {errors.password && (
                            <div className="invalid-feedback">
                              {errors.password.message}
                            </div>
                          )}
                          <div className="text-end mt-2">
                            <Link href="/forgot-password" className="forgot-link-custom">
                              Forgot password?
                            </Link>
                          </div>
                        </div>

                        <div className="d-grid mb-4">
                          <button
                            type="submit"
                            className="btn btn-primary btn-login-custom"
                            disabled={loading}
                          >
                            {loading ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2" />
                                Signing in...
                              </>
                            ) : (
                              'Sign In'
                            )}
                          </button>
                        </div>
                        <div className="text-center">
                          <p className="text-muted">
                            Don't have an account?{' '}
                            <Link href="/register" className="signup-link-custom">
                              Sign up
                            </Link>
                          </p>
                        </div>
                      </form>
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