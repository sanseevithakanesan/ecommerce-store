'use client';

import { useSession } from 'next-auth/react';
import { useRouter, usePathname } from 'next/navigation'; // Added usePathname
import { ReactNode, useEffect } from 'react';
import Link from 'next/link';
import { 
  FaTachometerAlt, 
  FaBox, 
  FaTags, 
  FaWarehouse, 
  FaShoppingCart, 
  FaUsers, 
  FaCog, 
  FaSignOutAlt,
  FaBars,
  FaTimes
} from 'react-icons/fa';
import { useState } from 'react';
import { signOut } from 'next-auth/react';

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname(); // Get current pathname
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
      return;
    }

    if (session?.user?.role !== 'ADMIN') {
      router.push('/');
    }
  }, [session, status, router]);

  if (status === 'loading') {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (session?.user?.role !== 'ADMIN') {
    return null;
  }

  const menuItems = [
    { name: 'Dashboard', icon: <FaTachometerAlt />, path: '/admin/dashboard' },
    { name: 'Products', icon: <FaBox />, path: '/admin/products' },
    { name: 'Categories', icon: <FaTags />, path: '/admin/categories' },
    { name: 'Stock Management', icon: <FaWarehouse />, path: '/admin/stock' },
    { name: 'Orders', icon: <FaShoppingCart />, path: '/admin/orders' },
    { name: 'Users', icon: <FaUsers />, path: '/admin/users' },
    { name: 'Settings', icon: <FaCog />, path: '/admin/settings' },
  ];

  return (
    <div className="min-vh-100 bg-light">
      {/* Top Navigation */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow">
        <div className="container-fluid">
          <button
            className="navbar-toggler"
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <FaTimes /> : <FaBars />}
          </button>
          <Link className="navbar-brand fw-bold" href="/admin/dashboard">
            Admin Panel
          </Link>
          <div className="navbar-nav ms-auto">
            <div className="nav-item dropdown">
              <a
                className="nav-link dropdown-toggle d-flex align-items-center"
                href="#"
                role="button"
                data-bs-toggle="dropdown"
              >
                <div className="bg-white rounded-circle d-flex align-items-center justify-content-center me-2" 
                     style={{ width: '30px', height: '30px' }}>
                  <span className="text-primary fw-bold">
                    {session?.user?.name?.charAt(0) || 'A'}
                  </span>
                </div>
                <span>{session?.user?.name}</span>
              </a>
              <ul className="dropdown-menu dropdown-menu-end">
                <li>
                  <Link className="dropdown-item" href="/">
                    <FaTachometerAlt className="me-2" />
                    View Store
                  </Link>
                </li>
                <li><hr className="dropdown-divider" /></li>
                <li>
                  <button
                    className="dropdown-item"
                    onClick={() => signOut({ callbackUrl: '/' })}
                  >
                    <FaSignOutAlt className="me-2" />
                    Logout
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </nav>

      <div className="container-fluid">
        <div className="row">
          {/* Sidebar */}
          <div className={`col-lg-2 col-md-3 sidebar bg-white border-end ${sidebarOpen ? 'd-block' : 'd-none d-md-block'}`}
               style={{ minHeight: 'calc(100vh - 56px)' }}>
            <div className="pt-3">
              {menuItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.path}
                  className={`d-flex align-items-center px-3 py-2 text-decoration-none ${pathname === item.path ? 'bg-primary text-white' : 'text-dark'}`} // Fixed: using pathname instead of router.pathname
                  onClick={() => setSidebarOpen(false)}
                >
                  <span className="me-3">{item.icon}</span>
                  <span>{item.name}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Main Content */}
          <div className="col-lg-10 col-md-9 p-4">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}