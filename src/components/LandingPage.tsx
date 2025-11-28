import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { GraduationCap, Building2, Users, Shield } from 'lucide-react';

interface LandingPageProps {
  onLogin: () => void;
  onRegister: () => void;
}

export function LandingPage({ onLogin, onRegister }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-12">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-blue-600" />
            <span className="text-2xl">WIL Portal</span>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={onLogin}>Login</Button>
            <Button onClick={onRegister}>Register</Button>
          </div>
        </div>

        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl mb-4 text-gray-900">
            Student Recruitment Portal
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            A secure and efficient platform for managing Work Integrated Learning (WIL) placements
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card>
            <CardHeader>
              <GraduationCap className="h-10 w-10 text-blue-600 mb-3" />
              <CardTitle>Students</CardTitle>
              <CardDescription>
                Apply for internships, manage your profile, and track your applications
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Building2 className="h-10 w-10 text-purple-600 mb-3" />
              <CardTitle>Businesses</CardTitle>
              <CardDescription>
                Post internship opportunities and review qualified applicants
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Users className="h-10 w-10 text-green-600 mb-3" />
              <CardTitle>WIL Coordinators</CardTitle>
              <CardDescription>
                Oversee student placements and monitor progress
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Shield className="h-10 w-10 text-red-600 mb-3" />
              <CardTitle>Administrators</CardTitle>
              <CardDescription>
                Manage users and ensure compliance with POPI Act
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Key Features */}
        <div className="bg-white rounded-lg shadow-sm p-8 mb-12">
          <h2 className="text-3xl mb-6 text-center">Key Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xl mb-2">For Students</h3>
              <ul className="space-y-2 text-gray-600">
                <li>• Create and manage your professional profile</li>
                <li>• Upload CV and portfolio</li>
                <li>• Apply to relevant internships</li>
                <li>• Track application status</li>
                <li>• Subscribe to job notifications</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl mb-2">For Businesses</h3>
              <ul className="space-y-2 text-gray-600">
                <li>• Post multiple internship opportunities</li>
                <li>• Review and download applications</li>
                <li>• Manage application deadlines</li>
                <li>• Access qualified student pool</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl mb-2">For WIL Coordinators</h3>
              <ul className="space-y-2 text-gray-600">
                <li>• Monitor student placement status</li>
                <li>• Track company partnerships</li>
                <li>• Generate placement reports</li>
                <li>• Search applications by Job ID</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl mb-2">Security & Compliance</h3>
              <ul className="space-y-2 text-gray-600">
                <li>• POPI Act compliant</li>
                <li>• Secure authentication</li>
                <li>• Role-based access control</li>
                <li>• Data privacy protection</li>
              </ul>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <h2 className="text-3xl mb-4">Ready to get started?</h2>
          <p className="text-gray-600 mb-6">Join our platform and streamline your WIL placement process</p>
          <div className="flex gap-4 justify-center">
            <Button size="lg" onClick={onRegister}>Create Account</Button>
            <Button size="lg" variant="outline" onClick={onLogin}>Sign In</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
