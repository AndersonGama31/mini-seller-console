import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  loadFromLocalStorage,
  removeFromLocalStorage,
  saveToLocalStorage,
} from './storage';

const createMockStorage = () => {
  const store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      Object.keys(store).forEach(key => delete store[key]);
    }),
  };
};

describe('saveToLocalStorage', () => {
  let mockStorage: ReturnType<typeof createMockStorage>;

  beforeEach(() => {
    mockStorage = createMockStorage();
    Object.defineProperty(window, 'localStorage', {
      value: mockStorage,
      writable: true,
    });
    console.error = vi.fn();
  });

  it('should save simple data to localStorage', () => {
    const testData = 'test string';
    saveToLocalStorage('testKey', testData);

    expect(mockStorage.setItem).toHaveBeenCalledWith(
      'testKey',
      JSON.stringify(testData)
    );
  });

  it('should save object data to localStorage', () => {
    const testData = { name: 'John', age: 30 };
    saveToLocalStorage('userKey', testData);

    expect(mockStorage.setItem).toHaveBeenCalledWith(
      'userKey',
      JSON.stringify(testData)
    );
  });

  it('should save array data to localStorage', () => {
    const testData = [1, 2, 3, 'test'];
    saveToLocalStorage('arrayKey', testData);

    expect(mockStorage.setItem).toHaveBeenCalledWith(
      'arrayKey',
      JSON.stringify(testData)
    );
  });

  it('should handle localStorage errors gracefully', () => {
    mockStorage.setItem = vi.fn(() => {
      throw new Error('Storage quota exceeded');
    });

    saveToLocalStorage('errorKey', 'test data');

    expect(console.error).toHaveBeenCalledWith(
      'Failed to save to localStorage:',
      expect.any(Error)
    );
  });

  it('should save null values', () => {
    saveToLocalStorage('nullKey', null);
    expect(mockStorage.setItem).toHaveBeenCalledWith('nullKey', 'null');
  });
});

describe('loadFromLocalStorage', () => {
  let mockStorage: ReturnType<typeof createMockStorage>;

  beforeEach(() => {
    mockStorage = createMockStorage();
    Object.defineProperty(window, 'localStorage', {
      value: mockStorage,
      writable: true,
    });
    console.error = vi.fn();
  });

  it('should load string data from localStorage', () => {
    const testData = 'test string';
    mockStorage.getItem = vi.fn(() => JSON.stringify(testData));

    const result = loadFromLocalStorage<string>('testKey');
    expect(result).toBe(testData);
  });

  it('should load object data from localStorage', () => {
    const testData = { name: 'John', age: 30 };
    mockStorage.getItem = vi.fn(() => JSON.stringify(testData));

    const result = loadFromLocalStorage<typeof testData>('userKey');
    expect(result).toEqual(testData);
  });

  it('should load array data from localStorage', () => {
    const testData = [1, 2, 3, 'test'];
    mockStorage.getItem = vi.fn(() => JSON.stringify(testData));

    const result = loadFromLocalStorage<typeof testData>('arrayKey');
    expect(result).toEqual(testData);
  });

  it('should return null for non-existent keys', () => {
    mockStorage.getItem = vi.fn(() => null);

    const result = loadFromLocalStorage('nonExistentKey');
    expect(result).toBe(null);
  });

  it('should handle localStorage errors gracefully', () => {
    mockStorage.getItem = vi.fn(() => {
      throw new Error('localStorage not available');
    });

    const result = loadFromLocalStorage('errorKey');

    expect(console.error).toHaveBeenCalledWith(
      'Failed to load from localStorage:',
      expect.any(Error)
    );
    expect(result).toBe(null);
  });

  it('should handle invalid JSON gracefully', () => {
    mockStorage.getItem = vi.fn(() => 'invalid json {');

    const result = loadFromLocalStorage('invalidJsonKey');

    expect(console.error).toHaveBeenCalledWith(
      'Failed to load from localStorage:',
      expect.any(Error)
    );
    expect(result).toBe(null);
  });

  it('should load null values correctly', () => {
    mockStorage.getItem = vi.fn(() => 'null');

    const result = loadFromLocalStorage('nullKey');
    expect(result).toBe(null);
  });

  it('should load boolean values correctly', () => {
    mockStorage.getItem = vi
      .fn()
      .mockReturnValueOnce('true')
      .mockReturnValueOnce('false');

    const trueResult = loadFromLocalStorage<boolean>('trueKey');
    const falseResult = loadFromLocalStorage<boolean>('falseKey');

    expect(trueResult).toBe(true);
    expect(falseResult).toBe(false);
  });
});

describe('removeFromLocalStorage', () => {
  let mockStorage: ReturnType<typeof createMockStorage>;

  beforeEach(() => {
    mockStorage = createMockStorage();
    Object.defineProperty(window, 'localStorage', {
      value: mockStorage,
      writable: true,
    });
    console.error = vi.fn();
  });

  it('should remove item from localStorage', () => {
    removeFromLocalStorage('testKey');

    expect(mockStorage.removeItem).toHaveBeenCalledWith('testKey');
  });

  it('should handle removal of non-existent keys', () => {
    removeFromLocalStorage('nonExistentKey');

    expect(mockStorage.removeItem).toHaveBeenCalledWith('nonExistentKey');
  });

  it('should handle localStorage errors gracefully', () => {
    mockStorage.removeItem = vi.fn(() => {
      throw new Error('localStorage not available');
    });

    removeFromLocalStorage('errorKey');

    expect(console.error).toHaveBeenCalledWith(
      'Failed to remove from localStorage:',
      expect.any(Error)
    );
  });
});

describe('storage utilities integration', () => {
  let mockStorage: ReturnType<typeof createMockStorage>;

  beforeEach(() => {
    mockStorage = createMockStorage();
    Object.defineProperty(window, 'localStorage', {
      value: mockStorage,
      writable: true,
    });
    console.error = vi.fn();
  });

  it('should save, load, and remove data correctly', () => {
    const testData = { user: 'John', preferences: { theme: 'dark' } };

    saveToLocalStorage('integrationTest', testData);

    mockStorage.getItem = vi.fn(() => JSON.stringify(testData));
    const loadedData = loadFromLocalStorage<typeof testData>('integrationTest');
    expect(loadedData).toEqual(testData);

    removeFromLocalStorage('integrationTest');
    expect(mockStorage.removeItem).toHaveBeenCalledWith('integrationTest');
  });
});
