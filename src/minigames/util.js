/** Embaralhamento de Fisher-Yates: todas as ordens têm a mesma probabilidade. */
export const shuffle = v => { for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v; };
export const pick = v => v[Math.floor(Math.random() * v.length)];
