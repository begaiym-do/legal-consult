// In-memory stand-in for the lawyer's Supabase client (auth + MFA TOTP) for tests of server/auth/*.
// Codes are plain strings set by the test: device.code is the «current code» of that device.
export function fakeSupabase({ email = 'lawyer@example.com', password = 'Secret-2026', role = 'lawyer', devices = [] } = {}) {
  const state = {
    signedIn: false, aal: 'aal1', signOuts: [], updatedPassword: null, otpValid: true,
    factors: devices.map((d, i) => ({ id: `f${i}`, friendly_name: d.name, factor_type: 'totp', status: 'verified', created_at: `2026-12-0${i + 1}T00:00:00Z`, code: d.code }))
  };
  let next = state.factors.length;
  const verified = () => state.factors.filter((f) => f.status === 'verified');
  const user = () => ({ id: 'u1', email, app_metadata: { role }, factors: state.factors.map(({ code, ...f }) => f) });
  const client = {
    state,
    auth: {
      async signInWithPassword(c) {
        if (c.email !== email || c.password !== password) return { data: {}, error: { message: 'Invalid login credentials' } };
        state.signedIn = true; state.aal = 'aal1';
        return { data: { user: user() }, error: null };
      },
      async signOut(o) { state.signOuts.push(o?.scope); state.signedIn = false; return { error: null }; },
      async getUser() { return state.signedIn ? { data: { user: user() }, error: null } : { data: { user: null }, error: { message: 'no session' } }; },
      async verifyOtp() {
        if (!state.otpValid) return { data: {}, error: { message: 'expired' } };
        state.otpValid = false; state.signedIn = true;
        return { data: { user: user() }, error: null };
      },
      async updateUser(u) { state.updatedPassword = u.password; return { data: { user: user() }, error: null }; },
      mfa: {
        async getAuthenticatorAssuranceLevel() { return { data: { currentLevel: state.aal }, error: null }; },
        async listFactors() {
          const all = state.factors.map(({ code, ...f }) => f);
          return { data: { all, totp: all.filter((f) => f.factor_type === 'totp' && f.status === 'verified') }, error: null };
        },
        async enroll({ friendlyName }) {
          const f = { id: `f${next++}`, friendly_name: friendlyName, factor_type: 'totp', status: 'unverified', created_at: '2026-12-20T00:00:00Z', code: '222222' };
          state.factors.push(f);
          return { data: { id: f.id, totp: { qr_code: 'data:image/svg+xml;utf-8,<svg/>', secret: 'JBSWY3DPEHPK3PXP' } }, error: null };
        },
        async unenroll({ factorId }) { state.factors = state.factors.filter((f) => f.id !== factorId); return { error: null }; },
        async challengeAndVerify({ factorId, code }) {
          const f = state.factors.find((x) => x.id === factorId);
          if (!f || f.code !== code) return { data: null, error: { message: 'Invalid TOTP code' } };
          f.status = 'verified'; state.aal = 'aal2';
          return { data: {}, error: null };
        }
      }
    },
    verified
  };
  return client;
}
