import { createContext, useContext, useState, useEffect } from 'react';
import { serviceRates as initialRates, dummySettings as initialSettings } from '../data/dummyData';
import { api } from '../lib/api';
import { useAuth } from './AuthContext';

const SettingsContext = createContext(null);

export const SettingsProvider = ({ children }) => {
  const { role } = useAuth();
  
  const [generalInfo, setGeneralInfo] = useState({
    hubName: "TractorLink Admin HQ",
    hubLocation: "Ludhiana Central Command",
    supportEmail: "support@dummy.com",
    contactEmail: "ops@dummy.com"
  });

  const [fuelMetrics, setFuelMetrics] = useState({
    dieselPrice: initialSettings.dieselPrice,
    lastUpdated: new Date().toISOString()
  });

  const [distanceSettings, setDistanceSettings] = useState({
    baseDistance: 5, // km included in base price
    perKmRate: initialSettings.distanceChargePerKm,
    minCharge: 150
  });

  const [serviceRates, setServiceRates] = useState(initialRates);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const result = await api.farmer.listServices();
        if (result.success) {
          const rates = {};
          result.data.forEach(s => {
            const label = s.name.charAt(0).toUpperCase() + s.name.slice(1);
            rates[label] = s.baseRatePerHectare;
          });
          setServiceRates(rates);
        }
      } catch (error) {
        if (!error.message.includes('permission')) {
          console.error('Failed to fetch services:', error);
        }
      }
    };

    if (role === 'farmer') {
      fetchServices();
    }
  }, [role]);

  const [maintenanceSettings, setMaintenanceSettings] = useState({
    serviceIntervalHours: 250,
    urgentAlertThreshold: 50
  });

  const updateGeneral = (data) => setGeneralInfo(prev => ({ ...prev, ...data }));
  
  const updateFuelPrice = (price) => setFuelMetrics({
    dieselPrice: parseFloat(price),
    lastUpdated: new Date().toISOString()
  });

  const updateDistance = (data) => setDistanceSettings(prev => ({ ...prev, ...data }));
  
  const updateServiceRates = (newRates) => setServiceRates(prev => ({ ...prev, ...newRates }));

  const updateMaintenance = (data) => setMaintenanceSettings(prev => ({ ...prev, ...data }));

  // Helper function to calculate total price
  const calculateBookingPrice = (serviceType, landSize, distanceKm) => {
    const ratePerHa = serviceRates[serviceType] || 0;
    const baseTotal = parseFloat(landSize || 0) * ratePerHa;
    
    let distanceSurcharge = 0;
    if (distanceKm > distanceSettings.baseDistance) {
      distanceSurcharge = (distanceKm - distanceSettings.baseDistance) * distanceSettings.perKmRate;
    }
    
    // Apply minimum distance charge if surcharge exists but is low
    if (distanceSurcharge > 0 && distanceSurcharge < distanceSettings.minCharge) {
      distanceSurcharge = distanceSettings.minCharge;
    }

    return {
      basePrice: baseTotal,
      distanceSurcharge: distanceSurcharge,
      total: baseTotal + distanceSurcharge
    };
  };

  const value = {
    generalInfo,
    fuelMetrics,
    distanceSettings,
    serviceRates,
    maintenanceSettings,
    updateGeneral,
    updateFuelPrice,
    updateDistance,
    updateServiceRates,
    updateMaintenance,
    calculateBookingPrice
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
