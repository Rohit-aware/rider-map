import React, { createContext, useContext, useCallback } from 'react';
import { useTrackingStore } from '../../ride/store/trackingStore';

interface SimulationContextType {
  isSimulationMode: boolean;
  toggleSimulationMode: () => void;
}

const SimulationContext = createContext<SimulationContextType | undefined>(undefined);

export const SimulationDevToolsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isSimulationMode = useTrackingStore((s) => s.isSimulationMode);
  const setSimulationMode = useTrackingStore((s) => s.setSimulationMode);

  const toggleSimulationMode = useCallback(() => {
    setSimulationMode(!isSimulationMode);
  }, [isSimulationMode, setSimulationMode]);

  return (
    <SimulationContext.Provider value={{ isSimulationMode, toggleSimulationMode }}>
      {children}
    </SimulationContext.Provider>
  );
};

export const useSimulation = () => {
  const context = useContext(SimulationContext);
  if (!context) {
    throw new Error('useSimulation must be used within a SimulationDevToolsProvider');
  }
  return context;
};

export const DebugFeatureGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isSimulationMode } = useSimulation();
  
  if (__DEV__ && isSimulationMode) {
    return <>{children}</>;
  }
  
  return null;
};
