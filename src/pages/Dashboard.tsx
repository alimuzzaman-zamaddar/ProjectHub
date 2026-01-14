import { useEffect } from 'react';
import { FolderKanban, TrendingUp, Clock, CheckCircle } from 'lucide-react';
import { useLocalStorage, initializeLocalStorage } from '@/hooks/useLocalStorage';
import { demoProjects, demoMembers } from '@/data/demoData';
import { Project, Member, DashboardStats } from '@/types';
import { SummaryCards } from '@/components/dashboard/SummaryCards';
import { ProjectTable } from '@/components/projects/ProjectTable';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ProgressBar } from '@/components/projects/ProgressBar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function Dashboard() {
  const [projects] = useLocalStorage<Project[]>('projects', demoProjects);
  const [members] = useLocalStorage<Member[]>('members', demoMembers);

  useEffect(() => {
    initializeLocalStorage('projects', demoProjects);
    initializeLocalStorage('members', demoMembers);
  }, []);

  const stats: DashboardStats = {
    totalProjects: projects.length,
    activeProjects: projects.filter((p) => p.status === 'active').length,
    completedProjects: projects.filter((p) => p.status === 'completed').length,
    pendingProjects: projects.filter((p) => p.status === 'pending').length,
    totalMembers: members.length,
    deliveredProjects: projects.filter((p) => p.deliveryStatus === 'delivered').length,
    totalRevenue: projects.reduce((sum, p) => sum + p.price, 0),
  };

  const recentProjects = [...projects]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const upcomingDeadlines = [...projects]
    .filter((p) => p.status !== 'completed')
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 5);

  const getStatusColor = (status: Project['status']) => {
    const colors = {
      pending: 'bg-warning/20 text-warning border-warning/30',
      active: 'bg-primary/20 text-primary border-primary/30',
      completed: 'bg-success/20 text-success border-success/30',
    };
    return colors[status];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const getDaysUntilDeadline = (deadline: string) => {
    const today = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back! Here's an overview of your projects.
        </p>
      </div>

      {/* Summary Cards */}
      <SummaryCards stats={stats} />

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Projects */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <FolderKanban className="h-5 w-5 text-primary" />
              Recent Projects
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentProjects.map((project) => (
              <div
                key={project.id}
                className="flex items-center justify-between rounded-lg border border-border bg-secondary/30 p-3"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground truncate">{project.name}</p>
                  <p className="text-sm text-muted-foreground">{project.clientName}</p>
                </div>
                <div className="flex items-center gap-3 ml-4">
                  <ProgressBar value={project.progress} size="sm" className="w-24" />
                  <Badge variant="outline" className={cn('capitalize', getStatusColor(project.status))}>
                    {project.status}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Upcoming Deadlines */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Clock className="h-5 w-5 text-warning" />
              Upcoming Deadlines
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingDeadlines.map((project) => {
              const daysLeft = getDaysUntilDeadline(project.deadline);
              const isOverdue = daysLeft < 0;
              const isUrgent = daysLeft >= 0 && daysLeft <= 7;

              return (
                <div
                  key={project.id}
                  className="flex items-center justify-between rounded-lg border border-border bg-secondary/30 p-3"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{project.name}</p>
                    <p className="text-sm text-muted-foreground">Due: {formatDate(project.deadline)}</p>
                  </div>
                  <Badge
                    variant="outline"
                    className={cn(
                      isOverdue
                        ? 'bg-destructive/20 text-destructive border-destructive/30'
                        : isUrgent
                        ? 'bg-warning/20 text-warning border-warning/30'
                        : 'bg-primary/20 text-primary border-primary/30'
                    )}
                  >
                    {isOverdue
                      ? `${Math.abs(daysLeft)} days overdue`
                      : daysLeft === 0
                      ? 'Due today'
                      : `${daysLeft} days left`}
                  </Badge>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Team Workload Overview */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <TrendingUp className="h-5 w-5 text-info" />
            Team Workload
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {members.map((member) => {
              const memberProjects = projects.filter((p) =>
                p.assignedMemberIds.includes(member.id)
              );
              const activeCount = memberProjects.filter((p) => p.status === 'active').length;

              return (
                <div
                  key={member.id}
                  className="rounded-lg border border-border bg-secondary/30 p-4"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-sm font-semibold text-primary">
                      {member.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{member.name}</p>
                      <p className="text-xs text-muted-foreground">{member.position}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Active Projects</span>
                    <Badge variant="secondary">{activeCount}</Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
