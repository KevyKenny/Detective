import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MainStackParamList } from './types';
import { HomeScreen } from '../../features/home/screens/HomeScreen';
import { CreateCaseScreen } from '../../features/cases/screens/CreateCaseScreen';
import { ActiveCaseScreen } from '../../features/cases/screens/ActiveCaseScreen';
import { EvidenceScreen } from '../../features/evidence/screens/EvidenceScreen';
import { SuspectsScreen } from '../../features/suspects/screens/SuspectsScreen';
import { WitnessesScreen } from '../../features/witnesses/screens/WitnessesScreen';
import { InterrogationScreen } from '../../features/interrogation/screens/InterrogationScreen';
import { DetectiveNotebookScreen } from '../../features/notebook/screens/DetectiveNotebookScreen';
import { CaseSummaryScreen } from '../../features/cases/screens/CaseSummaryScreen';
import { ProfileScreen } from '../../features/profile/screens/ProfileScreen';
import { colors } from '../../theme';

const Stack = createNativeStackNavigator<MainStackParamList>();

export function MainNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="CreateCase" component={CreateCaseScreen} />
      <Stack.Screen name="ActiveCase" component={ActiveCaseScreen} />
      <Stack.Screen name="Evidence" component={EvidenceScreen} />
      <Stack.Screen name="Suspects" component={SuspectsScreen} />
      <Stack.Screen name="Witnesses" component={WitnessesScreen} />
      <Stack.Screen name="Interrogation" component={InterrogationScreen} />
      <Stack.Screen name="Notebook" component={DetectiveNotebookScreen} />
      <Stack.Screen name="CaseSummary" component={CaseSummaryScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
    </Stack.Navigator>
  );
}
