export type ProjectStatus = 'pending' | 'active' | 'completed';
export type DeliveryStatus = 'not_delivered' | 'delivered';

export interface Project {
  id: string;
  name: string;
  assignedMemberIds: string[];
  deadline: string;
  price: number;
  clientName: string;
  status: ProjectStatus;
  deliveryStatus: DeliveryStatus;
  progress: number;
  notes: string;
  createdAt: string;
}

export interface Member {
  id: string;
  name: string;
  position: string;
  email: string;
  avatar?: string;
  createdAt: string;
}

export interface DashboardStats {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  pendingProjects: number;
  totalMembers: number;
  deliveredProjects: number;
  totalRevenue: number;
}
