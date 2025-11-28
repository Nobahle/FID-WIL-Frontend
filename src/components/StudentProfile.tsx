import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { toast } from 'sonner@2.0.3';
import { Upload, Save } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface StudentProfileProps {
  user: any;
  accessToken: string;
}

export function StudentProfile({ user, accessToken }: StudentProfileProps) {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [bio, setBio] = useState('');
  const [skills, setSkills] = useState('');
  const [placementStatus, setPlacementStatus] = useState('unplaced');
  const [cvFile, setCvFile] = useState<any>(null);
  const [cvUrl, setCvUrl] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-09da9afe/profile`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      const data = await response.json();
      if (response.ok && data.profile) {
        setProfile(data.profile);
        setPhone(data.profile.phone || '');
        setAddress(data.profile.address || '');
        setBio(data.profile.bio || '');
        setSkills(data.profile.skills || '');
        setPlacementStatus(data.profile.placementStatus || 'unplaced');
        setCvUrl(data.profile.cvUrl || '');
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const handleCvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Only PDF and DOCX files are allowed');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const base64Data = event.target?.result as string;
        
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-09da9afe/upload`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${accessToken}`,
            },
            body: JSON.stringify({
              fileName: file.name,
              fileData: base64Data,
              fileType: file.type,
            }),
          }
        );

        const data = await response.json();
        if (response.ok) {
          setCvFile(data.file);
          setCvUrl(data.file.url);
          toast.success('CV uploaded successfully');
        } else {
          toast.error(data.error || 'Upload failed');
        }
      } catch (error) {
        console.error('Upload error:', error);
        toast.error('Failed to upload CV');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async () => {
    setLoading(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-09da9afe/profile`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            phone,
            address,
            bio,
            skills,
            placementStatus,
            cvUrl,
            cvFileId: cvFile?.id,
          }),
        }
      );

      const data = await response.json();
      if (response.ok) {
        toast.success('Profile updated successfully');
        setProfile(data.profile);
      } else {
        toast.error(data.error || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Update error:', error);
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Student Profile</CardTitle>
          <CardDescription>
            Manage your personal information and CV
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Full Name</Label>
              <Input value={user.name} disabled />
            </div>
            <div>
              <Label>Email</Label>
              <Input value={user.email} disabled />
            </div>
            <div>
              <Label>Course</Label>
              <Input value={user.course} disabled />
            </div>
            <div>
              <Label>Stream</Label>
              <Input value={user.stream} disabled />
            </div>
          </div>

          {/* Contact Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+27 12 345 6789"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                type="text"
                placeholder="City, Province"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
          </div>

          {/* Bio */}
          <div>
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              placeholder="Tell us about yourself..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={4}
            />
          </div>

          {/* Skills */}
          <div>
            <Label htmlFor="skills">Skills (comma separated)</Label>
            <Input
              id="skills"
              type="text"
              placeholder="e.g., Java, Python, React, Project Management"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
            />
          </div>

          {/* Placement Status */}
          <div>
            <Label htmlFor="placementStatus">Placement Status</Label>
            <Select value={placementStatus} onValueChange={setPlacementStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="unplaced">Unplaced - Looking for internship</SelectItem>
                <SelectItem value="placed_system">Placed via WIL Portal</SelectItem>
                <SelectItem value="placed_external">Placed externally (self-placed)</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-sm text-gray-600 mt-1">
              This helps coordinators track your placement status
            </p>
          </div>

          {/* CV Upload */}
          <div className="border-2 border-dashed rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <Label>Curriculum Vitae (CV)</Label>
                <p className="text-sm text-gray-600">Upload your CV in PDF or DOCX format</p>
              </div>
              <label htmlFor="cv-upload">
                <Button type="button" variant="outline" asChild>
                  <span>
                    <Upload className="h-4 w-4 mr-2" />
                    Upload CV
                  </span>
                </Button>
                <input
                  id="cv-upload"
                  type="file"
                  accept=".pdf,.docx"
                  onChange={handleCvUpload}
                  className="hidden"
                />
              </label>
            </div>
            {cvUrl && (
              <div className="bg-green-50 p-3 rounded">
                <p className="text-sm text-green-700">✓ CV uploaded successfully</p>
                <a 
                  href={cvUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:underline"
                >
                  View your CV
                </a>
              </div>
            )}
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button onClick={handleSaveProfile} disabled={loading}>
              <Save className="h-4 w-4 mr-2" />
              {loading ? 'Saving...' : 'Save Profile'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
