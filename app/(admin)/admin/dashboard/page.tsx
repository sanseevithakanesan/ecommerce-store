'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import {
  FaBox,
  FaShoppingCart,
  FaUsers,
  FaRupeeSign,
  FaExclamationTriangle,
} from 'react-icons/fa';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [stats, setStats] = useState(
    {
    totalSales: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalUsers: 0,
    lowStockCount: 0,
  }
);


type DoughnutChartData = {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor: string[];
    borderColor: string[];
    borderWidth: number;
  }[];
};


type revenueChartData = {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor: string;
    borderColor: string;
    tension: number;
  
  }[];
};
  
  
  const [loading, setLoading] = useState(true);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<any[]>([]);
  const [salesData, setSalesData] = useState<DoughnutChartData>({
    labels: [],
    datasets: [],
  });

  const [revenueData, setRevenueData] = useState<revenueChartData>({
    labels: [],
    datasets: [],
  });
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
      return;
    }

    if (session?.user?.role !== 'ADMIN') {
      router.push('/');
      return;
    }

    fetchDashboardData();
  }, [session, status, ]);

  const fetchDashboardData = async () => {
    try {
      const [
        ordersRes
      ] = await Promise.all([
         fetch('/api/admin/orders'),
      ]);

      const ordersData = await ordersRes.json();
     
      setRecentOrders(ordersData.orders);

      const [dashboardRes,sales,revenue] = await Promise.all([
        fetch('/api/admin/orders',{
          method:'POST',
          headers: { 'Content-Type': 'application/json' },
          body:JSON.stringify({type:'getDashboardData'})
        }),
        fetch('/api/admin/orders',{
          method:'POST',
          headers: { 'Content-Type': 'application/json' },
          body:JSON.stringify({type:'getSalesByCategoryData'})
        }),
        fetch('/api/admin/orders',{
          method:"POST",
          headers: { 'Content-Type': 'application/json' },
          body:JSON.stringify({type:'getRevenue'})

        })
      ]);
      const dashboardResult = await dashboardRes.json();
      const salesResult =   await sales.json();
      const  revenueRes = await revenue.json();
      const chartData = {
        labels: salesResult.salesCategory.map((item: any) => item.category_name),
        datasets: [
          {
            label: 'Sales by Category',
            data: salesResult.salesCategory.map((item: any) => item.salesByCategory),
            backgroundColor: [
              'rgba(255, 99, 132, 0.6)',
              'rgba(54, 162, 235, 0.6)',
              'rgba(255, 206, 86, 0.6)',
              'rgba(75, 192, 192, 0.6)',
            ],
            borderColor: [
              'rgba(255, 99, 132, 1)',
              'rgba(54, 162, 235, 1)',
              'rgba(255, 206, 86, 1)',
              'rgba(75, 192, 192, 1)',
            ],
            borderWidth: 1,
          },
        ],
      };

      const revenueData  = {
        labels: revenueRes.revenueByMonth.map((item:any) => item.month),
        datasets: [
          {
            label: 'Revenue',
            data: revenueRes.revenueByMonth.map((item:any) => item.revenue),
            backgroundColor: 'rgba(75, 192, 192, 0.2)',
            borderColor: 'rgb(75, 192, 192)',
            tension: 0.4,
          },
        ],
      }
      

      setRevenueData(revenueData)
      setSalesData(chartData);

    
      setStats({
        totalSales: dashboardResult.totalSales?.[0]?.totalsales ?? 0, 
        totalOrders: dashboardResult.totalOrders?.[0]?.totalOrders ?? 0, 
        totalProducts: dashboardResult.totalProducts?.[0]?.totalProducts ?? 0, 
        totalUsers: dashboardResult.totalUsers?.[0]?.totalUser ?? 0, 
        lowStockCount: dashboardResult.lowStockCount?.[0]?.low_stock_alert ?? 0,
      }) 
      console.log(dashboardResult)
      //setStats(dashboardResult);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  // Chart data




  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h2">Dashboard</h1>
        <div className="text-muted">
          Welcome back, {session?.user?.name}!
        </div>
      </div>

      {/* Stats Cards */}
      <div className="row mb-4">
        <div className="col-md-6 col-lg-2 mb-3">
          <div className="card border-0 bg-primary text-white shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-subtitle mb-2">Total Sales</h6>
                  <h3 className="card-title">₹{stats.totalSales}</h3>
                </div>
                <FaRupeeSign size={30} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-lg-2 mb-3">
          <div className="card border-0 bg-success text-white shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-subtitle mb-2">Total Orders</h6>
                  <h3 className="card-title">{stats.totalOrders}</h3>
                </div>
                <FaShoppingCart size={30} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-lg-2 mb-3">
          <div className="card border-0 bg-info text-white shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-subtitle mb-2">Total Products</h6>
                  <h3 className="card-title">{stats.totalProducts}</h3>
                </div>
                <FaBox size={30} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-lg-2 mb-3">
          <div className="card border-0 bg-warning text-white shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-subtitle mb-2">Total Users</h6>
                  <h3 className="card-title">{stats.totalUsers}</h3>
                </div>
                <FaUsers size={30} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6 col-lg-2 mb-3">
          <div className="card border-0 bg-danger text-white shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-subtitle mb-2">Low Stock</h6>
                  <h3 className="card-title">{stats.lowStockCount}</h3>
                </div>
                <FaExclamationTriangle size={30} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="row mb-4">
        <div className="col-lg-8 mb-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h5 className="card-title">Revenue Overview</h5>
              <div style={{ height: '300px' }}>
                <Line 
                  data={revenueData} 
                  options={{ 
                    responsive: true,
                    maintainAspectRatio: false,
                  }} 
                />
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-4 mb-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h5 className="card-title">Sales by Category</h5>
              <div style={{ height: '300px' }}>
                <Doughnut 
                  data={salesData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders & Low Stock */}
      <div className="row">
        <div className="col-lg-8 mb-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="card-title mb-0">Recent Orders</h5>
                <a href="/admin/orders" className="btn btn-sm btn-outline-primary">
                  View All
                </a>
              </div>
              
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* <tr>{recentOrders}</tr> */}
                    {recentOrders.map((order) => (
                      <tr key={order.order_id}>
                        <td>
                          <a 
                            href={`/admin/orders/${order.order_id}`}
                            className="text-decoration-none"
                          >
                            {order.order_number}
                          </a>
                        </td>
                        <td>{order.user.name}</td>
                        <td>₹{order.order_total}</td>
                        <td>
                          <span className={`badge bg-${getStatusColor(order.status)}`}>
                            {order.order_status}
                          </span>
                        </td>
                        <td>{new Date(order.order_created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-4 mb-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="card-title mb-0">Low Stock Alert</h5>
                <a href="/admin/stock" className="btn btn-sm btn-outline-danger">
                  Manage Stock
                </a>
              </div>
              
              <div className="list-group">
                {lowStockProducts.map((product) => (
                  <a
                    key={product.id}
                    href={`/admin/products/edit/${product.id}`}
                    className="list-group-item list-group-item-action"
                  >
                    <div className="d-flex w-100 justify-content-between">
                      <h6 className="mb-1">{product.title}</h6>
                      <small className="text-danger">
                        {product.stock} left
                      </small>
                    </div>
                    <small className="text-muted">
                      Alert at: {product.low_stock_alert}
                    </small>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function getStatusColor(status: string): string {
  switch (status?.toLowerCase()) {
    case 'pending':
      return 'warning';
    case 'processing':
      return 'info';
    case 'shipped':
      return 'primary';
    case 'delivered':
      return 'success';
    case 'cancelled':
      return 'danger';
    default:
      return 'secondary';
  }
}