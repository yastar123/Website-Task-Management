export const hashPassword = async (password: string): Promise<string> => {
  // Simple hash for demo purposes (in real app, use bcrypt or similar)
  const encoder = new TextEncoder();
  const data = encoder.encode(password + 'salt');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

export const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  const hashedPassword = await hashPassword(password);
  return hashedPassword === hash;
};

export const generateCSRFToken = (): string => {
  return Math.random().toString(36).substr(2, 9);
};