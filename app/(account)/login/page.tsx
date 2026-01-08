// 'use client';

// import { useState } from 'react';
// import { signIn } from 'next-auth/react';
// import { useRouter } from 'next/navigation';
// import Link from 'next/link';
// import { useForm } from 'react-hook-form';
// import { zodResolver } from '@hookform/resolvers/zod';
// import { z } from 'zod';
// import toast from 'react-hot-toast';
// import { FaGoogle, FaFacebook, FaEnvelope, FaLock } from 'react-icons/fa';

// const loginSchema = z.object({
//   email: z.string().email('Invalid email address'),
//   password: z.string().min(6, 'Password must be at least 6 characters'),
// });

// type LoginFormData = z.infer<typeof loginSchema>;

// export default function LoginPage() {
//   const router = useRouter();
//   const [loading, setLoading] = useState(false);
  
//   const {
//     register,
//     handleSubmit,
//     formState: { errors },
//   } = useForm<LoginFormData>({
//     resolver: zodResolver(loginSchema),
//   });

//   const onSubmit = async (data: LoginFormData) => {
//     try {
//       setLoading(true);
      
//       const result = await signIn('credentials', {
//         email: data.email,
//         password: data.password,
//         redirect: false,
//       });

//       if (result?.error) {
//         toast.error('Invalid email or password');
//       } else {
//         toast.success('Login successful!');
//         router.push('/');
//         router.refresh();
//       }
//     } catch (error) {
//       toast.error('Something went wrong');
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="container py-5">
//       <div className="row justify-content-center">
//         <div className="col-md-8 col-lg-6">
//           <div className="card border-0 shadow-sm">
//             <div className="card-body p-5">
//               <div className="text-center mb-4">
//                 <h2 className="fw-bold">Welcome Back</h2>
//                 <p className="text-muted">Sign in to your account</p>
//               </div>

//               <form onSubmit={handleSubmit(onSubmit)}>
//                 <div className="mb-3">
//                   <label htmlFor="email" className="form-label">
//                     <FaEnvelope className="me-2" />
//                     Email Address
//                   </label>
//                   <input
//                     type="email"
//                     className={`form-control ${errors.email ? 'is-invalid' : ''}`}
//                     id="email"
//                     placeholder="Enter your email"
//                     {...register('email')}
//                   />
//                   {errors.email && (
//                     <div className="invalid-feedback">
//                       {errors.email.message}
//                     </div>
//                   )}
//                 </div>

//                 <div className="mb-4">
//                   <label htmlFor="password" className="form-label">
//                     <FaLock className="me-2" />
//                     Password
//                   </label>
//                   <input
//                     type="password"
//                     className={`form-control ${errors.password ? 'is-invalid' : ''}`}
//                     id="password"
//                     placeholder="Enter your password"
//                     {...register('password')}
//                   />
//                   {errors.password && (
//                     <div className="invalid-feedback">
//                       {errors.password.message}
//                     </div>
//                   )}
//                   <div className="text-end mt-2">
//                     <Link href="/forgot-password" className="text-decoration-none">
//                       Forgot password?
//                     </Link>
//                   </div>
//                 </div>

//                 <div className="d-grid mb-4">
//                   <button
//                     type="submit"
//                     className="btn btn-primary btn-lg"
//                     disabled={loading}
//                   >
//                     {loading ? (
//                       <>
//                         <span className="spinner-border spinner-border-sm me-2" />
//                         Signing in...
//                       </>
//                     ) : (
//                       'Sign In'
//                     )}
//                   </button>
//                 </div>

//                 <div className="text-center mb-4">
//                   <div className="position-relative">
//                     <hr />
//                     <span className="position-absolute top-50 start-50 translate-middle bg-white px-3 text-muted">
//                       Or continue with
//                     </span>
//                   </div>
//                 </div>

//                 <div className="row g-3 mb-4">
//                   <div className="col">
//                     <button
//                       type="button"
//                       className="btn btn-outline-danger w-100"
//                       onClick={() => signIn('google')}
//                     >
//                       <FaGoogle className="me-2" />
//                       Google
//                     </button>
//                   </div>
//                   <div className="col">
//                     <button
//                       type="button"
//                       className="btn btn-outline-primary w-100"
//                       onClick={() => signIn('facebook')}
//                     >
//                       <FaFacebook className="me-2" />
//                       Facebook
//                     </button>
//                   </div>
//                 </div>

