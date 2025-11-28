import { useState } from 'react';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Building2, LogOut, Briefcase, Users, HelpCircle, Bug } from 'lucide-react';
import { BusinessInternships } from './BusinessInternships';
import { BusinessProfile } from './BusinessProfile';
import { UserGuide } from './UserGuide';
import { BugReporter } from './BugReporter';

interface BusinessDashboardProps {
  user: any;
  accessToken: string;
  onLogout: () => void;
}

export function BusinessDashboard({ user, accessToken, onLogout }: BusinessDashboardProps) {
  const [activeTab, setActiveTab] = useState('internships');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Building2 className="h-8 w-8 text-purple-600" />
              <div>
                <h1 className="text-xl">Business Portal</h1>
                <p className="text-sm text-gray-600">{user.businessName}</p>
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
          <TabsList className="grid grid-cols-4 w-full max-w-2xl">
            <TabsTrigger value="internships">
              <Briefcase className="h-4 w-4 mr-2" />
              Internships
            </TabsTrigger>
            <TabsTrigger value="profile">
              <Users className="h-4 w-4 mr-2" />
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
            <BusinessInternships user={user} accessToken={accessToken} />
          </TabsContent>

          <TabsContent value="profile" className="mt-6">
            <BusinessProfile user={user} accessToken={accessToken} />
          </TabsContent>

          <TabsContent value="guide" className="mt-6">
            <UserGuide role="business" />
          </TabsContent>

          <TabsContent value="bug" className="mt-6">
            <BugReporter userEmail={user.email} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
