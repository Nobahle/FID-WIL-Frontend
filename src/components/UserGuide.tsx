import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { HelpCircle } from 'lucide-react';

interface UserGuideProps {
  role: 'student' | 'business' | 'wil_coordinator' | 'admin';
}

export function UserGuide({ role }: UserGuideProps) {
  const studentGuide = [
    {
      question: 'How do I create my profile?',
      answer: 'Navigate to the Profile tab and fill in your personal details, contact information, and upload your CV. Make sure to save your changes.',
    },
    {
      question: 'How do I apply for an internship?',
      answer: 'Browse available internships in the Internships tab. Click "Apply Now" on any position that matches your course and stream. Write a compelling cover letter and submit your application.',
    },
    {
      question: 'Can I apply to multiple companies?',
      answer: 'Yes, you can apply to multiple internship positions, but you can only have one active application per company at a time.',
    },
    {
      question: 'How do I retract my application?',
      answer: 'Go to My Applications tab, find the application you want to retract, and click the "Retract Application" button. Note that you can only retract before the deadline.',
    },
    {
      question: 'What file formats are supported for CV upload?',
      answer: 'You can upload your CV in PDF (.pdf) or Microsoft Word (.docx) format only.',
    },
    {
      question: 'How do I update my placement status?',
      answer: 'In the Profile tab, select your placement status from the dropdown: Unplaced, Placed via WIL Portal, or Placed externally (self-placed). This helps coordinators track your progress.',
    },
  ];

  const businessGuide = [
    {
      question: 'How do I post an internship?',
      answer: 'Click the "Post Internship" button in the Internships tab. Fill in all required details including job title, description, requirements, course, deadline, and number of positions.',
    },
    {
      question: 'Can I edit or delete my internship post?',
      answer: 'Yes, you can edit or delete your posts at any time. Click the Edit button to modify details or the Delete button to remove a post entirely.',
    },
    {
      question: 'How do I view applications?',
      answer: 'Click "View Applications" on any internship post to see all student applications. You can review their CV, cover letter, and contact information.',
    },
    {
      question: 'Can I close an internship before the deadline?',
      answer: 'Yes, click the "Close Post" button on any active internship to close it early. This prevents new applications from being submitted.',
    },
    {
      question: 'What is an external test link?',
      answer: 'You can include a link to external assessments or tests that students should complete as part of their application process.',
    },
  ];

  const coordinatorGuide = [
    {
      question: 'What can I see as a WIL Coordinator?',
      answer: 'You can view all students and businesses associated with your assigned course. You can monitor student placement statuses and track partnerships.',
    },
    {
      question: 'How do I track student placements?',
      answer: 'The Students tab shows all students in your course with their placement status: Placed via Portal, Self-Placed, or Unplaced. Use the search function to find specific students.',
    },
    {
      question: 'What are the placement categories?',
      answer: 'Students can be: 1) Placed via Portal (found internship through the system), 2) Self-Placed (found internship externally), or 3) Unplaced (still looking).',
    },
    {
      question: 'Can I see which businesses are offering internships?',
      answer: 'Yes, the Partner Businesses tab shows all companies currently offering internships for your course.',
    },
  ];

  const adminGuide = [
    {
      question: 'How do I create a WIL Coordinator account?',
      answer: 'Click "Add WIL Coordinator" in the User Management tab. Fill in their details including name, email, password, and assigned course. Only administrators can create coordinator accounts.',
    },
    {
      question: 'How do I deactivate a user account?',
      answer: 'In the User Management tab, find the user and click the "Deactivate" button. Deactivated users cannot log in but their data is preserved.',
    },
    {
      question: 'Can I edit user details?',
      answer: 'No, administrators cannot edit personal details like demographics or company information. Users must update their own profiles. You can only activate/deactivate accounts.',
    },
    {
      question: 'How do I view bug reports?',
      answer: 'Navigate to the Bug Reports tab to see all issues reported by users. You can review the description, priority, and user contact information.',
    },
    {
      question: 'What are my responsibilities?',
      answer: 'As an administrator, you manage user accounts, register WIL coordinators, monitor system compliance with POPI Act, and oversee bug reports.',
    },
  ];

  const guides = {
    student: studentGuide,
    business: businessGuide,
    wil_coordinator: coordinatorGuide,
    admin: adminGuide,
  };

  const roleTitles = {
    student: 'Student Guide',
    business: 'Business Guide',
    wil_coordinator: 'WIL Coordinator Guide',
    admin: 'Administrator Guide',
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <HelpCircle className="h-6 w-6 text-blue-600" />
          <CardTitle>{roleTitles[role]}</CardTitle>
        </div>
        <CardDescription>
          Frequently asked questions and step-by-step guidance
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          {guides[role].map((item, index) => (
            <AccordionItem key={index} value={`item-${index}`}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>
                <p className="text-gray-700">{item.answer}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="text-sm mb-2">Data Privacy & POPI Act Compliance</h3>
          <p className="text-sm text-gray-700">
            The WIL Portal complies with the Protection of Personal Information Act (POPI Act). 
            Your personal data is securely stored and used only for WIL placement purposes. 
            We do not share your information with third parties without your consent.
          </p>
        </div>

        <div className="mt-4 p-4 bg-yellow-50 rounded-lg">
          <h3 className="text-sm mb-2">Need More Help?</h3>
          <p className="text-sm text-gray-700">
            If you encounter any issues or have questions not covered here, please use the 
            "Report Bug" tab to submit your query or report technical problems.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
