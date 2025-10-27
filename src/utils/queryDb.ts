import pool from '../db/db';

export type DbQueryProps = {
  query: string;
  values?: Array<string | number | null | object | boolean | Date>;
};

export const queryDb = async ({ query, values = [] }: DbQueryProps) => {
  try {
    const result = await pool.query(query, values);
    return result;
  } catch (error) {
    console.log(error);
    throw error;
  }
};
