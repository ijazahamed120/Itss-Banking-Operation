import { mockPayees } from '../mock/payeesData.js';

export const payeesApi = {
  async getPayees() {
    return new Promise((resolve) => {
      setTimeout(() => resolve([...mockPayees]), 200);
    });
  },

  async getPayeeById(id) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const payee = mockPayees.find((p) => p.payeeId === id);
        resolve(payee || null);
      }, 150);
    });
  },
};
