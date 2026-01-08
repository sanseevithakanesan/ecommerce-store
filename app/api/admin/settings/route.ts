import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

// Define types
interface Setting {
  id: number;
  setting_key: string;
  setting_value: string;
  updated_at: Date;
}

interface GeneralSettings {
  storeName: string;
  storeEmail: string;
  storePhone: string;
  storeAddress: string;
  taxPercentage: number;
  shippingCharge: number;
  freeShippingLimit: number;
}

interface PaymentMethods {
  cod: boolean;
  stripe: boolean;
  razorpay: boolean;
}

interface StockAlerts {
  enabled: boolean;
  threshold: number;
  emailNotifications: boolean;
}

interface SettingsUpdate {
  key: string;
  value: string;
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get general settings - MySQL2 returns [rows, fields]
    const result = await query<any>(`
      SELECT * FROM settings
    `);

    // Extract rows from result
    const settings: Setting[] = Array.isArray(result) && result[0] ? result[0] : [];

    // Helper function to get setting value with type safety
    const getSettingValue = (key: string, defaultValue: string): string => {
      const setting = settings.find((s: Setting) => s.setting_key === key);
      return setting?.setting_value || defaultValue;
    };

    // Get payment methods from settings
    const generalSettings: GeneralSettings = {
      storeName: getSettingValue('store_name', 'E-Store'),
      storeEmail: getSettingValue('store_email', 'support@estore.com'),
      storePhone: getSettingValue('store_phone', '+91 98765 43210'),
      storeAddress: getSettingValue('store_address', '123 Street, City, State, Country'),
      taxPercentage: parseInt(getSettingValue('tax_percentage', '18')),
      shippingCharge: parseInt(getSettingValue('shipping_charge', '50')),
      freeShippingLimit: parseInt(getSettingValue('free_shipping_limit', '500')),
    };

    const paymentMethods: PaymentMethods = {
      cod: getSettingValue('cod_enabled', 'true') === 'true',
      stripe: getSettingValue('stripe_enabled', 'false') === 'true',
      razorpay: getSettingValue('razorpay_enabled', 'false') === 'true',
    };

    const stockAlerts: StockAlerts = {
      enabled: getSettingValue('stock_alerts_enabled', 'true') === 'true',
      threshold: parseInt(getSettingValue('stock_alert_threshold', '10')),
      emailNotifications: getSettingValue('stock_email_notifications', 'true') === 'true',
    };

    const storeLogo = getSettingValue('store_logo', '');

    return NextResponse.json({
      general: generalSettings,
      paymentMethods,
      stockAlerts,
      storeLogo,
    });

  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { general, paymentMethods, stockAlerts, storeLogo } = body;

    // Update settings in database
    const updates: SettingsUpdate[] = [
      { key: 'store_name', value: general.storeName },
      { key: 'store_email', value: general.storeEmail || 'support@estore.com' },
      { key: 'store_phone', value: general.storePhone || '+91 98765 43210' },
      { key: 'store_address', value: general.storeAddress || '123 Street, City, State, Country' },
      { key: 'tax_percentage', value: general.taxPercentage.toString() },
      { key: 'shipping_charge', value: general.shippingCharge.toString() },
      { key: 'free_shipping_limit', value: general.freeShippingLimit.toString() },
      { key: 'cod_enabled', value: paymentMethods.cod ? 'true' : 'false' },
      { key: 'stripe_enabled', value: paymentMethods.stripe ? 'true' : 'false' },
      { key: 'razorpay_enabled', value: paymentMethods.razorpay ? 'true' : 'false' },
      { key: 'store_logo', value: storeLogo || '' },
      { key: 'stock_alerts_enabled', value: stockAlerts.enabled ? 'true' : 'false' },
      { key: 'stock_alert_threshold', value: stockAlerts.threshold.toString() },
      { key: 'stock_email_notifications', value: stockAlerts.emailNotifications ? 'true' : 'false' },
    ];

    console.log('updates',updates)

    for (const update of updates) {
      await query(
        `INSERT INTO settings (setting_key, setting_value) 
         VALUES (?, ?) 
         ON DUPLICATE KEY UPDATE setting_value = ?`,
        [update.key, update.value, update.value]
      );
    }

    return NextResponse.json({
      message: 'Settings updated successfully',
    });

  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}