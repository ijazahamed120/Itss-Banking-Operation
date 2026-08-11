export const reportsApi = {
  async getAuditReports() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([
          { reportId: 'REP-2026-08', title: 'Q2 AML Compliance Summary', generatedAt: '2026-08-01' },
          { reportId: 'REP-2026-07', title: 'Monthly Suspicious Activity SAR Log', generatedAt: '2026-07-31' },
        ]);
      }, 200);
    });
  },
};
