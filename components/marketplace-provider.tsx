'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  Vendor,
  Product,
  Order,
  Tour,
  TourBooking,
  LocalBusiness,
  Landmark,
  LevyConfig,
  OrderStatus,
  initialVendors,
  initialProducts,
  initialOrders,
  initialTours,
  initialTourBookings,
  initialLocalBusinesses,
  initialSacredLandmarks,
  initialLevyConfig,
} from '@/lib/marketplace-store';

interface MarketplaceContextType {
  vendors: Vendor[];
  products: Product[];
  orders: Order[];
  tours: Tour[];
  tourBookings: TourBooking[];
  businesses: LocalBusiness[];
  landmarks: Landmark[];
  levyConfig: LevyConfig;

  // Filtered views
  approvedVendors: Vendor[];
  pendingVendors: Vendor[];
  approvedBusinesses: LocalBusiness[];
  pendingBusinesses: LocalBusiness[];

  // Actions
  registerVendor: (data: Omit<Vendor, 'id' | 'approved' | 'rating' | 'createdAt'>) => Vendor;
  approveVendor: (vendorId: string, approve: boolean) => void;
  addProduct: (data: Omit<Product, 'id' | 'createdAt'>) => Product;
  createOrder: (data: {
    buyerName: string;
    buyerEmail: string;
    buyerPhone: string;
    items: Order['items'];
  }) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  addTour: (data: Omit<Tour, 'id' | 'bookedCount' | 'createdAt'>) => Tour;
  bookTour: (data: {
    tourId: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    date: string;
    guestsCount: number;
  }) => TourBooking | null;
  registerBusiness: (data: Omit<LocalBusiness, 'id' | 'approved' | 'createdAt'>) => LocalBusiness;
  approveBusiness: (businessId: string, approve: boolean) => void;
  deleteProduct: (productId: string) => void;
  deleteVendor: (vendorId: string) => void;
  deleteBusiness: (businessId: string) => void;
  updateLevyConfig: (config: LevyConfig) => void;
}

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY_MARKETPLACE = 'igbe_laara_ikorodu_marketplace_state_v1';

