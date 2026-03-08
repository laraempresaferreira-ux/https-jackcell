import { ServiceOrder } from '@/types/serviceOrder';

const STORAGE_KEY = 'jackcell_orders';

function generateId(): string {
  return crypto.randomUUID();
}

function generateNumero(): string {
  const now = new Date();
  const year = now.getFullYear().toString().slice(-2);
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const rand = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
  return `OS${year}${month}-${rand}`;
}

export function getOrders(): ServiceOrder[] {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveOrders(orders: ServiceOrder[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

export function createOrder(data: Omit<ServiceOrder, 'id' | 'numero' | 'status' | 'dataCriacao' | 'dataAtualizacao'>): ServiceOrder {
  const now = new Date().toISOString();
  const order: ServiceOrder = {
    ...data,
    id: generateId(),
    numero: generateNumero(),
    status: 'recebido',
    dataCriacao: now,
    dataAtualizacao: now,
  };
  const orders = getOrders();
  orders.unshift(order);
  saveOrders(orders);
  return order;
}

export function updateOrder(id: string, updates: Partial<ServiceOrder>): ServiceOrder | null {
  const orders = getOrders();
  const index = orders.findIndex(o => o.id === id);
  if (index === -1) return null;
  orders[index] = { ...orders[index], ...updates, dataAtualizacao: new Date().toISOString() };
  saveOrders(orders);
  return orders[index];
}

export function deleteOrder(id: string): boolean {
  const orders = getOrders();
  const filtered = orders.filter(o => o.id !== id);
  if (filtered.length === orders.length) return false;
  saveOrders(filtered);
  return true;
}

export function getOrderById(id: string): ServiceOrder | undefined {
  return getOrders().find(o => o.id === id);
}
