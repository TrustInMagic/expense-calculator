'use client';

import React, { useState } from 'react';

interface Expense {
  id: string;
  amount: number;
  currency: string;
  splitPercentage: number;
}

interface Category {
  id: string;
  name: string;
  expenses: Expense[];
}

export default function Page() {
  // Global Active Currency for adding expenses across all categories
  const [selectedCurrency, setSelectedCurrency] = useState<string>('EUR');

  // Exchange rates relative to 1 EUR (e.g. 1 EUR = 4.97 RON)
  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>({
    EUR: 1.0,
    RON: 4.97,
    USD: 1.08,
    GBP: 0.85,
  });

  const [categories, setCategories] = useState<Category[]>([
    { id: '1', name: 'Groceries', expenses: [] },
    { id: '2', name: 'Eating Out', expenses: [] },
    { id: '3', name: 'Transportation', expenses: [] },
    { id: '4', name: 'Health', expenses: [] },
    { id: '5', name: 'Utilities & Tax', expenses: [] },
    { id: '6', name: 'Fun', expenses: [] },
    { id: '7', name: 'Personal Dev', expenses: [] },
    { id: '8', name: 'Gift', expenses: [] },
    { id: '9', name: 'Subscriptions', expenses: [] },
    { id: '10', name: 'Beauty', expenses: [] },
    { id: '11', name: 'Travel', expenses: [] },
  ]);

  const [newCategoryName, setNewCategoryName] = useState('');

  // Per-category expense input form state
  // Stores selected currency and split percentage for each category
  const [expenseInputs, setExpenseInputs] = useState<
    Record<string, { amount: string; currency?: string; splitPercentage: number }>
  >({});

  // Custom currency rate form state
  const [newCurrencyCode, setNewCurrencyCode] = useState('');
  const [newCurrencyRate, setNewCurrencyRate] = useState('');

  // Handle global currency change -> updates all category inputs simultaneously
  const handleGlobalCurrencyChange = (newCurrency: string) => {
    setSelectedCurrency(newCurrency);
    setExpenseInputs(prev => {
      const updated = { ...prev };
      Object.keys(updated).forEach(catId => {
        updated[catId] = {
          ...updated[catId],
          currency: newCurrency,
        };
      });
      return updated;
    });
  };

  // Helper: Convert any amount in a given currency to EUR
  const convertToEUR = (amount: number, currency: string): number => {
    if (currency === 'EUR') return amount;
    const rate = exchangeRates[currency] || 1;
    return rate > 0 ? amount / rate : amount;
  };

  // Add Category
  const handleAddCategory = () => {
    if (!newCategoryName.trim()) return;
    setCategories([
      ...categories,
      { id: Date.now().toString(), name: newCategoryName.trim(), expenses: [] },
    ]);
    setNewCategoryName('');
  };

  // Remove Category
  const handleRemoveCategory = (categoryId: string) => {
    setCategories(categories.filter(cat => cat.id !== categoryId));
  };

  // Handle per-category form updates
  const handleExpenseInputChange = (
    categoryId: string,
    field: 'amount' | 'currency' | 'splitPercentage',
    value: string | number
  ) => {
    setExpenseInputs(prev => ({
      ...prev,
      [categoryId]: {
        amount: field === 'amount' ? (value as string) : prev[categoryId]?.amount || '',
        currency:
          field === 'currency' ? (value as string) : prev[categoryId]?.currency || selectedCurrency,
        splitPercentage:
          field === 'splitPercentage'
            ? (value as number)
            : (prev[categoryId]?.splitPercentage ?? 100),
      },
    }));
  };

  // Add Expense to Category
  const handleAddExpense = (categoryId: string) => {
    const input = expenseInputs[categoryId] || { amount: '', splitPercentage: 100 };
    const amountVal = parseFloat(input.amount);

    if (isNaN(amountVal) || amountVal <= 0) return;

    // Use category-specific currency if selected, otherwise global currency
    const expenseCurrency = input.currency || selectedCurrency;
    const splitPct = input.splitPercentage ?? 100;

    // Calculate actual portion to add based on split percentage
    const finalAmount = amountVal * (splitPct / 100);

    setCategories(prev =>
      prev.map(cat => {
        if (cat.id === categoryId) {
          return {
            ...cat,
            expenses: [
              ...cat.expenses,
              {
                id: Date.now().toString() + Math.random().toString(36).substring(2, 5),
                amount: finalAmount,
                currency: expenseCurrency,
                splitPercentage: splitPct,
              },
            ],
          };
        }
        return cat;
      })
    );

    // Reset amount after submit, but PERSIST currency & split percentage selection
    setExpenseInputs(prev => ({
      ...prev,
      [categoryId]: {
        ...prev[categoryId],
        amount: '',
      },
    }));
  };

  // Remove Expense
  const handleRemoveExpense = (categoryId: string, expenseId: string) => {
    setCategories(prev =>
      prev.map(cat => {
        if (cat.id === categoryId) {
          return {
            ...cat,
            expenses: cat.expenses.filter(exp => exp.id !== expenseId),
          };
        }
        return cat;
      })
    );
  };

  // Update Exchange Rate
  const handleRateChange = (currency: string, rate: number) => {
    setExchangeRates(prev => ({ ...prev, [currency]: rate }));
  };

  // Add Custom Currency
  const handleAddCustomCurrency = () => {
    const code = newCurrencyCode.trim().toUpperCase();
    const rate = parseFloat(newCurrencyRate);
    if (code && !isNaN(rate) && rate > 0) {
      setExchangeRates(prev => ({ ...prev, [code]: rate }));
      handleGlobalCurrencyChange(code);
      setNewCurrencyCode('');
      setNewCurrencyRate('');
    }
  };

  // Calculate category total in EUR
  const calculateCategoryTotalEUR = (expenses: Expense[]): number => {
    return expenses.reduce((sum, exp) => sum + convertToEUR(exp.amount, exp.currency), 0);
  };

  // Grand Total in EUR
  const grandTotalEUR = categories.reduce(
    (sum, cat) => sum + calculateCategoryTotalEUR(cat.expenses),
    0
  );

  return (
    <div style={styles.pageBackground}>
      <div style={styles.container}>
        {/* Header & Grand Total */}
        <header style={styles.header}>
          <div>
            <h1 style={styles.title}>Monthly Expenses Calculator</h1>
            <p style={styles.subtitle}>
              Track multi-currency expenses converted automatically to EUR.
            </p>
          </div>

          <div style={styles.grandTotalCard}>
            <span style={styles.grandTotalLabel}>Grand Total (EUR)</span>
            <span style={styles.grandTotalValue}>€{grandTotalEUR.toFixed(2)}</span>
          </div>
        </header>

        {/* Global Currency & Exchange Rate Bar */}
        <section style={styles.sectionCard}>
          <div style={styles.globalCurrencyContainer}>
            <div style={{ flex: 1 }}>
              <label style={styles.fieldLabel}>Global Entry Currency</label>
              <p style={styles.fieldHelper}>
                Changes the active currency across all category inputs below:
              </p>
            </div>
            <select
              value={selectedCurrency}
              onChange={e => handleGlobalCurrencyChange(e.target.value)}
              style={styles.primarySelect}
            >
              {Object.keys(exchangeRates).map(curr => (
                <option key={curr} value={curr}>
                  {curr}
                </option>
              ))}
            </select>
          </div>

          <hr style={styles.divider} />

          <span style={styles.fieldLabel}>Exchange Rates (1 EUR = X Foreign Currency)</span>
          <div style={styles.ratesGrid}>
            {Object.entries(exchangeRates).map(([curr, rate]) => (
              <div key={curr} style={styles.rateBox}>
                <span style={styles.rateCode}>{curr}</span>
                {curr === 'EUR' ? (
                  <span style={styles.rateStatic}>1.00</span>
                ) : (
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={rate}
                    onChange={e => handleRateChange(curr, parseFloat(e.target.value) || 0)}
                    style={styles.rateInput}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Custom currency row */}
          <div style={styles.customCurrencyRow}>
            <input
              type="text"
              placeholder="Code (e.g. CAD)"
              maxLength={4}
              value={newCurrencyCode}
              onChange={e => setNewCurrencyCode(e.target.value)}
              style={styles.smallInput}
            />
            <input
              type="number"
              step="0.01"
              placeholder="Rate per 1 EUR"
              value={newCurrencyRate}
              onChange={e => setNewCurrencyRate(e.target.value)}
              style={styles.smallInput}
            />
            <button onClick={handleAddCustomCurrency} style={styles.secondaryButton}>
              + Add Currency Rate
            </button>
          </div>
        </section>

        {/* Create Category Input */}
        <section style={styles.addCategoryRow}>
          <input
            type="text"
            placeholder="New Category Name..."
            value={newCategoryName}
            onChange={e => setNewCategoryName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAddCategory()}
            style={styles.categoryInput}
          />
          <button onClick={handleAddCategory} style={styles.primaryButton}>
            Add Category
          </button>
        </section>

        {/* Category Cards Grid */}
        <main style={styles.grid}>
          {categories.map(category => {
            const currentInput = expenseInputs[category.id] || {
              amount: '',
              currency: undefined,
              splitPercentage: 100,
            };

            const activeCurrency = currentInput.currency || selectedCurrency;
            const categoryTotalEUR = calculateCategoryTotalEUR(category.expenses);

            return (
              <div key={category.id} style={styles.categoryCard}>
                <div style={styles.cardHeader}>
                  <h3 style={styles.categoryTitle}>{category.name}</h3>
                  <button
                    onClick={() => handleRemoveCategory(category.id)}
                    style={styles.removeCategoryBtn}
                    title="Remove Category"
                  >
                    ✕
                  </button>
                </div>

                {/* Expense Input Controls */}
                <div style={styles.expenseFormGroup}>
                  <div style={styles.inputFlexRow}>
                    <input
                      type="number"
                      step="0.01"
                      placeholder={`Amount in ${activeCurrency}`}
                      value={currentInput.amount}
                      onChange={e =>
                        handleExpenseInputChange(category.id, 'amount', e.target.value)
                      }
                      onKeyDown={e => e.key === 'Enter' && handleAddExpense(category.id)}
                      style={styles.amountInput}
                    />

                    {/* Per-category currency selector */}
                    <select
                      value={activeCurrency}
                      onChange={e =>
                        handleExpenseInputChange(category.id, 'currency', e.target.value)
                      }
                      style={styles.miniSelect}
                    >
                      {Object.keys(exchangeRates).map(curr => (
                        <option key={curr} value={curr}>
                          {curr}
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => handleAddExpense(category.id)}
                      style={styles.addExpenseBtn}
                    >
                      Add
                    </button>
                  </div>

                  {/* Split Percentage Selector */}
                  <div style={styles.splitRow}>
                    <span style={styles.splitLabel}>My Share / Split:</span>
                    <select
                      value={currentInput.splitPercentage ?? 100}
                      onChange={e =>
                        handleExpenseInputChange(
                          category.id,
                          'splitPercentage',
                          parseInt(e.target.value, 10)
                        )
                      }
                      style={styles.splitSelect}
                    >
                      <option value={100}>100% (Full amount)</option>
                      <option value={90}>90% share</option>
                      <option value={80}>80% share</option>
                      <option value={70}>70% share</option>
                      <option value={60}>60% share</option>
                      <option value={50}>50% (Half split)</option>
                      <option value={40}>40% share</option>
                      <option value={30}>30% share</option>
                      <option value={20}>20% share</option>
                      <option value={10}>10% share</option>
                    </select>
                  </div>
                </div>

                {/* List of items */}
                <ul style={styles.expenseList}>
                  {category.expenses.length === 0 ? (
                    <p style={styles.emptyText}>No expenses added yet</p>
                  ) : (
                    category.expenses.map(exp => {
                      const eurEquivalent = convertToEUR(exp.amount, exp.currency);
                      return (
                        <li key={exp.id} style={styles.expenseItem}>
                          <div>
                            <span style={styles.expenseAmount}>
                              {exp.amount.toFixed(2)} {exp.currency}
                            </span>
                            {exp.currency !== 'EUR' && (
                              <span style={styles.convertedText}>
                                (≈ €{eurEquivalent.toFixed(2)})
                              </span>
                            )}
                            {exp.splitPercentage < 100 && (
                              <span style={styles.splitBadge}>{exp.splitPercentage}% Share</span>
                            )}
                          </div>
                          <button
                            onClick={() => handleRemoveExpense(category.id, exp.id)}
                            style={styles.removeExpenseBtn}
                          >
                            ✕
                          </button>
                        </li>
                      );
                    })
                  )}
                </ul>

                {/* Footer Subtotal */}
                <div style={styles.cardFooter}>
                  <span style={{ color: '#6b7280' }}>Total (EUR)</span>
                  <span style={styles.subtotalValue}>€{categoryTotalEUR.toFixed(2)}</span>
                </div>
              </div>
            );
          })}
        </main>
      </div>
    </div>
  );
}

// Inline Minimal Modern Light Styles
const styles: Record<string, React.CSSProperties> = {
  pageBackground: {
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    color: '#0f172a',
    padding: '2rem 1rem',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  container: {
    maxWidth: '1120px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.75rem',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
    borderBottom: '1px solid #e2e8f0',
    paddingBottom: '1.25rem',
  },
  title: {
    fontSize: '1.75rem',
    fontWeight: '700',
    letterSpacing: '-0.02em',
    margin: 0,
    color: '#0f172a',
  },
  subtitle: {
    fontSize: '0.875rem',
    color: '#64748b',
    margin: '0.25rem 0 0 0',
  },
  grandTotalCard: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '0.75rem 1.25rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
  },
  grandTotalLabel: {
    fontSize: '0.7rem',
    textTransform: 'uppercase',
    color: '#64748b',
    letterSpacing: '0.05em',
    fontWeight: '600',
  },
  grandTotalValue: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#059669',
  },
  sectionCard: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '16px',
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.03)',
  },
  globalCurrencyContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  fieldLabel: {
    fontSize: '0.75rem',
    fontWeight: '700',
    color: '#334155',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    display: 'block',
  },
  fieldHelper: {
    fontSize: '0.8rem',
    color: '#64748b',
    margin: '0.2rem 0 0 0',
  },
  primarySelect: {
    backgroundColor: '#f1f5f9',
    color: '#059669',
    border: '1px solid #cbd5e1',
    borderRadius: '10px',
    padding: '0.6rem 1.2rem',
    fontSize: '1rem',
    fontWeight: '700',
    outline: 'none',
    cursor: 'pointer',
  },
  divider: {
    borderColor: '#f1f5f9',
    borderStyle: 'solid',
    borderWidth: '1px 0 0 0',
    margin: '0.25rem 0',
  },
  ratesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
    gap: '0.6rem',
  },
  rateBox: {
    backgroundColor: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '0.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  rateCode: {
    fontSize: '0.7rem',
    color: '#64748b',
    fontWeight: '700',
  },
  rateStatic: {
    fontSize: '0.9rem',
    fontWeight: '600',
    color: '#334155',
  },
  rateInput: {
    backgroundColor: 'transparent',
    border: 'none',
    color: '#0f172a',
    fontSize: '0.9rem',
    fontWeight: '600',
    outline: 'none',
    width: '100%',
  },
  customCurrencyRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.5rem',
    alignItems: 'center',
    paddingTop: '0.5rem',
  },
  smallInput: {
    backgroundColor: '#f8fafc',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    padding: '0.4rem 0.75rem',
    fontSize: '0.8rem',
    color: '#0f172a',
    outline: 'none',
  },
  secondaryButton: {
    backgroundColor: '#e2e8f0',
    color: '#334155',
    border: 'none',
    borderRadius: '8px',
    padding: '0.4rem 0.8rem',
    fontSize: '0.8rem',
    cursor: 'pointer',
    fontWeight: '600',
  },
  addCategoryRow: {
    display: 'flex',
    gap: '0.5rem',
  },
  categoryInput: {
    flex: 1,
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
    borderRadius: '12px',
    padding: '0.75rem 1rem',
    fontSize: '0.9rem',
    color: '#0f172a',
    outline: 'none',
    boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.02)',
  },
  primaryButton: {
    backgroundColor: '#0f172a',
    color: '#ffffff',
    border: 'none',
    borderRadius: '12px',
    padding: '0.75rem 1.25rem',
    fontSize: '0.9rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '1.25rem',
  },
  categoryCard: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '16px',
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.04)',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid #f1f5f9',
    paddingBottom: '0.75rem',
  },
  categoryTitle: {
    margin: 0,
    fontSize: '1.05rem',
    fontWeight: '600',
    color: '#0f172a',
  },
  removeCategoryBtn: {
    background: 'none',
    border: 'none',
    color: '#94a3b8',
    cursor: 'pointer',
    fontSize: '0.85rem',
  },
  expenseFormGroup: {
    margin: '1rem 0',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.6rem',
  },
  inputFlexRow: {
    display: 'flex',
    gap: '0.4rem',
  },
  amountInput: {
    flex: 1,
    backgroundColor: '#f8fafc',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    padding: '0.4rem 0.6rem',
    fontSize: '0.85rem',
    color: '#0f172a',
    outline: 'none',
  },
  miniSelect: {
    backgroundColor: '#f8fafc',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    padding: '0.4rem 0.4rem',
    fontSize: '0.8rem',
    color: '#475569',
    outline: 'none',
    cursor: 'pointer',
  },
  addExpenseBtn: {
    backgroundColor: '#1e293b',
    border: 'none',
    color: '#ffffff',
    borderRadius: '8px',
    padding: '0.4rem 0.8rem',
    fontSize: '0.8rem',
    fontWeight: '500',
    cursor: 'pointer',
  },
  splitRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '0.5rem',
    backgroundColor: '#f8fafc',
    padding: '0.3rem 0.5rem',
    borderRadius: '6px',
    border: '1px solid #f1f5f9',
  },
  splitLabel: {
    fontSize: '0.75rem',
    color: '#64748b',
    fontWeight: '500',
  },
  splitSelect: {
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    padding: '0.25rem 0.4rem',
    fontSize: '0.75rem',
    color: '#334155',
    outline: 'none',
    cursor: 'pointer',
  },
  expenseList: {
    listStyle: 'none',
    padding: 0,
    margin: '0 0 1rem 0',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
    maxHeight: '160px',
    overflowY: 'auto',
  },
  emptyText: {
    fontSize: '0.75rem',
    color: '#94a3b8',
    textAlign: 'center',
    padding: '0.75rem 0',
    fontStyle: 'italic',
  },
  expenseItem: {
    backgroundColor: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '0.4rem 0.6rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.8rem',
  },
  expenseAmount: {
    fontWeight: '600',
    color: '#0f172a',
  },
  convertedText: {
    fontSize: '0.7rem',
    color: '#64748b',
    marginLeft: '0.4rem',
  },
  splitBadge: {
    fontSize: '0.65rem',
    backgroundColor: '#e2e8f0',
    color: '#475569',
    borderRadius: '4px',
    padding: '0.1rem 0.3rem',
    marginLeft: '0.4rem',
    fontWeight: '500',
  },
  removeExpenseBtn: {
    background: 'none',
    border: 'none',
    color: '#94a3b8',
    cursor: 'pointer',
    fontSize: '0.75rem',
  },
  cardFooter: {
    borderTop: '1px solid #f1f5f9',
    paddingTop: '0.75rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.85rem',
  },
  subtotalValue: {
    fontWeight: '700',
    fontSize: '1rem',
    color: '#0f172a',
  },
};
