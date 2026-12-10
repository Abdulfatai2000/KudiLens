import React from 'react';
import { Tabs,router } from 'expo-router';
import { BottomTabBar } from '@/components/navigation/BottomTabBar';
export default function TabsLayout(){return <Tabs screenOptions={{headerShown:false}} tabBar={({state,navigation})=><BottomTabBar activeTab={(state.routes[state.index]?.name??'index') as any} onSelectTab={(tab)=>navigation.navigate(tab)} onPressAdd={()=>router.push('/(tabs)/add-expense')}/>}><Tabs.Screen name="index"/><Tabs.Screen name="history"/><Tabs.Screen name="add-expense" options={{href:null}}/><Tabs.Screen name="budgets"/><Tabs.Screen name="settings"/></Tabs>;}
