/**
 * Mock Payees Foundation Data Structure
 * (Placeholder structure aligned with payee risk assessment workflows)
 */
export const mockPayees = [
  {
    payeeId: 'PAY-48201',
    payeeName: 'Zephyr International Trade Co.',
    accountNumber: 'ACC-88491029',
    bankName: 'First Cayman National Bank',
    swiftCode: 'FCNBCYKY',
    country: 'Cayman Islands',
    riskScore: 84,
    riskLevel: 'HIGH',
    firstTimeTransfer: true,
    addedDate: '2026-08-08',
    watchlistMatch: true,
  },
  {
    payeeId: 'PAY-10294',
    payeeName: 'Global Equipment Logistics Inc.',
    accountNumber: 'ACC-33920194',
    bankName: 'Chase Bank NA',
    swiftCode: 'CHASUS33',
    country: 'United States',
    riskScore: 18,
    riskLevel: 'LOW',
    firstTimeTransfer: false,
    addedDate: '2024-01-15',
    watchlistMatch: false,
  },
];
