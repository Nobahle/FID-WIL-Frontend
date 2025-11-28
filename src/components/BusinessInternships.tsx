import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { toast } from 'sonner@2.0.3';
import { Plus, Edit, Trash2, Users, Eye, Download } from 'lucide-react';
import { projectId } from '../utils/supabase/info';

interface BusinessInternshipsProps {
  user: any;
  accessToken: string;
}

export function BusinessInternships({ user, accessToken }: BusinessInternshipsProps) {
  const [internships, setInternships] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showApplicationsDialog, setShowApplicationsDialog] = useState(false);
  const [selectedInternship, setSelectedInternship] = useState<any>(null);
  const [applications, setApplications] = useState<any[]>([]);

  // Form fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [course, setCourse] = useState('');
  const [stream, setStream] = useState('all');
  const [deadline, setDeadline] = useState('');
  const [positions, setPositions] = useState('1');
  const [externalTestLink, setExternalTestLink] = useState('');

  useEffect(() => {
    fetchInternships();
  }, []);

  const fetchInternships = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-09da9afe/internships/my`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      const data = await response.json();
      if (response.ok) {
        setInternships(data.internships || []);
      }
    } catch (error) {
      console.error('Error fetching internships:', error);
      toast.error('Failed to load internships');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setRequirements('');
    setCourse('');
    setStream('all');
    setDeadline('');
    setPositions('1');
    setExternalTestLink('');
  };

  const handleCreate = async () => {
    if (!title || !description || !course || !deadline || !positions) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-09da9afe/internships`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            title,
            description,
            requirements,
            course,
            stream,
            deadline,
            positions,
            externalTestLink,
          }),
        }
      );

      const data = await response.json();
      if (response.ok) {
        toast.success('Internship posted successfully!');
        setShowCreateDialog(false);
        resetForm();
        fetchInternships();
      } else {
        toast.error(data.error || 'Failed to create internship');
      }
    } catch (error) {
      console.error('Create error:', error);
      toast.error('Failed to create internship');
    }
  };

  const handleEdit = async () => {
    if (!selectedInternship) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-09da9afe/internships/${selectedInternship.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            title,
            description,
            requirements,
            deadline,
            positions,
            externalTestLink,
            status: selectedInternship.status,
          }),
        }
      );

      const data = await response.json();
      if (response.ok) {
        toast.success('Internship updated successfully!');
        setShowEditDialog(false);
        setSelectedInternship(null);
        resetForm();
        fetchInternships();
      } else {
        toast.error(data.error || 'Failed to update internship');
      }
    } catch (error) {
      console.error('Update error:', error);
      toast.error('Failed to update internship');
    }
  };

  const handleDelete = async (internshipId: string) => {
    if (!confirm('Are you sure you want to delete this internship post?')) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-09da9afe/internships/${internshipId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        toast.success('Internship deleted successfully');
        fetchInternships();
      } else {
        toast.error('Failed to delete internship');
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete internship');
    }
  };

  const handleClosePost = async (internship: any) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-09da9afe/internships/${internship.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            ...internship,
            status: 'closed',
          }),
        }
      );

      if (response.ok) {
        toast.success('Internship closed');
        fetchInternships();
      } else {
        toast.error('Failed to close internship');
      }
    } catch (error) {
      console.error('Close error:', error);
      toast.error('Failed to close internship');
    }
  };

  const fetchApplications = async (internshipId: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-09da9afe/internships/${internshipId}/applications`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      const data = await response.json();
      if (response.ok) {
        setApplications(data.applications || []);
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
      toast.error('Failed to load applications');
    }
  };

  const openEditDialog = (internship: any) => {
    setSelectedInternship(internship);
    setTitle(internship.title);
    setDescription(internship.description);
    setRequirements(internship.requirements || '');
    setDeadline(internship.deadline.split('T')[0]);
    setPositions(internship.positions.toString());
    setExternalTestLink(internship.externalTestLink || '');
    setShowEditDialog(true);
  };

  const openApplicationsDialog = (internship: any) => {
    setSelectedInternship(internship);
    fetchApplications(internship.id);
    setShowApplicationsDialog(true);
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <p>Loading internships...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h2 className="text-2xl mb-2">My Internship Posts</h2>
          <p className="text-gray-600">
            Manage your internship opportunities
          </p>
        </div>
        <Button onClick={() => {
          resetForm();
          setShowCreateDialog(true);
        }}>
          <Plus className="h-4 w-4 mr-2" />
          Post Internship
        </Button>
      </div>

      {internships.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-600">You haven't posted any internships yet</p>
            <Button className="mt-4" onClick={() => setShowCreateDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Post Your First Internship
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {internships.map((internship) => (
            <Card key={internship.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle>{internship.title}</CardTitle>
                    <CardDescription className="mt-2">
                      {internship.course} - {internship.stream === 'all' ? 'All streams' : internship.stream}
                    </CardDescription>
                  </div>
                  <Badge variant={internship.status === 'open' ? 'default' : 'secondary'}>
                    {internship.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-700">{internship.description}</p>

                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                  <div>Positions: {internship.positions}</div>
                  <div>Deadline: {new Date(internship.deadline).toLocaleDateString()}</div>
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {internship.applicationsCount || 0} applications
                  </div>
                </div>

                <div className="flex gap-2 pt-4 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openApplicationsDialog(internship)}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View Applications
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditDialog(internship)}
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                  {internship.status === 'open' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleClosePost(internship)}
                    >
                      Close Post
                    </Button>
                  )}
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(internship.id)}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Post New Internship</DialogTitle>
            <DialogDescription>
              Create a new internship opportunity for students
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Job Title *</Label>
              <Input
                id="title"
                placeholder="e.g., Software Development Intern"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div>
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                placeholder="Describe the internship role, responsibilities, and what students will learn..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                required
              />
            </div>

            <div>
              <Label htmlFor="requirements">Requirements</Label>
              <Textarea
                id="requirements"
                placeholder="List the skills, qualifications, or experience required..."
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="course">Course *</Label>
                <Select value={course} onValueChange={setCourse}>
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

              <div>
                <Label htmlFor="stream">Stream/Specialization</Label>
                <Select value={stream} onValueChange={setStream}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All streams</SelectItem>
                    <SelectItem value="Software Development">Software Development</SelectItem>
                    <SelectItem value="Data Science">Data Science</SelectItem>
                    <SelectItem value="Cybersecurity">Cybersecurity</SelectItem>
                    <SelectItem value="Finance">Finance</SelectItem>
                    <SelectItem value="Digital Marketing">Digital Marketing</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="positions">Number of Positions *</Label>
                <Input
                  id="positions"
                  type="number"
                  min="1"
                  value={positions}
                  onChange={(e) => setPositions(e.target.value)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="deadline">Application Deadline *</Label>
                <Input
                  id="deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="externalTestLink">External Assessment Link (Optional)</Label>
              <Input
                id="externalTestLink"
                type="url"
                placeholder="https://example.com/assessment"
                value={externalTestLink}
                onChange={(e) => setExternalTestLink(e.target.value)}
              />
              <p className="text-sm text-gray-600 mt-1">
                Link to external tests or assessments students should complete
              </p>
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreate}>
                Post Internship
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Internship</DialogTitle>
            <DialogDescription>
              Update internship details
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-title">Job Title *</Label>
              <Input
                id="edit-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div>
              <Label htmlFor="edit-description">Description *</Label>
              <Textarea
                id="edit-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                required
              />
            </div>

            <div>
              <Label htmlFor="edit-requirements">Requirements</Label>
              <Textarea
                id="edit-requirements"
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-positions">Number of Positions *</Label>
                <Input
                  id="edit-positions"
                  type="number"
                  min="1"
                  value={positions}
                  onChange={(e) => setPositions(e.target.value)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="edit-deadline">Application Deadline *</Label>
                <Input
                  id="edit-deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="edit-externalTestLink">External Assessment Link</Label>
              <Input
                id="edit-externalTestLink"
                type="url"
                value={externalTestLink}
                onChange={(e) => setExternalTestLink(e.target.value)}
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowEditDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleEdit}>
                Update Internship
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Applications Dialog */}
      <Dialog open={showApplicationsDialog} onOpenChange={setShowApplicationsDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Applications for {selectedInternship?.title}</DialogTitle>
            <DialogDescription>
              {applications.length} application{applications.length !== 1 ? 's' : ''} received
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {applications.length === 0 ? (
              <div className="text-center py-8 text-gray-600">
                No applications received yet
              </div>
            ) : (
              applications.map((app) => (
                <Card key={app.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{app.studentName}</CardTitle>
                        <CardDescription>
                          {app.studentEmail} • {app.studentCourse} - {app.studentStream}
                        </CardDescription>
                      </div>
                      <Badge>{app.status}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm mb-1">Cover Letter:</p>
                        <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded">
                          {app.coverLetter}
                        </p>
                      </div>
                      <div className="text-sm text-gray-600">
                        Submitted: {new Date(app.submittedAt).toLocaleString()}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
