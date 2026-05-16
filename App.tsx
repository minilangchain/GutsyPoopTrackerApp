import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LogsProvider } from './context/LogsContext';
import { migrateDatabase } from './lib/db';
import HistoryScreen from './screens/HistoryScreen';
import HomeScreen from './screens/HomeScreen';

function RootSwitcher() {
  const [route, setRoute] = useState<'home' | 'history'>('home');

  if (route === 'history') {
    return <HistoryScreen onBack={() => setRoute('home')} />;
  }
  return <HomeScreen onOpenHistory={() => setRoute('history')} />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SQLiteProvider databaseName="gutsy.db" onInit={migrateDatabase}>
        <LogsProvider>
          <RootSwitcher />
        </LogsProvider>
      </SQLiteProvider>
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}
