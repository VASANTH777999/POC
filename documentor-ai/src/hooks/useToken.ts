// Authentication removed - this hook is kept as a no-op stub
// so existing imports continue to compile without changes.
export const useToken = (_scopes?: string[]) => {
  return { token: null, getToken: async () => null, loading: false };
};
