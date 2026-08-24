export const mockAdminAccount = {
  email: 'admin@houseops.com',
  password: 'password123', // mock only — never do this with a real backend
  name: 'Admin User',
  /** Toggle to true to exercise the "just registered, not yet verified" path on every login. */
  requiresVerification: false,
};

/** The OTP that always "works" in the mock — shown nowhere in the UI, documented here for testers. */
export const MOCK_OTP_CODE = '123456';