export function MarketplaceProvider({ children }: { children: React.ReactNode }) {
  const [vendors, setVendors] = useState<Vendor[]>(initialVendors);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [tours, setTours] = useState<Tour[]>(initialTours);
  const [tourBookings, setTourBookings] = useState<TourBooking[]>(initialTourBookings);
  const [businesses, setBusinesses] = useState<LocalBusiness[]>(initialLocalBusinesses);
  const [landmarks] = useState<Landmark[]>(initialSacredLandmarks);
  const [levyConfig, setLevyConfig] = useState<LevyConfig>(initialLevyConfig);

  // Load state from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY_MARKETPLACE);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.vendors) setVendors(parsed.vendors);
        if (parsed.products) setProducts(parsed.products);
        if (parsed.orders) setOrders(parsed.orders);
        if (parsed.tours) setTours(parsed.tours);
        if (parsed.tourBookings) setTourBookings(parsed.tourBookings);
        if (parsed.businesses) setBusinesses(parsed.businesses);
        if (parsed.levyConfig) setLevyConfig(parsed.levyConfig);
      }
    } catch (e) {
      console.error('Failed to load marketplace state from storage:', e);
    }
  }, []);

  // Save state helper
  const saveState = useCallback(
    (
      newVendors: Vendor[],
      newProducts: Product[],
      newOrders: Order[],
      newTours: Tour[],
      newBookings: TourBooking[],
      newBusinesses: LocalBusiness[],
      newLevy: LevyConfig
    ) => {
      try {
        localStorage.setItem(
          LOCAL_STORAGE_KEY_MARKETPLACE,
          JSON.stringify({
            vendors: newVendors,
            products: newProducts,
            orders: newOrders,
            tours: newTours,
            tourBookings: newBookings,
            businesses: newBusinesses,
            levyConfig: newLevy,
          })
        );
      } catch (e) {
        console.error('Failed to save marketplace state to storage:', e);
      }
    },
    []
  );

  // Filtered views
  const approvedVendors = useMemo(() => vendors.filter((v) => v.approved), [vendors]);
  const pendingVendors = useMemo(() => vendors.filter((v) => !v.approved), [vendors]);
  const approvedBusinesses = useMemo(() => businesses.filter((b) => b.approved), [businesses]);
  const pendingBusinesses = useMemo(() => businesses.filter((b) => !b.approved), [businesses]);

  // Actions
  const registerVendor = useCallback(
    (data: Omit<Vendor, 'id' | 'approved' | 'rating' | 'createdAt'>): Vendor => {
      const newVendor: Vendor = {
        ...data,
        id: `vnd_${Date.now()}`,
        approved: false,
        rating: 5.0,
        createdAt: new Date().toISOString(),
      };

      setVendors((prev) => {
        const updated = [newVendor, ...prev];
        saveState(updated, products, orders, tours, tourBookings, businesses, levyConfig);
        return updated;
      });

      return newVendor;
    },
    [products, orders, tours, tourBookings, businesses, levyConfig, saveState]
  );

  const approveVendor = useCallback(
    (vendorId: string, approve: boolean) => {
      setVendors((prev) => {
        const updated = prev.map((v) => (v.id === vendorId ? { ...v, approved: approve } : v));
        saveState(updated, products, orders, tours, tourBookings, businesses, levyConfig);
        return updated;
      });
    },
    [products, orders, tours, tourBookings, businesses, levyConfig, saveState]
  );

  const addProduct = useCallback(
    (data: Omit<Product, 'id' | 'createdAt'>): Product => {
      const newProduct: Product = {
        ...data,
        id: `prd_${Date.now()}`,
        createdAt: new Date().toISOString(),
      };

      setProducts((prev) => {
        const updated = [newProduct, ...prev];
        saveState(vendors, updated, orders, tours, tourBookings, businesses, levyConfig);
        return updated;
      });

      return newProduct;
    },
    [vendors, orders, tours, tourBookings, businesses, levyConfig, saveState]
  );

  const createOrder = useCallback(
    (data: {
      buyerName: string;
      buyerEmail: string;
      buyerPhone: string;
      items: Order['items'];
    }): Order => {
      const subtotal = data.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const communityLevyAmount = levyConfig.enabled ? Math.round((subtotal * levyConfig.percentage) / 100) : 0;
      const totalAmount = subtotal + communityLevyAmount;

      const newOrder: Order = {
        id: `ord-${Math.floor(100000 + Math.random() * 900000)}`,
        buyerName: data.buyerName,
        buyerEmail: data.buyerEmail,
        buyerPhone: data.buyerPhone,
        items: data.items,
        subtotal,
        communityLevyAmount,
        totalAmount,
        status: 'PROCESSING',
        paymentRef: `PAYSTACK-REF-${Math.floor(10000 + Math.random() * 90000)}`,
        createdAt: new Date().toISOString(),
      };

      setOrders((prevOrders) => {
        const updatedOrders = [newOrder, ...prevOrders];

        // Deduct product stock
        setProducts((prevProducts) => {
          const updatedProducts = prevProducts.map((p) => {
            const bought = data.items.find((it) => it.productId === p.id);
            if (bought) {
              return { ...p, stock: Math.max(0, p.stock - bought.quantity) };
            }
            return p;
          });

          saveState(vendors, updatedProducts, updatedOrders, tours, tourBookings, businesses, levyConfig);
          return updatedProducts;
        });

        return updatedOrders;
      });

      return newOrder;
    },
    [vendors, tours, tourBookings, businesses, levyConfig, saveState]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setOrders((prev) => {
        const updated = prev.map((ord) => (ord.id === orderId ? { ...ord, status } : ord));
        saveState(vendors, products, updated, tours, tourBookings, businesses, levyConfig);
        return updated;
      });
    },
    [vendors, products, tours, tourBookings, businesses, levyConfig, saveState]
  );

  const addTour = useCallback(
    (data: Omit<Tour, 'id' | 'bookedCount' | 'createdAt'>): Tour => {
      const newTour: Tour = {
        ...data,
        id: `tour_${Date.now()}`,
        bookedCount: 0,
        createdAt: new Date().toISOString(),
      };

      setTours((prev) => {
        const updated = [newTour, ...prev];
        saveState(vendors, products, orders, updated, tourBookings, businesses, levyConfig);
        return updated;
      });

      return newTour;
    },
    [vendors, products, orders, tourBookings, businesses, levyConfig, saveState]
  );

  const bookTour = useCallback(
    (data: {
      tourId: string;
      customerName: string;
      customerEmail: string;
      customerPhone: string;
      date: string;
      guestsCount: number;
    }): TourBooking | null => {
      const targetTour = tours.find((t) => t.id === data.tourId);
      if (!targetTour) return null;

      const newBooking: TourBooking = {
        id: `tbk-${Math.floor(10000 + Math.random() * 90000)}`,
        tourId: data.tourId,
        tourTitle: targetTour.title.en,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        date: data.date,
        guestsCount: data.guestsCount,
        totalPrice: targetTour.pricePerPerson * data.guestsCount,
        status: 'CONFIRMED',
        createdAt: new Date().toISOString(),
      };

      setTourBookings((prevBookings) => {
        const updatedBookings = [newBooking, ...prevBookings];

        setTours((prevTours) => {
          const updatedTours = prevTours.map((t) =>
            t.id === data.tourId ? { ...t, bookedCount: t.bookedCount + data.guestsCount } : t
          );
          saveState(vendors, products, orders, updatedTours, updatedBookings, businesses, levyConfig);
          return updatedTours;
        });

        return updatedBookings;
      });

      return newBooking;
    },
    [tours, vendors, products, orders, businesses, levyConfig, saveState]
  );

  const registerBusiness = useCallback(
    (data: Omit<LocalBusiness, 'id' | 'approved' | 'createdAt'>): LocalBusiness => {
      const newBiz: LocalBusiness = {
        ...data,
        id: `biz_${Date.now()}`,
        approved: false,
        createdAt: new Date().toISOString(),
      };

      setBusinesses((prev) => {
        const updated = [newBiz, ...prev];
        saveState(vendors, products, orders, tours, tourBookings, updated, levyConfig);
        return updated;
      });

      return newBiz;
    },
    [vendors, products, orders, tours, tourBookings, levyConfig, saveState]
  );

  const approveBusiness = useCallback(
    (businessId: string, approve: boolean) => {
      setBusinesses((prev) => {
        const updated = prev.map((b) => (b.id === businessId ? { ...b, approved: approve } : b));
        saveState(vendors, products, orders, tours, tourBookings, updated, levyConfig);
        return updated;
      });
    },
    [vendors, products, orders, tours, tourBookings, levyConfig, saveState]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      setProducts((prev) => {
        const updated = prev.filter((p) => p.id !== productId);
        saveState(vendors, updated, orders, tours, tourBookings, businesses, levyConfig);
        return updated;
      });
    },
    [vendors, orders, tours, tourBookings, businesses, levyConfig, saveState]
  );

  const deleteVendor = useCallback(
    (vendorId: string) => {
      setVendors((prev) => {
        const updated = prev.filter((v) => v.id !== vendorId);
        saveState(updated, products, orders, tours, tourBookings, businesses, levyConfig);
        return updated;
      });
    },
    [products, orders, tours, tourBookings, businesses, levyConfig, saveState]
  );

  const deleteBusiness = useCallback(
    (businessId: string) => {
      setBusinesses((prev) => {
        const updated = prev.filter((b) => b.id !== businessId);
        saveState(vendors, products, orders, tours, tourBookings, updated, levyConfig);
        return updated;
      });
    },
    [vendors, products, orders, tours, tourBookings, levyConfig, saveState]
  );

  const updateLevyConfig = useCallback(
    (config: LevyConfig) => {
      setLevyConfig(config);
      saveState(vendors, products, orders, tours, tourBookings, businesses, config);
    },
    [vendors, products, orders, tours, tourBookings, businesses, saveState]
  );

  return (
    <MarketplaceContext.Provider
      value={{
        vendors,
        products,
        orders,
        tours,
        tourBookings,
        businesses,
        landmarks,
        levyConfig,
        approvedVendors,
        pendingVendors,
        approvedBusinesses,
        pendingBusinesses,
        registerVendor,
        approveVendor,
        addProduct,
        createOrder,
        updateOrderStatus,
        addTour,
        bookTour,
        registerBusiness,
        approveBusiness,
        deleteProduct,
        deleteVendor,
        deleteBusiness,
        updateLevyConfig,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const context = useContext(MarketplaceContext);
  if (!context) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return context;
}
