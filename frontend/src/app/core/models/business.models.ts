export interface Address {
    street: string;
    city: string;
    state: string;
    zipCode: string;
}

export interface Customer {
    id: string;
    name: string;
    cpfCnpj: string;
    personType: 'PF' | 'PJ';
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    active: boolean;
}

export interface CustomerRequest {
    name: string;
    cpfCnpj: string;
    personType: 'PF' | 'PJ';
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
}

export interface Vehicle {
    id: string;
    customerId: string;
    customerName?: string;
    licensePlate: string;
    brand: string;
    model: string;
    color: string;
    year: number;
    chassisNumber: string;
    engineNumber: string;
    currentMileage: number;
    fuelType: 'GASOLINE' | 'ETHANOL' | 'FLEX' | 'DIESEL' | 'ELECTRIC' | 'HYBRID';
    active: boolean;
}

export interface VehicleRequest {
    customerId: string;
    licensePlate: string;
    brand: string;
    model: string;
    color: string;
    year: number;
    chassisNumber?: string;
    engineNumber?: string;
    currentMileage: number;
    fuelType: string;
}

export interface Service {
    id: string;
    code: string;
    name: string;
    description?: string;
    category: string;
    price: number;
    estimatedMinutes: number;
    active: boolean;
    createdAt?: string;
}

export interface ServiceRequest {
    code: string;
    name: string;
    description?: string;
    category: string;
    price: number;
    estimatedMinutes: number;
}

export interface Part {
    id: string;
    code: string;
    name: string;
    description?: string;
    brand: string;
    category: string;
    costPrice: number;
    salePrice: number;
    stockQuantity: number;
    minStockLevel: number;
    location?: string;
    active: boolean;
    lowStock?: boolean;
    createdAt?: string;
}

export interface PartRequest {
    code: string;
    name: string;
    description?: string;
    brand: string;
    category: string;
    costPrice: number;
    salePrice: number;
    stockQuantity: number;
    minStockLevel: number;
    location?: string;
}

export interface ServiceOrderItem {
    id: string;
    serviceId: string;
    serviceName: string;
    mechanicId?: string;
    mechanicName?: string;
    description?: string;
    quantity: number;
    unitPrice: number;
    discount: number;
    totalPrice: number;
    status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
    notes?: string;
}

export interface PartUsage {
    id: string;
    partId: string;
    partName?: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    usedAt?: string;
}

export interface ServiceOrder {
    id: string;
    orderNumber: string;
    vehicleId: string;
    vehiclePlate?: string;
    vehicleModel?: string;
    customerId: string;
    customerName?: string;
    status: 'OPEN' | 'IN_PROGRESS' | 'WAITING_PARTS' | 'WAITING_APPROVAL' | 'APPROVED' | 'COMPLETED' | 'DELIVERED' | 'CANCELED';
    entryDate: string;
    completionDate?: string;
    deliveryDate?: string;
    laborTotal: number;
    partsTotal: number;
    discount: number;
    totalAmount: number;
    notes?: string;
    paymentMethod?: 'CASH' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'PIX' | 'TRANSFER';
    items: ServiceOrderItem[];
    partUsages: PartUsage[];
}

export interface ServiceOrderRequest {
    customerId: string;
    vehicleId: string;
    customerComplaint?: string;
    notes?: string;
}

export interface ServiceOrderItemRequest {
    serviceId: string;
    mechanicId?: string;
    description?: string;
    quantity: number;
    unitPrice: number;
    discount?: number;
}

export interface PartUsageRequest {
    partId: string;
    quantity: number;
}

export interface User {
    id: string;
    username: string;
    name: string;
    email: string;
    role: 'ADMIN' | 'MANAGER' | 'TECHNICIAN';
    active: boolean;
}

export interface UserRequest {
    username: string;
    name: string;
    email: string;
    password?: string;
    role: string;
}

export interface PageResponse<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
}
