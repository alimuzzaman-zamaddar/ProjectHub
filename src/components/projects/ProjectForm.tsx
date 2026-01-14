import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Project, Member, ProjectStatus, DeliveryStatus } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';

interface ProjectFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (project: Omit<Project, 'id' | 'createdAt'> & { id?: string }) => void;
  project?: Project | null;
  members: Member[];
}

export function ProjectForm({ isOpen, onClose, onSave, project, members }: ProjectFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    assignedMemberIds: [] as string[],
    deadline: '',
    price: 0,
    clientName: '',
    status: 'pending' as ProjectStatus,
    deliveryStatus: 'not_delivered' as DeliveryStatus,
    progress: 0,
    notes: '',
  });

  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name,
        assignedMemberIds: project.assignedMemberIds,
        deadline: project.deadline,
        price: project.price,
        clientName: project.clientName,
        status: project.status,
        deliveryStatus: project.deliveryStatus,
        progress: project.progress,
        notes: project.notes,
      });
    } else {
      setFormData({
        name: '',
        assignedMemberIds: [],
        deadline: '',
        price: 0,
        clientName: '',
        status: 'pending',
        deliveryStatus: 'not_delivered',
        progress: 0,
        notes: '',
      });
    }
  }, [project, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      id: project?.id,
    });
    onClose();
  };

  const toggleMember = (memberId: string) => {
    setFormData((prev) => ({
      ...prev,
      assignedMemberIds: prev.assignedMemberIds.includes(memberId)
        ? prev.assignedMemberIds.filter((id) => id !== memberId)
        : [...prev.assignedMemberIds, memberId],
    }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            {project ? 'Edit Project' : 'New Project'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Project Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter project name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="clientName">Client Name</Label>
              <Input
                id="clientName"
                value={formData.clientName}
                onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                placeholder="Enter client name"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="deadline">Deadline</Label>
              <Input
                id="deadline"
                type="date"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Price ($)</Label>
              <Input
                id="price"
                type="number"
                min="0"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                placeholder="0"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value: ProjectStatus) => setFormData({ ...formData, status: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="deliveryStatus">Delivery Status</Label>
              <Select
                value={formData.deliveryStatus}
                onValueChange={(value: DeliveryStatus) =>
                  setFormData({ ...formData, deliveryStatus: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="not_delivered">Not Delivered</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3">
            <Label>Progress ({formData.progress}%)</Label>
            <Slider
              value={[formData.progress]}
              onValueChange={([value]) => setFormData({ ...formData, progress: value })}
              max={100}
              step={5}
              className="w-full"
            />
          </div>

          <div className="space-y-3">
            <Label>Assign Team Members</Label>
            <div className="grid gap-2 sm:grid-cols-2">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center space-x-2 rounded-lg border border-border bg-secondary/50 p-3"
                >
                  <Checkbox
                    id={member.id}
                    checked={formData.assignedMemberIds.includes(member.id)}
                    onCheckedChange={() => toggleMember(member.id)}
                  />
                  <label
                    htmlFor={member.id}
                    className="flex-1 cursor-pointer text-sm font-medium leading-none"
                  >
                    <span className="block">{member.name}</span>
                    <span className="block text-xs text-muted-foreground">{member.position}</span>
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Additional notes about the project..."
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">{project ? 'Update Project' : 'Create Project'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
