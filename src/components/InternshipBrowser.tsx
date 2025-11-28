import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { toast } from 'sonner@2.0.3';
import { Briefcase, Calendar, MapPin, Building2, ExternalLink, Send } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface InternshipBrowserProps {
  user: any;
  accessToken: string;
}

export function InternshipBrowser({ user, accessToken }: InternshipBrowserProps) {
  const [internships, setInternships] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInternship, setSelectedInternship] = useState<any>(null);
  const [showApplicationDialog, setShowApplicationDialog] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    fetchInternships();
  }, []);

  const fetchInternships = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-09da9afe/internships`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      const data = await response.json();
      if (response.ok) {
        // Filter by student's course and stream
        const filtered = (data.internships || []).filter((int: any) => {
          const courseMatch = int.course === user.course;
          const streamMatch = int.stream === 'all' || int.stream === user.stream;
          return courseMatch && streamMatch;
        });
        setInternships(filtered);
      }
    } catch (error) {
      console.error('Error fetching internships:', error);
      toast.error('Failed to load internships');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!coverLetter.trim()) {
      toast.error('Please write a cover letter');
      return;
    }

    // Check if user has CV
    const profileResponse = await fetch(
      `https://${projectId}.supabase.co/functions/v1/make-server-09da9afe/profile`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    );

    const profileData = await profileResponse.json();
    if (!profileData.profile?.cvFileId) {
      toast.error('Please upload your CV in the Profile tab before applying');
      setShowApplicationDialog(false);
      return;
    }

    setApplying(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-09da9afe/applications`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            internshipId: selectedInternship.id,
            cvFileId: profileData.profile.cvFileId,
            coverLetter,
          }),
        }
      );

      const data = await response.json();
      if (response.ok) {
        toast.success('Application submitted successfully!');
        setShowApplicationDialog(false);
        setCoverLetter('');
        setSelectedInternship(null);
      } else {
        toast.error(data.error || 'Failed to submit application');
      }
    } catch (error) {
      console.error('Application error:', error);
      toast.error('Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-ZA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getDaysRemaining = (deadline: string) => {
    const days = Math.ceil((new Date(deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return days;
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
      <div className="mb-6">
        <h2 className="text-2xl mb-2">Available Internships</h2>
        <p className="text-gray-600">
          Showing {internships.length} internship{internships.length !== 1 ? 's' : ''} matching your course and stream
        </p>
      </div>

      {internships.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Briefcase className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No internships available at the moment</p>
            <p className="text-sm text-gray-500 mt-2">Check back later or subscribe to notifications</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {internships.map((internship) => {
            const daysRemaining = getDaysRemaining(internship.deadline);
            return (
              <Card key={internship.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <CardTitle>{internship.title}</CardTitle>
                      <CardDescription className="flex items-center gap-2 mt-2">
                        <Building2 className="h-4 w-4" />
                        {internship.businessName}
                      </CardDescription>
                    </div>
                    <Badge variant={daysRemaining > 7 ? 'default' : 'destructive'}>
                      {daysRemaining} days left
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-gray-700">{internship.description}</p>

                  {internship.requirements && (
                    <div>
                      <p className="text-sm mb-1">Requirements:</p>
                      <p className="text-sm text-gray-600">{internship.requirements}</p>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      Deadline: {formatDate(internship.deadline)}
                    </div>
                    <div className="flex items-center gap-1">
                      <Briefcase className="h-4 w-4" />
                      {internship.positions} position{internship.positions > 1 ? 's' : ''}
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {internship.course} - {internship.stream === 'all' ? 'All streams' : internship.stream}
                    </div>
                  </div>

                  {internship.externalTestLink && (
                    <a
                      href={internship.externalTestLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline"
                    >
                      <ExternalLink className="h-4 w-4" />
                      External Assessment Required
                    </a>
                  )}

                  <div className="flex gap-2 pt-4 border-t">
                    <Button
                      onClick={() => {
                        setSelectedInternship(internship);
                        setShowApplicationDialog(true);
                      }}
                      className="flex-1"
                    >
                      <Send className="h-4 w-4 mr-2" />
                      Apply Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Application Dialog */}
      <Dialog open={showApplicationDialog} onOpenChange={setShowApplicationDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Apply for {selectedInternship?.title}</DialogTitle>
            <DialogDescription>
              {selectedInternship?.businessName}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm">
                <strong>Preview your application before submitting:</strong>
              </p>
              <ul className="text-sm mt-2 space-y-1 text-gray-700">
                <li>• Your CV will be attached automatically</li>
                <li>• You can only have one active application per company</li>
                <li>• You can retract your application before the deadline</li>
              </ul>
            </div>

            <div>
              <Label htmlFor="coverLetter">Cover Letter *</Label>
              <Textarea
                id="coverLetter"
                placeholder="Explain why you're interested in this position and what makes you a good fit..."
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                rows={8}
                required
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  setShowApplicationDialog(false);
                  setCoverLetter('');
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleApply} disabled={applying}>
                {applying ? 'Submitting...' : 'Submit Application'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
