// Simple in-memory database for the assessment
// In production, this would be Redis/PostgreSQL/etc

export interface User {
  id: string;
  name: string;
  email: string;
  tier: 'free' | 'paid' | 'enterprise';
  apiKey: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
}

export interface Order {
  id: string;
  userId: string;
  productId: string;
  quantity: number;
  status: 'pending' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface CreateUserData {
  name: string;
  email: string;
  tier: 'free' | 'paid' | 'enterprise';
}

export interface CreateProductData {
  name: string;
  price: number;
  category: string;
}

export interface CreateOrderData {
  userId: string;
  productId: string;
  quantity: number;
  status: 'pending' | 'completed' | 'cancelled';
}

class InMemoryDB {
  private users: User[];
  private products: Product[];
  private orders: Order[];

  constructor() {
    this.users = [
      { id: '1', name: 'John Doe', email: 'john@example.com', tier: 'free', apiKey: 'free-user-key-123' },
      { id: '2', name: 'Jane Smith', email: 'jane@company.com', tier: 'paid', apiKey: 'paid-user-key-456' },
      { id: '3', name: 'Enterprise Corp', email: 'admin@enterprise.com', tier: 'enterprise', apiKey: 'enterprise-key-789' },
      { id: '4', name: 'Bob Wilson', email: 'bob@startup.com', tier: 'free', apiKey: 'free-user-key-999' },
      { id: '5', name: 'Alice Johnson', email: 'alice@company.com', tier: 'paid', apiKey: 'paid-user-key-888' },
      { id: '6', name: 'Mike Chen', email: 'mike.chen@tech.com', tier: 'enterprise', apiKey: 'enterprise-key-555' },
      { id: '7', name: 'Sarah Davis', email: 'sarah@freelance.io', tier: 'free', apiKey: 'free-user-key-777' },
      { id: '8', name: 'David Brown', email: 'david@smallbiz.com', tier: 'paid', apiKey: 'paid-user-key-444' },
      { id: '9', name: 'Lisa Garcia', email: 'lisa@agency.net', tier: 'paid', apiKey: 'paid-user-key-333' },
      { id: '10', name: 'Tech Solutions Inc', email: 'api@techsolutions.com', tier: 'enterprise', apiKey: 'enterprise-key-111' },
      { id: '11', name: 'Emma Thompson', email: 'emma@designer.studio', tier: 'free', apiKey: 'free-user-key-222' },
      { id: '12', name: 'Alex Rodriguez', email: 'alex@consulting.pro', tier: 'paid', apiKey: 'paid-user-key-666' }
    ];

    this.products = [
      { id: '1', name: 'Laptop Pro', price: 1299, category: 'Electronics' },
      { id: '2', name: 'Wireless Mouse', price: 29.99, category: 'Electronics' },
      { id: '3', name: 'Standing Desk', price: 399, category: 'Furniture' },
      { id: '4', name: 'Office Chair', price: 249, category: 'Furniture' },
      { id: '5', name: 'Monitor 4K', price: 599, category: 'Electronics' },
      { id: '6', name: 'Mechanical Keyboard', price: 149.99, category: 'Electronics' },
      { id: '7', name: 'Desk Lamp', price: 79.99, category: 'Furniture' },
      { id: '8', name: 'Webcam HD', price: 89.99, category: 'Electronics' },
      { id: '9', name: 'Bookshelf', price: 129, category: 'Furniture' },
      { id: '10', name: 'Smartphone', price: 699, category: 'Electronics' },
      { id: '11', name: 'Coffee Mug', price: 12.99, category: 'Kitchen' },
      { id: '12', name: 'Water Bottle', price: 24.99, category: 'Kitchen' },
      { id: '13', name: 'Notebook Set', price: 19.99, category: 'Stationery' },
      { id: '14', name: 'Pen Collection', price: 39.99, category: 'Stationery' },
      { id: '15', name: 'Tablet', price: 329, category: 'Electronics' },
      { id: '16', name: 'File Cabinet', price: 179, category: 'Furniture' },
      { id: '17', name: 'Printer', price: 199, category: 'Electronics' },
      { id: '18', name: 'Plant Pot', price: 15.99, category: 'Decor' },
      { id: '19', name: 'Wall Clock', price: 34.99, category: 'Decor' },
      { id: '20', name: 'Lunch Box', price: 22.99, category: 'Kitchen' }
    ];

    this.orders = [
      { id: '1', userId: '2', productId: '1', quantity: 1, status: 'completed', createdAt: '2024-01-15T10:30:00Z' },
      { id: '2', userId: '3', productId: '3', quantity: 2, status: 'pending', createdAt: '2024-01-16T14:20:00Z' },
      { id: '3', userId: '1', productId: '2', quantity: 1, status: 'completed', createdAt: '2024-01-17T09:15:00Z' },
      { id: '4', userId: '4', productId: '5', quantity: 1, status: 'completed', createdAt: '2024-01-18T16:45:00Z' },
      { id: '5', userId: '6', productId: '10', quantity: 3, status: 'pending', createdAt: '2024-01-19T11:30:00Z' },
      { id: '6', userId: '7', productId: '11', quantity: 2, status: 'completed', createdAt: '2024-01-20T08:20:00Z' },
      { id: '7', userId: '8', productId: '4', quantity: 1, status: 'cancelled', createdAt: '2024-01-21T13:10:00Z' },
      { id: '8', userId: '5', productId: '6', quantity: 1, status: 'completed', createdAt: '2024-01-22T15:45:00Z' },
      { id: '9', userId: '9', productId: '15', quantity: 1, status: 'pending', createdAt: '2024-01-23T12:30:00Z' },
      { id: '10', userId: '10', productId: '17', quantity: 2, status: 'completed', createdAt: '2024-01-24T10:15:00Z' },
      { id: '11', userId: '11', productId: '13', quantity: 3, status: 'pending', createdAt: '2024-01-25T14:00:00Z' },
      { id: '12', userId: '12', productId: '8', quantity: 1, status: 'completed', createdAt: '2024-01-26T09:30:00Z' },
      { id: '13', userId: '1', productId: '12', quantity: 1, status: 'completed', createdAt: '2024-01-27T16:20:00Z' },
      { id: '14', userId: '3', productId: '7', quantity: 1, status: 'pending', createdAt: '2024-01-28T11:45:00Z' },
      { id: '15', userId: '2', productId: '14', quantity: 2, status: 'cancelled', createdAt: '2024-01-29T13:15:00Z' },
      { id: '16', userId: '4', productId: '18', quantity: 4, status: 'completed', createdAt: '2024-01-30T08:50:00Z' },
      { id: '17', userId: '6', productId: '19', quantity: 1, status: 'pending', createdAt: '2024-01-31T10:25:00Z' },
      { id: '18', userId: '8', productId: '20', quantity: 1, status: 'completed', createdAt: '2024-02-01T15:10:00Z' }
    ];
  }

