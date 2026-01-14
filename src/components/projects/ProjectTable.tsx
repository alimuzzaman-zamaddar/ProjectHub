import { Edit2, Trash2 } from 'lucide-react';
import { Project, Member } from '@/types';
import { ProgressBar } from './ProgressBar';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

interface ProjectTableProps {
  projects: Project[];
  members: Member[];
  onEdit: (project: Project) => void;
  onDelete: (projectId: string) => void;
}

export function ProjectTable({ projects, members, onEdit, onDelete }: ProjectTableProps) {
  const getMemberNames = (memberIds: string[]) => {
    return memberIds
      .map((id) => members.find((m) => m.id === id)?.name)
      .filter(Boolean)
      .join(', ');
  };

  const getStatusBadge = (status: Project['status']) => {
    const styles = {
      pending: 'bg-warning/20 text-warning border-warning/30',
      active: 'bg-primary/20 text-primary border-primary/30',
      completed: 'bg-success/20 text-success border-success/30',
    };
    return (
      <Badge variant="outline" className={cn('capitalize', styles[status])}>
        {status}
      </Badge>
    );
  };

  const getDeliveryBadge = (deliveryStatus: Project['deliveryStatus']) => {
    const isDelivered = deliveryStatus === 'delivered';
    return (
      <Badge
        variant="outline"
        className={cn(
          isDelivered
            ? 'bg-success/20 text-success border-success/30'
            : 'bg-destructive/20 text-destructive border-destructive/30'
        )}
      >
        {isDelivered ? 'Delivered' : 'Not Delivered'}
      </Badge>
    );
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card py-12">
        <p className="text-muted-foreground">No projects found</p>
        <p className="text-sm text-muted-foreground">Create your first project to get started</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground">Project</TableHead>
              <TableHead className="text-muted-foreground">Client</TableHead>
              <TableHead className="text-muted-foreground">Team</TableHead>
              <TableHead className="text-muted-foreground">Deadline</TableHead>
              <TableHead className="text-muted-foreground">Price</TableHead>
              <TableHead className="text-muted-foreground">Status</TableHead>
              <TableHead className="text-muted-foreground">Delivery</TableHead>
              <TableHead className="min-w-[150px] text-muted-foreground">Progress</TableHead>
              <TableHead className="text-right text-muted-foreground">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects.map((project) => (
              <TableRow key={project.id} className="border-border">
                <TableCell className="font-medium text-foreground">
                  <div>
                    <p className="font-semibold">{project.name}</p>
                    {project.notes && (
                      <p className="mt-0.5 max-w-[200px] truncate text-xs text-muted-foreground">
                        {project.notes}
                      </p>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">{project.clientName}</TableCell>
                <TableCell className="text-muted-foreground">
                  <span className="max-w-[150px] truncate">
                    {getMemberNames(project.assignedMemberIds) || 'Unassigned'}
                  </span>
                </TableCell>
                <TableCell className="text-muted-foreground">{formatDate(project.deadline)}</TableCell>
                <TableCell className="font-medium text-foreground">{formatPrice(project.price)}</TableCell>
                <TableCell>{getStatusBadge(project.status)}</TableCell>
                <TableCell>{getDeliveryBadge(project.deliveryStatus)}</TableCell>
                <TableCell>
                  <ProgressBar value={project.progress} size="sm" />
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(project)}
                      className="h-8 w-8 text-muted-foreground hover:text-foreground"
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(project.id)}
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
