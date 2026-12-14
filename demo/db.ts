export const db = {
  query: async (sql: string): Promise<unknown[]> => {
    console.log(sql);
    return [];
  },
};