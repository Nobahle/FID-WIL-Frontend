import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { toast } from 'sonner@2.0.3';
import { Bug, Send } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface BugReporterProps {
  userEmail: string;
}

export function BugReporter({ userEmail }: BugReporterProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim()) {
      toast.error('Please provide both a title and description');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-09da9afe/bug-report`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            title,
            description,
            userEmail,
            priority,
          }),
        }
      );

      const data = await response.json();
      if (response.ok) {
        toast.success('Bug report submitted successfully! Our team will review it.');
        setTitle('');
        setDescription('');
        setPriority('medium');
      } else {
        toast.error(data.error || 'Failed to submit bug report');
      }
    } catch (error) {
      console.error('Submit error:', error);
      toast.error('Failed to submit bug report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Bug className="h-6 w-6 text-red-600" />
          <CardTitle>Report a Bug</CardTitle>
        </div>
        <CardDescription>
          Help us improve the WIL Portal by reporting issues or bugs
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="bug-title">Issue Title *</Label>
            <Input
              id="bug-title"
              placeholder="Brief summary of the issue"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="bug-description">Description *</Label>
            <Textarea
              id="bug-description"
              placeholder="Please describe the issue in detail. Include steps to reproduce if applicable..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={6}
              required
            />
            <p className="text-sm text-gray-600 mt-1">
              Include as much detail as possible: what you were trying to do, what happened, 
              and what you expected to happen.
            </p>
          </div>

          <div>
            <Label htmlFor="priority">Priority</Label>
            <Select value={priority} onValueChange={setPriority}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low - Minor issue, workaround available</SelectItem>
                <SelectItem value="medium">Medium - Affects functionality but not critical</SelectItem>
                <SelectItem value="high">High - Critical issue preventing use</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm">
              <strong>Your email:</strong> {userEmail}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              We may contact you for additional information about this bug report.
            </p>
          </div>

          <Button type="submit" disabled={submitting} className="w-full">
            <Send className="h-4 w-4 mr-2" />
            {submitting ? 'Submitting...' : 'Submit Bug Report'}
          </Button>
        </form>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="text-sm mb-2">Common Issues & Solutions</h3>
          <ul className="text-sm text-gray-700 space-y-1">
            <li>• <strong>Can't upload files:</strong> Ensure file is PDF or DOCX format</li>
            <li>• <strong>Application not submitting:</strong> Make sure you have uploaded your CV first</li>
            <li>• <strong>Can't log in:</strong> Check your email and password are correct</li>
            <li>• <strong>Not seeing internships:</strong> Ensure your course and stream are set in your profile</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
