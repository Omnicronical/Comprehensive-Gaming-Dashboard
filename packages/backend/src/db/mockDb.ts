// Mock database for development without better-sqlite3
// This is a simple in-memory implementation for testing
/* eslint-disable @typescript-eslint/no-explicit-any */

interface MockTable {
  [key: string]: any[];
}

class MockDatabase {
  private tables: MockTable = {
    users: [],
    platform_accounts: [],
    games: [],
    game_sessions: [],
    achievements: [],
    purchases: [],
    sync_jobs: [],
    widget_configs: [],
    notifications: [],
    friendships: [],
  };

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
  }

  // Mock Knex-like interface
  public call(tableName: string) {
    // Create a thenable object that resolves to all rows when awaited directly
    const queryBuilder: any = {
      then: (resolve: any, reject: any) => {
        // When awaited directly without chaining, return all rows
        return Promise.resolve([...this.tables[tableName]]).then(resolve, reject);
      },
      insert: (data: any) => {
        // Process data to handle function calls like db.fn.now()
        const processedData = { ...data };
        Object.keys(processedData).forEach((key) => {
          if (typeof processedData[key] === 'function') {
            processedData[key] = processedData[key]();
          }
        });

        const record = {
          ...processedData,
          id: processedData.id || this.generateId(),
          created_at: processedData.created_at || new Date(),
          updated_at: processedData.updated_at || new Date(),
        };
        this.tables[tableName].push(record);

        return {
          returning(_fields: string[]) {
            return Promise.resolve([record]);
          },
        };
      },

      clone: () => {
        // Return a new query builder with the same table
        return queryBuilder;
      },

      where: (conditionsOrKey: any, value?: any) => {
        // Support both where({ key: value }) and where('key', value) syntax
        const conditions =
          typeof conditionsOrKey === 'string' ? { [conditionsOrKey]: value } : conditionsOrKey;

        const filtered = this.tables[tableName].filter((row) => {
          return Object.keys(conditions).every((key) => {
            // Handle table.column format by extracting just the column name
            const columnName = key.includes('.') ? key.split('.')[1] : key;
            return row[columnName] === conditions[key];
          });
        });

        // Helper function to create a where result object
        const createWhereResult = (data: any[]): any => ({
          clone: () => createWhereResult(data),
          then(resolve: any) {
            resolve(data);
          },
          where(conditionsOrKey: any, value?: any) {
            // Support both where({ key: value }) and where('key', value) syntax
            const conditions =
              typeof conditionsOrKey === 'string' ? { [conditionsOrKey]: value } : conditionsOrKey;

            // Allow chaining additional where clauses
            const furtherFiltered = data.filter((row) => {
              return Object.keys(conditions).every((key) => {
                // Handle table.column format by extracting just the column name
                const columnName = key.includes('.') ? key.split('.')[1] : key;
                return row[columnName] === conditions[key];
              });
            });
            // Create a new result with the filtered data, recursively supporting more where() calls
            return createWhereResult(furtherFiltered);
          },
          whereIn(column: string, values: any[]) {
            // Allow filtering by multiple values
            const columnName = column.includes('.') ? column.split('.')[1] : column;
            const furtherFiltered = data.filter((row) => values.includes(row[columnName]));
            return createWhereResult(furtherFiltered);
          },
          first() {
            return Promise.resolve(data[0] || null);
          },
          select(...columns: string[]) {
            // If no columns specified, return filtered rows
            if (columns.length === 0) {
              return Promise.resolve([...data]);
            }
            // If columns specified, project only those columns
            return Promise.resolve(
              data.map((row) => {
                const projected: any = {};
                columns.forEach((col) => {
                  projected[col] = row[col];
                });
                return projected;
              })
            );
          },
          sum(column: string) {
            const columnName = column.includes(' as ') ? column.split(' as ')[1] : column;
            const actualColumn = column.includes(' as ') ? column.split(' as ')[0] : column;

            const total = data.reduce((sum, row) => {
              const value =
                typeof row[actualColumn] === 'string'
                  ? parseFloat(row[actualColumn])
                  : row[actualColumn];
              return sum + (value || 0);
            }, 0);

            return Promise.resolve([{ [columnName]: total }]);
          },
          count(column: string = '* as count') {
            const columnName = column.includes(' as ') ? column.split(' as ')[1] : 'count';
            return {
              first() {
                return Promise.resolve({ [columnName]: data.length });
              },
            };
          },
          orderBy(column: string, direction: string = 'asc') {
            const sorted = [...data].sort((a, b) => {
              if (direction === 'desc') {
                return b[column] > a[column] ? 1 : -1;
              }
              return a[column] > b[column] ? 1 : -1;
            });

            return {
              first() {
                return Promise.resolve(sorted[0] || null);
              },
              limit(count: number) {
                return Promise.resolve(sorted.slice(0, count));
              },
            };
          },
          update: (updateData: any) => {
            // Process data to handle function calls like db.fn.now()
            const processedData = { ...updateData };
            Object.keys(processedData).forEach((key) => {
              if (typeof processedData[key] === 'function') {
                processedData[key] = processedData[key]();
              }
            });

            data.forEach((row) => {
              Object.assign(row, processedData);
              row.updated_at = new Date();
            });

            return {
              returning(_fields: string[]) {
                return Promise.resolve(data);
              },
            };
          },
          delete: () => {
            data.forEach((row) => {
              const index = this.tables[tableName].indexOf(row);
              if (index > -1) {
                this.tables[tableName].splice(index, 1);
              }
            });
            return Promise.resolve(data.length);
          },
        });

        return createWhereResult(filtered);
      },

      orderBy: (column: string, direction: string = 'asc') => {
        const sorted = [...this.tables[tableName]].sort((a, b) => {
          if (direction === 'desc') {
            return b[column] > a[column] ? 1 : -1;
          }
          return a[column] > b[column] ? 1 : -1;
        });

        return {
          limit(count: number) {
            return Promise.resolve(sorted.slice(0, count));
          },
          first() {
            return Promise.resolve(sorted[0] || null);
          },
        };
      },

      select: (...columns: string[]) => {
        // If no columns specified, return all rows
        if (columns.length === 0) {
          return Promise.resolve([...this.tables[tableName]]);
        }
        // If columns specified, project only those columns
        return Promise.resolve(
          this.tables[tableName].map((row) => {
            const projected: any = {};
            columns.forEach((col) => {
              projected[col] = row[col];
            });
            return projected;
          })
        );
      },

      sum: (column: string) => {
        const result: any = {};
        const columnName = column.split(' as ')[1] || column;
        const actualColumn = column.split(' as ')[0];

        const total = this.tables[tableName].reduce((sum, row) => {
          const value =
            typeof row[actualColumn] === 'string'
              ? parseFloat(row[actualColumn])
              : row[actualColumn];
          return sum + (value || 0);
        }, 0);

        result[columnName] = total;
        return Promise.resolve([result]);
      },

      count: (column: string = '* as count') => {
        const columnName = column.includes(' as ') ? column.split(' as ')[1] : 'count';
        return Promise.resolve([{ [columnName]: this.tables[tableName].length }]);
      },

      join: (otherTable: string, leftKey: string, operator?: string, rightKey?: string) => {
        // Handle both 'table.column' and 'column' formats
        const leftCol = leftKey?.includes('.') ? leftKey.split('.')[1] : leftKey;
        const rightCol = rightKey?.includes('.') ? rightKey.split('.')[1] : operator || leftKey;

        const joined = this.tables[tableName].flatMap((leftRow) => {
          if (!this.tables[otherTable]) return [];

          return this.tables[otherTable]
            .filter((rightRow) => leftRow[leftCol] === rightRow[rightCol])
            .map((rightRow) => ({ ...leftRow, ...rightRow }));
        });

        return {
          where(conditions: any) {
            const filtered = joined.filter((row) => {
              return Object.keys(conditions).every((key) => row[key] === conditions[key]);
            });
            return {
              distinct(...columns: string[]) {
                const seen = new Set();
                const distinct = filtered.filter((row) => {
                  const key = columns.map((col) => row[col]).join('|');
                  if (seen.has(key)) return false;
                  seen.add(key);
                  return true;
                });
                return Promise.resolve(distinct);
              },
            };
          },
        };
      },

      whereRaw: (sql: string, bindings?: any[]) => {
        // Simple mock implementation for JSON queries
        // This is a simplified version that handles basic JSON_EXTRACT queries
        const filtered = this.tables[tableName].filter((row) => {
          // Handle JSON_EXTRACT queries like: JSON_EXTRACT(metadata, '$.steamAppId') = ?
          if (sql.includes('JSON_EXTRACT') && bindings && bindings.length > 0) {
            const pathMatch = sql.match(/\$\.(\w+)/);
            if (pathMatch && row.metadata) {
              const key = pathMatch[1];
              const metadata =
                typeof row.metadata === 'string' ? JSON.parse(row.metadata) : row.metadata;
              return metadata[key] === bindings[0];
            }
          }
          return false;
        });

        return {
          first() {
            return Promise.resolve(filtered[0] || null);
          },
        };
      },
    };

    return queryBuilder;
  }

  public fn = {
    now: () => new Date(),
  };

  public raw(sql: string) {
    return sql;
  }
}

export const mockDb = new MockDatabase();

// Export as default to match knex interface
const dbFunction = function (tableName: string) {
  return mockDb.call(tableName);
} as any;

// Attach fn property to the function
dbFunction.fn = mockDb.fn;
dbFunction.raw = mockDb.raw.bind(mockDb);

export default dbFunction;
