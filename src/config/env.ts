export const env = {
  OWM_API_KEY: import.meta.env.VITE_OWM_API_KEY as string | undefined,
};

export function requireEnv(name: keyof typeof env) {
  const v = env[name];
  if (!v) throw new Error(`Missing env: ${String(name)} (check .env)`);
  return v;
}
