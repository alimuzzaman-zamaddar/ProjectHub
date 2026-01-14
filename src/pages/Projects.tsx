import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { useLocalStorage, initializeLocalStorage } from '@/hooks/useLocalStorage';
import { demoProjects, demoMembers } from '@/data/demoData';
import { Project, Member } from '@/types';
import { ProjectTable } from '@/components/projects/ProjectTable';
import { ProjectForm } from '@/components/projects/ProjectForm';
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

export default function Projects() {
  const [projects, setProjects] = useLocalStorage<Project[]>('projects', demoProjects);
  const [members] = useLocalStorage<Member[]>('members', demoMembers);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    initializeLocalStorage('projects', demoProjects);
    initializeLocalStorage('members', demoMembers);
  }, []);

  const handleSaveProject = (projectData: Omit<Project, 'id' | 'createdAt'> & { id?: string }) => {
    if (projectData.id) {
      // Update existing project
      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectData.id
            ? { ...p, ...projectData }
            : p
        )
      );
    } else {
      // Create new project
      const newProject: Project = {
        ...projectData,
        id: `project-${Date.now()}`,
        createdAt: new Date().toISOString().split('T')[0],
      };
      setProjects((prev) => [...prev, newProject]);
    }
  };

  const handleEditProject = (project: Project) => {
    setEditingProject(project);
    setIsFormOpen(true);
  };

  const handleDeleteProject = (projectId: string) => {
    setDeleteId(projectId);
  };

  const confirmDelete = () => {
    if (deleteId) {
      setProjects((prev) => prev.filter((p) => p.id !== deleteId));
      setDeleteId(null);
    }
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingProject(null);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Projects</h1>
          <p className="text-muted-foreground">
            Manage your projects, track progress, and monitor deadlines.
          </p>
        </div>
        <Button onClick={() => setIsFormOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          New Project
        </Button>
      </div>

      {/* Projects Table */}
      <ProjectTable
        projects={projects}
        members={members}
        onEdit={handleEditProject}
        onDelete={handleDeleteProject}
      />

      {/* Project Form Dialog */}
      <ProjectForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSave={handleSaveProject}
        project={editingProject}
        members={members}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Project</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this project? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