//                 <div className="text-center">
//                   <p className="text-muted">
//                     Don't have an account?{' '}
//                     <Link href="/register" className="text-decoration-none fw-bold">
//                       Sign up
//                     </Link>
//                   </p>
//                 </div>
//               </form>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { FaGoogle, FaFacebook, FaEnvelope, FaLock } from 'react-icons/fa';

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
      <style>{`
        .login-page-wrapper {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          padding: 60px 0;
        }
        
        .login-card-custom {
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
        
        .brand-side-login {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 60px 40px;
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: center;
          min-height: 600px;
        }
        
        .brand-side-login::before {
          content: '';
          position: absolute;
          width: 400px;
          height: 400px;
          background: rgba(255,255,255,0.1);
          border-radius: 50%;
          top: -200px;
          right: -200px;
        }
        
        .brand-side-login::after {
          content: '';
          position: absolute;
          width: 300px;
          height: 300px;
          background: rgba(255,255,255,0.1);
          border-radius: 50%;
          bottom: -150px;
          left: -150px;
        }
        
        .brand-content-login {
          position: relative;
          z-index: 1;
        }
        
        .brand-logo-login {
          font-size: 4rem;
          margin-bottom: 30px;
          animation: bounce 2s infinite;
        }
        
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        
        .stat-card-login {
          background: rgba(255,255,255,0.15);
          padding: 25px;
          border-radius: 15px;
          margin-bottom: 20px;
          backdrop-filter: blur(10px);
          transition: all 0.3s ease;
        }
        
        .stat-card-login:hover {
          background: rgba(255,255,255,0.25);
          transform: translateY(-5px);
        }
        
        .stat-number-login {
          font-size: 2.5rem;
          font-weight: bold;
          line-height: 1;
        }
        
        .form-side-login {
          padding: 60px 50px;
        }
        
        .welcome-badge-login {
          display: inline-block;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 8px 20px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 20px;
        }
        
        .form-label-custom {
          font-weight: 600;
          color: #333;
          margin-bottom: 10px;
          font-size: 15px;
        }
        
        .form-control-login {
          height: 55px;
          border: 2px solid #e8e8e8;
          border-radius: 15px;
          padding-left: 20px;
          font-size: 15px;
          transition: all 0.3s ease;
        }
        
        .form-control-login:focus {
          border-color: #667eea;
          box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.15);
        }
        
        .form-control-login.is-invalid {
          border-color: #dc3545;
        }
        
        .btn-login-custom {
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
        
        .btn-login-custom:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow: 0 15px 35px rgba(102, 126, 234, 0.4);
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        
        .btn-login-custom:disabled {
          opacity: 0.6;
        }
        
        .btn-social-custom {
          height: 50px;
          border: 2px solid;
          border-radius: 12px;
          font-weight: 600;
          transition: all 0.3s ease;
        }
        
        .btn-social-custom:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(0,0,0,0.1);
        }
        
        .forgot-link-custom {
          color: #667eea;
          text-decoration: none;
          font-weight: 500;
          transition: all 0.3s ease;
        }
        
        .forgot-link-custom:hover {
          color: #764ba2;
          text-decoration: underline;
        }
        
        .signup-link-custom {
          color: #667eea;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.3s ease;
        }
        
        .signup-link-custom:hover {
          color: #764ba2;
          text-decoration: underline;
        }
        
        .divider-login {
          position: relative;
          text-align: center;
          margin: 30px 0;
        }
        
        .divider-login::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 0;
          right: 0;
          height: 1px;
          background: #e8e8e8;
        }
        
        .divider-login span {
          position: relative;
          background: white;
          padding: 0 20px;
          color: #999;
          font-size: 14px;
        }
        
        @media (max-width: 991px) {
          .brand-side-login {
            min-height: auto;
            padding: 40px 30px;
          }
          
          .form-side-login {
            padding: 40px 30px;
          }
        }
      `}</style>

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

                        <div className="divider-login">
                          <span>Or continue with</span>
                        </div>

                        <div className="row g-3 mb-4">
                          <div className="col">
                            <button
                              type="button"
                              className="btn btn-outline-danger btn-social-custom w-100"
                              onClick={() => signIn('google')}
                            >
                              <FaGoogle className="me-2" />
                              Google
                            </button>
                          </div>
                          <div className="col">
                            <button
                              type="button"
                              className="btn btn-outline-primary btn-social-custom w-100"
                              onClick={() => signIn('facebook')}
                            >
                              <FaFacebook className="me-2" />
                              Facebook
                            </button>
                          </div>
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