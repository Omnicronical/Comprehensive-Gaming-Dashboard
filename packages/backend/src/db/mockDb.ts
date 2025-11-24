// Mock database for development without better-sqlite3
// This is a simple in-memory implementation for testing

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
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // Mock Knex-like interface
  public call(tableName: string) {
    const self = this;
    
    return {
      insert(data: any) {
        // Process data to handle function calls like db.fn.now()
        const processedData = { ...data };
        Object.keys(processedData).forEach((key) => {
          if (typeof processedData[key] === 'function') {
            processedData[key] = processedData[key]();
          }
        });
        
        const record = {
          ...processedData,
          id: processedData.id || self.generateId(),
          created_at: processedData.created_at || new Date(),
          updated_at: processedData.updated_at || new Date(),
        };
        self.tables[tableName].push(record);
        
        return {
          returning(fields: string[]) {
            return Promise.resolve([record]);
          },
        };
      },
      
      where(conditions: any) {
        const filtered = self.tables[tableName].filter((row) => {
          return Object.keys(conditions).every((key) => row[key] === conditions[key]);
        });
        
        return {
          first() {
            return Promise.resolve(filtered[0] || null);
          },
          update(data: any) {
            // Process data to handle function calls like db.fn.now()
            const processedData = { ...data };
            Object.keys(processedData).forEach((key) => {
              if (typeof processedData[key] === 'function') {
                processedData[key] = processedData[key]();
              }
            });
            
            filtered.forEach((row) => {
              Object.assign(row, processedData);
              row.updated_at = new Date();
            });
            
            return {
              returning(fields: string[]) {
                return Promise.resolve(filtered);
              },
            };
          },
          delete() {
            filtered.forEach((row) => {
              const index = self.tables[tableName].indexOf(row);
              if (index > -1) {
                self.tables[tableName].splice(index, 1);
              }
            });
            return Promise.resolve(filtered.length);
          },
        };
      },
      
      orderBy(column: string, direction: string = 'asc') {
        const sorted = [...self.tables[tableName]].sort((a, b) => {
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
      
      select() {
        return Promise.resolve(self.tables[tableName]);
      },
    };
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
