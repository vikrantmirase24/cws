import React, { useMemo, useReducer } from 'react';

import { DataContext } from './data-context'; 
import { globalData, dataReducer } from './initialState';

export function DataProvider({ children }) {
  const [state, dispatch] = useReducer(dataReducer, globalData);

  const contextValue = useMemo(() => ({ state, dispatch }), [state, dispatch]);

  return <DataContext.Provider value={contextValue}>{children}</DataContext.Provider>;
}