  // User operations
  getUsers(): User[] {
    return [...this.users];
  }

  getUserById(id: string): User | undefined {
    return this.users.find(user => user.id === id);
  }

  getUserByApiKey(apiKey: string): User | undefined {
    return this.users.find(user => user.apiKey === apiKey);
  }

  createUser(userData: CreateUserData): User {
    const newUser: User = {
      id: String(this.users.length + 1),
      ...userData,
      apiKey: `${userData.tier}-key-${Date.now()}`
    };
    this.users.push(newUser);
    return newUser;
  }

  // Product operations
  getProducts(): Product[] {
    return [...this.products];
  }

  getProductById(id: string): Product | undefined {
    return this.products.find(product => product.id === id);
  }

  createProduct(productData: CreateProductData): Product {
    const newProduct: Product = {
      id: String(this.products.length + 1),
      ...productData
    };
    this.products.push(newProduct);
    return newProduct;
  }

  // Order operations
  getOrders(): Order[] {
    return [...this.orders];
  }

  getOrderById(id: string): Order | undefined {
    return this.orders.find(order => order.id === id);
  }

  getOrdersByUserId(userId: string): Order[] {
    return this.orders.filter(order => order.userId === userId);
  }

  createOrder(orderData: CreateOrderData): Order {
    const newOrder: Order = {
      id: String(this.orders.length + 1),
      ...orderData,
      createdAt: new Date().toISOString()
    };
    this.orders.push(newOrder);
    return newOrder;
  }
}

// Singleton instance
const db = new InMemoryDB();

export default db;