export type RootStackParamList = {
  Splash: undefined;
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainStackParamList = {
  Home: undefined;
  CreateCase: undefined;
  ActiveCase: { caseId: string };
  Evidence: { caseId: string };
  Suspects: { caseId: string };
  Witnesses: { caseId: string };
  Interrogation: { caseId: string; npcId: string; npcType: 'suspect' | 'witness'; npcName: string };
  Notebook: { caseId: string };
  CaseSummary: { caseId: string };
  Profile: undefined;
};
