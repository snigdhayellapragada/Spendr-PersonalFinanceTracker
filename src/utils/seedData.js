export const SEED_TRANSACTIONS = [
  // FOOD (5 entries)
  { amount: 450,  type: 'expense', category: 'Food',          description: 'Lunch at Cafe Coffee Day',   date: '2026-02-20', createdAt: Date.now() },
  { amount: 280,  type: 'expense', category: 'Food',          description: 'Grocery shopping',           date: '2026-02-18', createdAt: Date.now() },
  { amount: 650,  type: 'expense', category: 'Food',          description: 'Dinner with friends',        date: '2026-02-15', createdAt: Date.now() },
  { amount: 120,  type: 'expense', category: 'Food',          description: 'Tea and snacks',             date: '2026-02-10', createdAt: Date.now() },
  { amount: 890,  type: 'expense', category: 'Food',          description: 'Weekend brunch',             date: '2026-01-28', createdAt: Date.now() },

  // TRANSPORT (4 entries)
  { amount: 80,   type: 'expense', category: 'Transport',     description: 'Uber ride to office',        date: '2026-02-22', createdAt: Date.now() },
  { amount: 220,  type: 'expense', category: 'Transport',     description: 'Auto to airport',            date: '2026-02-17', createdAt: Date.now() },
  { amount: 45,   type: 'expense', category: 'Transport',     description: 'Bus ticket',                 date: '2026-02-08', createdAt: Date.now() },
  { amount: 300,  type: 'expense', category: 'Transport',     description: 'Ola cab',                   date: '2026-01-25', createdAt: Date.now() },

  // SHOPPING (5 entries)
  { amount: 1200, type: 'expense', category: 'Shopping',      description: 'New t-shirts from Zara',     date: '2026-02-21', createdAt: Date.now() },
  { amount: 3500, type: 'expense', category: 'Shopping',      description: 'Sneakers from Myntra',       date: '2026-02-14', createdAt: Date.now() },
  { amount: 890,  type: 'expense', category: 'Shopping',      description: 'Books and stationery',       date: '2026-02-05', createdAt: Date.now() },
  { amount: 2100, type: 'expense', category: 'Shopping',      description: 'Electronics accessories',    date: '2026-01-30', createdAt: Date.now() },
  { amount: 560,  type: 'expense', category: 'Shopping',      description: 'Home decor items',           date: '2026-01-22', createdAt: Date.now() },

  // ENTERTAINMENT (4 entries)
  { amount: 399,  type: 'expense', category: 'Entertainment', description: 'Netflix subscription',       date: '2026-02-01', createdAt: Date.now() },
  { amount: 850,  type: 'expense', category: 'Entertainment', description: 'Movie tickets x2',           date: '2026-02-16', createdAt: Date.now() },
  { amount: 200,  type: 'expense', category: 'Entertainment', description: 'Gaming top-up',              date: '2026-02-09', createdAt: Date.now() },
  { amount: 1500, type: 'expense', category: 'Entertainment', description: 'Concert tickets',            date: '2026-01-18', createdAt: Date.now() },

  // HEALTH (3 entries)
  { amount: 450,  type: 'expense', category: 'Health',        description: 'Doctor consultation',        date: '2026-02-12', createdAt: Date.now() },
  { amount: 1200, type: 'expense', category: 'Health',        description: 'Medicines from Apollo',      date: '2026-02-03', createdAt: Date.now() },
  { amount: 80,   type: 'expense', category: 'Health',        description: 'Vitamins and supplements',   date: '2026-01-20', createdAt: Date.now() },

  // BILLS (4 entries)
  { amount: 1499, type: 'expense', category: 'Bills',         description: 'ACT Broadband bill',         date: '2026-02-05', createdAt: Date.now() },
  { amount: 799,  type: 'expense', category: 'Bills',         description: 'Jio phone recharge',         date: '2026-02-05', createdAt: Date.now() },
  { amount: 2500, type: 'expense', category: 'Bills',         description: 'Electricity bill',           date: '2026-01-31', createdAt: Date.now() },
  { amount: 600,  type: 'expense', category: 'Bills',         description: 'Water and maintenance',      date: '2026-01-31', createdAt: Date.now() },

  // TRAVEL (3 entries)
  { amount: 8500, type: 'expense', category: 'Travel',        description: 'Hyderabad round trip flights', date: '2026-01-15', createdAt: Date.now() },
  { amount: 3200, type: 'expense', category: 'Travel',        description: 'Hotel 2 nights Hyderabad',   date: '2026-01-16', createdAt: Date.now() },
  { amount: 450,  type: 'expense', category: 'Travel',        description: 'Charminar sightseeing',      date: '2026-01-17', createdAt: Date.now() },

  // INCOME (2 entries) — total ₹73,000
  { amount: 65000, type: 'income', category: 'Income',        description: 'Monthly salary - Feb 2026',  date: '2026-02-01', createdAt: Date.now() },
  { amount: 8000,  type: 'income', category: 'Income',        description: 'Freelance project payment',  date: '2026-01-25', createdAt: Date.now() },
]

// Total expenses: ₹33,512
// Total income: ₹73,000
// Balance: ₹39,488

export const SEED_BUDGETS = [
  { category: 'Food',          limit: 5000,  month: '2026-02' },
  { category: 'Transport',     limit: 2000,  month: '2026-02' },
  { category: 'Shopping',      limit: 8000,  month: '2026-02' },
  { category: 'Entertainment', limit: 3000,  month: '2026-02' },
  { category: 'Health',        limit: 2500,  month: '2026-02' },
  { category: 'Bills',         limit: 5000,  month: '2026-02' },
]

// userName and userCity are intentionally omitted here.
// New users will see the onboarding screen (Onboarding.jsx) and set them there.
// Existing users already have these values stored in their local DB.
export const SEED_SETTINGS = [
  { key: 'theme',         value: 'dark' },
  { key: 'currency',      value: 'INR' },
  { key: 'notifications', value: true },
]
