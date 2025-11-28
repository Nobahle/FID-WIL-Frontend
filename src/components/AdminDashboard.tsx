import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { toast } from 'sonner@2.0.3';
import { Shield, LogOut, UserPlus, Users as UsersIcon, AlertCircle } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { UserGuide } from './UserGuide';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface AdminDashboardProps {
  user: any;
  accessToken: string;
  onLogout: () => void;
}

export function AdminDashboard({ user, accessToken, onLogout }: AdminDashboardProps) {
  const [users, setUsers] = useState<any[]>([]);
  const [bugReports, setBugReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users');
  const [showCreateCoordinator, setShowCreateCoordinator] = useState(false);

  // Coordinator form
  const [coordName, setCoordName] = useState('');
  const [coordEmail, setCoordEmail] = useState('');
  const [coordPassword, setCoordPassword] = useState('');
  const [coordCourse, setCoordCourse] = useState('');
  const [creatingCoord, setCreatingCoord] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch users
      const usersResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-09da9afe/admin/users`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      const usersData = await usersResponse.json();
      if (usersResponse.ok) {
        setUsers(usersData.users || []);
      }

      // Fetch bug reports
      const bugsResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-09da9afe/admin/bug-reports`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      const bugsData = await bugsResponse.json();
      if (bugsResponse.ok) {
        setBugReports(bugsData.bugReports || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUserStatus = async (userId: string, currentStatus: boolean) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-09da9afe/admin/users/${userId}/status`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ active: !currentStatus }),
        }
      );

      const data = await response.json();
      if (response.ok) {
        toast.success(`User ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
        fetchData();
      } else {
        toast.error(data.error || 'Failed to update user status');
      }
    } catch (error) {
      console.error('Update error:', error);
      toast.error('Failed to update user status');
    }
  };

  const handleCreateCoordinator = async () => {
    if (!coordName || !coordEmail || !coordPassword || !coordCourse) {
      toast.error('Please fill in all fields');
      return;
    }

    if (coordPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setCreatingCoord(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-09da9afe/signup`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            email: coordEmail,
            password: coordPassword,
            role: 'wil_coordinator',
            name: coordName,
            course: coordCourse,
          }),
        }
      );

      const data = await response.json();
      if (response.ok) {
        toast.success('WIL Coordinator created successfully');
        setShowCreateCoordinator(false);
        setCoordName('');
        setCoordEmail('');
        setCoordPassword('');
        setCoordCourse('');
        fetchData();
      } else {
        toast.error(data.error || 'Failed to create coordinator');
      }
    } catch (error) {
      console.error('Create error:', error);
      toast.error('Failed to create coordinator');
    } finally {
      setCreatingCoord(false);
    }
  };

  const getUserStats = () => {
    const students = users.filter(u => u.role === 'student').length;
    const businesses = users.filter(u => u.role === 'business').length;
    const coordinators = users.filter(u => u.role === 'wil_coordinator').length;
    const admins = users.filter(u => u.role === 'admin').length;
    return { students, businesses, coordinators, admins };
  };

  const stats = getUserStats();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Shield className="h-8 w-8 text-red-600" />
              <div>
                <h1 className="text-xl">Administrator Portal</h1>
                <p className="text-sm text-gray-600">System Management</p>
              </div>
            </div>
            <Button variant="outline" onClick={onLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Students</CardDescription>
              <CardTitle className="text-3xl">{stats.students}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Businesses</CardDescription>
              <CardTitle className="text-3xl">{stats.businesses}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Coordinators</CardDescription>
              <CardTitle className="text-3xl">{stats.coordinators}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Bug Reports</CardDescription>
              <CardTitle className="text-3xl text-red-600">{bugReports.length}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="users">User Management</TabsTrigger>
            <TabsTrigger value="bugs">Bug Reports</TabsTrigger>
            <TabsTrigger value="guide">User Guide</TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="mt-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>User Management</CardTitle>
                    <CardDescription>
                      Manage all users in the system
                    </CardDescription>
                  </div>
                  <Button onClick={() => setShowCreateCoordinator(true)}>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Add WIL Coordinator
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8">Loading users...</div>
                ) : (
                  <div className="space-y-3">
                    {users.map((usr) => (
                      <div key={usr.id} className="flex justify-between items-center p-4 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p>{usr.name}</p>
                            <Badge variant="outline">
                              {usr.role === 'wil_coordinator' ? 'Coordinator' : usr.role}
                            </Badge>
                            {!usr.active && <Badge variant="destructive">Inactive</Badge>}
                          </div>
                          <p className="text-sm text-gray-600">{usr.email}</p>
                          {usr.businessName && (
                            <p className="text-sm text-gray-500">{usr.businessName}</p>
                          )}
                          {usr.course && (
                            <p className="text-sm text-gray-500">{usr.course}</p>
                          )}
                        </div>
                        {usr.role !== 'admin' && (
                          <Button
                            variant={usr.active ? 'destructive' : 'default'}
                            size="sm"
                            onClick={() => handleToggleUserStatus(usr.id, usr.active)}
                          >
                            {usr.active ? 'Deactivate' : 'Activate'}
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bugs" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Bug Reports</CardTitle>
                <CardDescription>
                  Review and manage bug reports from users
                </CardDescription>
              </CardHeader>
              <CardContent>
                {bugReports.length === 0 ? (
                  <div className="text-center py-8 text-gray-600">
                    No bug reports submitted
                  </div>
                ) : (
                  <div className="space-y-3">
                    {bugReports.map((bug) => (
                      <Card key={bug.id}>
                        <CardHeader>
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <CardTitle className="text-lg">{bug.title}</CardTitle>
                              <CardDescription>
                                {bug.userEmail} • {new Date(bug.createdAt).toLocaleString()}
                              </CardDescription>
                            </div>
                            <Badge variant={bug.priority === 'high' ? 'destructive' : 'default'}>
                              {bug.priority}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-gray-700">{bug.description}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="guide" className="mt-6">
            <UserGuide role="admin" />
          </TabsContent>
        </Tabs>
      </div>

      {/* Create Coordinator Dialog */}
      <Dialog open={showCreateCoordinator} onOpenChange={setShowCreateCoordinator}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create WIL Coordinator</DialogTitle>
            <DialogDescription>
              Add a new WIL coordinator to the system
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="coord-name">Full Name *</Label>
              <Input
                id="coord-name"
                value={coordName}
                onChange={(e) => setCoordName(e.target.value)}
                required
              />
            </div>

            <div>
              <Label htmlFor="coord-email">Email Address *</Label>
              <Input
                id="coord-email"
                type="email"
                value={coordEmail}
                onChange={(e) => setCoordEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <Label htmlFor="coord-password">Password *</Label>
              <Input
                id="coord-password"
                type="password"
                placeholder="Min. 6 characters"
                value={coordPassword}
                onChange={(e) => setCoordPassword(e.target.value)}
                required
              />
            </div>

            <div>
              <Label htmlFor="coord-course">Assigned Course *</Label>
              <Select value={coordCourse} onValueChange={setCoordCourse}>
                <SelectTrigger>
                  <SelectValue placeholder="Select course" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Computer Science">Computer Science</SelectItem>
                  <SelectItem value="Engineering">Engineering</SelectItem>
                  <SelectItem value="Business Administration">Business Administration</SelectItem>
                  <SelectItem value="Marketing">Marketing</SelectItem>
                  <SelectItem value="Accounting">Accounting</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowCreateCoordinator(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateCoordinator} disabled={creatingCoord}>
                {creatingCoord ? 'Creating...' : 'Create Coordinator'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
