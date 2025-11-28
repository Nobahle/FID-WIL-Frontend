import { useState } from 'react';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { GraduationCap, LogOut, FileText, Briefcase, User, HelpCircle, Bug } from 'lucide-react';
import { StudentProfile } from './StudentProfile';
import { InternshipBrowser } from './InternshipBrowser';
import { StudentApplications } from './StudentApplications';
import { UserGuide } from './UserGuide';
import { BugReporter } from './BugReporter';

interface StudentDashboardProps {
  user: any;
  accessToken: string;
  onLogout: () => void;
}

export function StudentDashboard({ user, accessToken, onLogout }: StudentDashboardProps) {
  const [activeTab, setActiveTab] = useState('internships');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <GraduationCap className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-xl">Student Portal</h1>
                <p className="text-sm text-gray-600">Welcome, {user.name}</p>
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
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-5 w-full max-w-3xl">
            <TabsTrigger value="internships">
              <Briefcase className="h-4 w-4 mr-2" />
              Internships
            </TabsTrigger>
            <TabsTrigger value="applications">
              <FileText className="h-4 w-4 mr-2" />
              My Applications
            </TabsTrigger>
            <TabsTrigger value="profile">
              <User className="h-4 w-4 mr-2" />
              Profile
            </TabsTrigger>
            <TabsTrigger value="guide">
              <HelpCircle className="h-4 w-4 mr-2" />
              Guide
            </TabsTrigger>
            <TabsTrigger value="bug">
              <Bug className="h-4 w-4 mr-2" />
              Report Bug
            </TabsTrigger>
          </TabsList>

          <TabsContent value="internships" className="mt-6">
            <InternshipBrowser user={user} accessToken={accessToken} />
          </TabsContent>

          <TabsContent value="applications" className="mt-6">
            <StudentApplications user={user} accessToken={accessToken} />
          </TabsContent>

          <TabsContent value="profile" className="mt-6">
            <StudentProfile user={user} accessToken={accessToken} />
          </TabsContent>

          <TabsContent value="guide" className="mt-6">
            <UserGuide role="student" />
          </TabsContent>

          <TabsContent value="bug" className="mt-6">
            <BugReporter userEmail={user.email} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
