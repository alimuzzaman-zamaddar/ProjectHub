import { Edit2, Trash2, FolderKanban } from 'lucide-react';
import { Member, Project } from '@/types';
import { ProgressBar } from '@/components/projects/ProgressBar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface MemberTableProps {
  members: Member[];
  projects: Project[];
  onEdit: (member: Member) => void;
  onDelete: (memberId: string) => void;
}

export function MemberTable({ members, projects, onEdit, onDelete }: MemberTableProps) {
  const getMemberProjects = (memberId: string) => {
    return projects.filter((p) => p.assignedMemberIds.includes(memberId));
  };

  const getAverageProgress = (memberProjects: Project[]) => {
    if (memberProjects.length === 0) return 0;
    const total = memberProjects.reduce((sum, p) => sum + p.progress, 0);
    return Math.round(total / memberProjects.length);
  };

  if (members.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card py-12">
        <p className="text-muted-foreground">No team members found</p>
        <p className="text-sm text-muted-foreground">Add your first team member to get started</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground">Member</TableHead>
              <TableHead className="text-muted-foreground">Position</TableHead>
              <TableHead className="text-muted-foreground">Assigned Projects</TableHead>
              <TableHead className="text-muted-foreground">Total Projects</TableHead>
              <TableHead className="min-w-[150px] text-muted-foreground">Avg. Progress</TableHead>
              <TableHead className="text-right text-muted-foreground">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.map((member) => {
              const memberProjects = getMemberProjects(member.id);
              const avgProgress = getAverageProgress(memberProjects);

              return (
                <TableRow key={member.id} className="border-border">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 font-semibold text-primary">
                        {member.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')
                          .toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{member.name}</p>
                        <p className="text-xs text-muted-foreground">{member.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="font-normal">
                      {member.position}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {memberProjects.length > 0 ? (
                        memberProjects.slice(0, 2).map((project) => (
                          <Badge key={project.id} variant="outline" className="text-xs">
                            {project.name.length > 15
                              ? project.name.substring(0, 15) + '...'
                              : project.name}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-sm text-muted-foreground">No projects</span>
                      )}
                      {memberProjects.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{memberProjects.length - 2} more
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <FolderKanban className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium text-foreground">{memberProjects.length}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <ProgressBar value={avgProgress} size="sm" />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onEdit(member)}
                        className="h-8 w-8 text-muted-foreground hover:text-foreground"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onDelete(member.id)}
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
