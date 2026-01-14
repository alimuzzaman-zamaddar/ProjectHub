import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { useLocalStorage, initializeLocalStorage } from '@/hooks/useLocalStorage';
import { demoProjects, demoMembers } from '@/data/demoData';
import { Project, Member } from '@/types';
import { MemberTable } from '@/components/members/MemberTable';
import { MemberForm } from '@/components/members/MemberForm';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function Members() {
  const [projects, setProjects] = useLocalStorage<Project[]>('projects', demoProjects);
  const [members, setMembers] = useLocalStorage<Member[]>('members', demoMembers);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    initializeLocalStorage('projects', demoProjects);
    initializeLocalStorage('members', demoMembers);
  }, []);

  const handleSaveMember = (memberData: Omit<Member, 'id' | 'createdAt'> & { id?: string }) => {
    if (memberData.id) {
      // Update existing member
      setMembers((prev) =>
        prev.map((m) =>
          m.id === memberData.id
            ? { ...m, ...memberData }
            : m
        )
      );
    } else {
      // Create new member
      const newMember: Member = {
        ...memberData,
        id: `member-${Date.now()}`,
        createdAt: new Date().toISOString().split('T')[0],
      };
      setMembers((prev) => [...prev, newMember]);
    }
  };

  const handleEditMember = (member: Member) => {
    setEditingMember(member);
    setIsFormOpen(true);
  };

  const handleDeleteMember = (memberId: string) => {
    setDeleteId(memberId);
  };

  const confirmDelete = () => {
    if (deleteId) {
      // Remove member from all projects
      setProjects((prev) =>
        prev.map((project) => ({
          ...project,
          assignedMemberIds: project.assignedMemberIds.filter((id) => id !== deleteId),
        }))
      );
      // Delete the member
      setMembers((prev) => prev.filter((m) => m.id !== deleteId));
      setDeleteId(null);
    }
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingMember(null);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Team Members</h1>
          <p className="text-muted-foreground">
            Manage your team and view their project assignments.
          </p>
        </div>
        <Button onClick={() => setIsFormOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Member
        </Button>
      </div>

      {/* Members Table */}
      <MemberTable
        members={members}
        projects={projects}
        onEdit={handleEditMember}
        onDelete={handleDeleteMember}
      />

      {/* Member Form Dialog */}
      <MemberForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSave={handleSaveMember}
        member={editingMember}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Team Member</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this team member? They will be unassigned from all
              projects. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
