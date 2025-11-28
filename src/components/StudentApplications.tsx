import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { toast } from 'sonner@2.0.3';
import { FileText, Calendar, Building2, XCircle } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './ui/alert-dialog';
import { projectId } from '../utils/supabase/info';

interface StudentApplicationsProps {
  user: any;
  accessToken: string;
}

export function StudentApplications({ user, accessToken }: StudentApplicationsProps) {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [retractingApp, setRetractingApp] = useState<any>(null);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-09da9afe/applications/my`,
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
    } finally {
      setLoading(false);
    }
  };

  const handleRetract = async () => {
    if (!retractingApp) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-09da9afe/applications/${retractingApp.id}/retract`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      const data = await response.json();
      if (response.ok) {
        toast.success('Application retracted successfully');
        fetchApplications();
      } else {
        toast.error(data.error || 'Failed to retract application');
      }
    } catch (error) {
      console.error('Retract error:', error);
      toast.error('Failed to retract application');
    } finally {
      setRetractingApp(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-ZA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    const variants: any = {
      submitted: 'default',
      retracted: 'secondary',
      accepted: 'default',
      rejected: 'destructive',
    };
    return <Badge variant={variants[status] || 'default'}>{status.toUpperCase()}</Badge>;
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <p>Loading applications...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl mb-2">My Applications</h2>
        <p className="text-gray-600">
          You have submitted {applications.length} application{applications.length !== 1 ? 's' : ''}
        </p>
      </div>

      {applications.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">You haven't submitted any applications yet</p>
            <p className="text-sm text-gray-500 mt-2">Browse available internships to get started</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {applications.map((application) => (
            <Card key={application.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle>{application.internshipTitle}</CardTitle>
                    <CardDescription className="flex items-center gap-2 mt-2">
                      <Building2 className="h-4 w-4" />
                      {application.businessName}
                    </CardDescription>
                  </div>
                  {getStatusBadge(application.status)}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="h-4 w-4" />
                  Submitted: {formatDate(application.submittedAt)}
                </div>

                {application.coverLetter && (
                  <div>
                    <p className="text-sm mb-1">Cover Letter:</p>
                    <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                      {application.coverLetter}
                    </p>
                  </div>
                )}

                {application.status === 'submitted' && (
                  <div className="flex gap-2 pt-4 border-t">
                    <Button
                      variant="destructive"
                      onClick={() => setRetractingApp(application)}
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Retract Application
                    </Button>
                  </div>
                )}

                {application.status === 'retracted' && application.retractedAt && (
                  <div className="text-sm text-gray-600">
                    Retracted on: {formatDate(application.retractedAt)}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Retract Confirmation Dialog */}
      <AlertDialog open={!!retractingApp} onOpenChange={() => setRetractingApp(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Retract Application?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to retract your application for "{retractingApp?.internshipTitle}"? 
              This action cannot be undone, and you'll need to reapply if you change your mind.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRetract}>
              Yes, Retract
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
