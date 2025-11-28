import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { toast } from 'sonner@2.0.3';
import { Users, LogOut, Building2, Search } from 'lucide-react';
import { UserGuide } from './UserGuide';
import { BugReporter } from './BugReporter';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { projectId } from '../utils/supabase/info';

interface CoordinatorDashboardProps {
  user: any;
  accessToken: string;
  onLogout: () => void;
}

export function CoordinatorDashboard({ user, accessToken, onLogout }: CoordinatorDashboardProps) {
  const [students, setStudents] = useState<any[]>([]);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('students');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch students
      const studentsResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-09da9afe/coordinator/students`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      const studentsData = await studentsResponse.json();
      if (studentsResponse.ok) {
        setStudents(studentsData.students || []);
      }

      // Fetch businesses
      const businessesResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-09da9afe/coordinator/businesses`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      const businessesData = await businessesResponse.json();
      if (businessesResponse.ok) {
        setBusinesses(businessesData.businesses || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const getPlacementStats = () => {
    const placedSystem = students.filter(s => s.placementStatus === 'placed_system').length;
    const placedExternal = students.filter(s => s.placementStatus === 'placed_external').length;
    const unplaced = students.filter(s => s.placementStatus === 'unplaced').length;
    return { placedSystem, placedExternal, unplaced, total: students.length };
  };

  const stats = getPlacementStats();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Users className="h-8 w-8 text-green-600" />
              <div>
                <h1 className="text-xl">WIL Coordinator Portal</h1>
                <p className="text-sm text-gray-600">
                  {user.name} • {user.course}
                </p>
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
              <CardDescription>Total Students</CardDescription>
              <CardTitle className="text-3xl">{stats.total}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Placed via Portal</CardDescription>
              <CardTitle className="text-3xl text-green-600">{stats.placedSystem}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Self-Placed</CardDescription>
              <CardTitle className="text-3xl text-blue-600">{stats.placedExternal}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Unplaced</CardDescription>
              <CardTitle className="text-3xl text-orange-600">{stats.unplaced}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="businesses">Partner Businesses</TabsTrigger>
            <TabsTrigger value="guide">User Guide</TabsTrigger>
            <TabsTrigger value="bug">Report Bug</TabsTrigger>
          </TabsList>

          <TabsContent value="students" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Student Placements</CardTitle>
                <CardDescription>
                  Monitor student placement status for {user.course}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <Label htmlFor="search">Search by name or email</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="search"
                      placeholder="Search students..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                {loading ? (
                  <div className="text-center py-8">Loading students...</div>
                ) : (
                  <div className="space-y-3">
                    {students
                      .filter(student => 
                        student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        student.email.toLowerCase().includes(searchQuery.toLowerCase())
                      )
                      .map((student) => (
                        <div key={student.id} className="flex justify-between items-center p-4 border rounded-lg">
                          <div className="flex-1">
                            <p>{student.name}</p>
                            <p className="text-sm text-gray-600">{student.email}</p>
                            <p className="text-sm text-gray-500">{student.stream}</p>
                          </div>
                          <Badge 
                            variant={
                              student.placementStatus === 'placed_system' ? 'default' :
                              student.placementStatus === 'placed_external' ? 'secondary' :
                              'outline'
                            }
                          >
                            {student.placementStatus === 'placed_system' && 'Placed via Portal'}
                            {student.placementStatus === 'placed_external' && 'Self-Placed'}
                            {student.placementStatus === 'unplaced' && 'Unplaced'}
                          </Badge>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="businesses" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Partner Businesses</CardTitle>
                <CardDescription>
                  Companies offering internships for {user.course}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8">Loading businesses...</div>
                ) : businesses.length === 0 ? (
                  <div className="text-center py-8 text-gray-600">
                    No businesses currently offering internships
                  </div>
                ) : (
                  <div className="space-y-3">
                    {businesses.map((business) => (
                      <div key={business.id} className="flex items-center gap-3 p-4 border rounded-lg">
                        <Building2 className="h-8 w-8 text-purple-600" />
                        <div className="flex-1">
                          <p>{business.businessName}</p>
                          <p className="text-sm text-gray-600">{business.email}</p>
                          {business.phone && (
                            <p className="text-sm text-gray-500">{business.phone}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="guide" className="mt-6">
            <UserGuide role="wil_coordinator" />
          </TabsContent>

          <TabsContent value="bug" className="mt-6">
            <BugReporter userEmail={user.email} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
