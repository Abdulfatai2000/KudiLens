export interface OnboardingSecurityDraft {
  password: string;
  securityQuestion: string;
  securityAnswer: string;
}

let currentDraft: OnboardingSecurityDraft | null = null;

export const onboardingDraftStore = {
  setSecurityDraft(draft: OnboardingSecurityDraft): void {
    currentDraft = { ...draft };
  },

  getSecurityDraft(): OnboardingSecurityDraft | null {
    return currentDraft ? { ...currentDraft } : null;
  },

  clear(): void {
    currentDraft = null;
  },
};
