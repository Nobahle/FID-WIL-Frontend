import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Initialize Supabase Storage
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

// Create storage bucket on startup
(async () => {
  const bucketName = 'make-09da9afe-wil-files';
  const { data: buckets } = await supabase.storage.listBuckets();
  const bucketExists = buckets?.some(bucket => bucket.name === bucketName);
  if (!bucketExists) {
    await supabase.storage.createBucket(bucketName, { public: false });
    console.log(`Created bucket: ${bucketName}`);
  }
})();

// Helper to get authenticated user
async function getAuthenticatedUser(request: Request) {
  const accessToken = request.headers.get('Authorization')?.split(' ')[1];
  if (!accessToken) {
    return { error: 'No access token provided' };
  }
  
  const supabaseClient = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );
  
  const { data: { user }, error } = await supabaseClient.auth.getUser(accessToken);
  if (error || !user) {
    return { error: 'Unauthorized' };
  }
  
  return { user };
}

// Health check endpoint
app.get("/make-server-09da9afe/health", (c) => {
  return c.json({ status: "ok" });
});

// SIGNUP - Create new user
app.post("/make-server-09da9afe/signup", async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, role, name, businessName, businessNumber, course, stream } = body;
    
    // Validate required fields
    if (!email || !password || !role || !name) {
      return c.json({ error: 'Missing required fields' }, 400);
    }
    
    // Validate role
    const validRoles = ['student', 'business', 'wil_coordinator', 'admin'];
    if (!validRoles.includes(role)) {
      return c.json({ error: 'Invalid role' }, 400);
    }
    
    // Validate email domain for students
    if (role === 'student' && !email.includes('.ac.za') && !email.includes('.edu')) {
      return c.json({ error: 'Students must use a valid university-issued email address' }, 400);
    }
    
    // Validate business details
    if (role === 'business' && (!businessName || !businessNumber)) {
      return c.json({ error: 'Business name and registration number are required' }, 400);
    }
    
    // Check if user already exists
    const existingUsers = await kv.getByPrefix(`user:${email}`);
    if (existingUsers && existingUsers.length > 0) {
      return c.json({ error: 'User with this email already exists' }, 400);
    }
    
    // Create user in Supabase Auth
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );
    
    const { data: authData, error: authError } = await supabaseClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm since email server hasn't been configured
      user_metadata: { role, name },
    });
    
    if (authError) {
      console.log(`Auth error during user creation for ${email}: ${authError.message}`);
      return c.json({ error: `Failed to create user: ${authError.message}` }, 400);
    }
    
    // Create user profile in KV store
    const userId = authData.user.id;
    const userProfile = {
      id: userId,
      email,
      role,
      name,
      createdAt: new Date().toISOString(),
      active: true,
      ...(role === 'business' && { businessName, businessNumber }),
      ...(role === 'student' && { course, stream, placementStatus: 'unplaced' }),
      ...(role === 'wil_coordinator' && { course }),
    };
    
    await kv.set(`user:${userId}`, userProfile);
    await kv.set(`user_email:${email}`, userId);
    
    return c.json({ 
      success: true, 
      userId,
      message: 'User created successfully' 
    });
    
  } catch (error) {
    console.log(`Error in signup endpoint: ${error}`);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// LOGIN - Sign in user
app.post("/make-server-09da9afe/login", async (c) => {
  try {
    const body = await c.req.json();
    const { email, password } = body;
    
    if (!email || !password) {
      return c.json({ error: 'Email and password are required' }, 400);
    }
    
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
    );
    
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) {
      console.log(`Login error for ${email}: ${error.message}`);
      return c.json({ error: 'Invalid credentials' }, 401);
    }
    
    // Get user profile
    const userId = data.user.id;
    const userProfile = await kv.get(`user:${userId}`);
    
    if (!userProfile) {
      return c.json({ error: 'User profile not found' }, 404);
    }
    
    // Check if account is active
    if (!userProfile.active) {
      return c.json({ error: 'Account is deactivated' }, 403);
    }
    
    return c.json({
      success: true,
      accessToken: data.session.access_token,
      user: userProfile,
    });
    
  } catch (error) {
    console.log(`Error in login endpoint: ${error}`);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// GET USER PROFILE
app.get("/make-server-09da9afe/profile", async (c) => {
  try {
    const { user, error } = await getAuthenticatedUser(c.req.raw);
    if (error) {
      return c.json({ error }, 401);
    }
    
    const userProfile = await kv.get(`user:${user.id}`);
    if (!userProfile) {
      return c.json({ error: 'User profile not found' }, 404);
    }
    
    return c.json({ profile: userProfile });
    
  } catch (error) {
    console.log(`Error getting user profile: ${error}`);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// UPDATE USER PROFILE
app.put("/make-server-09da9afe/profile", async (c) => {
  try {
    const { user, error } = await getAuthenticatedUser(c.req.raw);
    if (error) {
      return c.json({ error }, 401);
    }
    
    const body = await c.req.json();
    const userProfile = await kv.get(`user:${user.id}`);
    
    if (!userProfile) {
      return c.json({ error: 'User profile not found' }, 404);
    }
    
    // Students can update their profile
    if (userProfile.role === 'student') {
      const updatedProfile = {
        ...userProfile,
        ...body,
        email: userProfile.email, // Email cannot be changed
        role: userProfile.role, // Role cannot be changed
        id: userProfile.id, // ID cannot be changed
      };
      await kv.set(`user:${user.id}`, updatedProfile);
      return c.json({ success: true, profile: updatedProfile });
    }
    
    // Businesses can update certain fields
    if (userProfile.role === 'business') {
      const updatedProfile = {
        ...userProfile,
        contactPerson: body.contactPerson,
        phone: body.phone,
        address: body.address,
        website: body.website,
        description: body.description,
      };
      await kv.set(`user:${user.id}`, updatedProfile);
      return c.json({ success: true, profile: updatedProfile });
    }
    
    return c.json({ error: 'Unauthorized to update profile' }, 403);
    
  } catch (error) {
    console.log(`Error updating user profile: ${error}`);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// UPLOAD FILE (CV, documents)
app.post("/make-server-09da9afe/upload", async (c) => {
  try {
    const { user, error } = await getAuthenticatedUser(c.req.raw);
    if (error) {
      return c.json({ error }, 401);
    }
    
    const body = await c.req.json();
    const { fileName, fileData, fileType } = body;
    
    if (!fileName || !fileData) {
      return c.json({ error: 'File name and data are required' }, 400);
    }
    
    // Validate file type
    const allowedTypes = ['.pdf', '.docx', '.png', '.jpeg', '.jpg'];
    const fileExt = fileName.substring(fileName.lastIndexOf('.')).toLowerCase();
    if (!allowedTypes.includes(fileExt)) {
      return c.json({ error: 'Invalid file type. Allowed: .pdf, .docx, .png, .jpeg' }, 400);
    }
    
    // Convert base64 to binary
    const fileBuffer = Uint8Array.from(atob(fileData.split(',')[1] || fileData), c => c.charCodeAt(0));
    
    const bucketName = 'make-09da9afe-wil-files';
    const filePath = `${user.id}/${Date.now()}_${fileName}`;
    
    const { data, error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(filePath, fileBuffer, {
        contentType: fileType || 'application/octet-stream',
        upsert: false,
      });
    
    if (uploadError) {
      console.log(`File upload error for user ${user.id}: ${uploadError.message}`);
      return c.json({ error: `Failed to upload file: ${uploadError.message}` }, 500);
    }
    
    // Create signed URL
    const { data: signedUrlData } = await supabase.storage
      .from(bucketName)
      .createSignedUrl(filePath, 60 * 60 * 24 * 365); // 1 year expiry
    
    const fileMetadata = {
      id: `file_${Date.now()}`,
      userId: user.id,
      fileName,
      filePath,
      fileType,
      uploadedAt: new Date().toISOString(),
      url: signedUrlData?.signedUrl,
    };
    
    await kv.set(`file:${fileMetadata.id}`, fileMetadata);
    
    return c.json({ 
      success: true, 
      file: fileMetadata 
    });
    
  } catch (error) {
    console.log(`Error in upload endpoint: ${error}`);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// CREATE INTERNSHIP POST (Business only)
app.post("/make-server-09da9afe/internships", async (c) => {
  try {
    const { user, error } = await getAuthenticatedUser(c.req.raw);
    if (error) {
      return c.json({ error }, 401);
    }
    
    const userProfile = await kv.get(`user:${user.id}`);
    if (userProfile.role !== 'business') {
      return c.json({ error: 'Only businesses can create internship posts' }, 403);
    }
    
    const body = await c.req.json();
    const { 
      title, 
      description, 
      requirements, 
      course, 
      stream, 
      deadline, 
      positions,
      externalTestLink 
    } = body;
    
    if (!title || !description || !course || !deadline || !positions) {
      return c.json({ error: 'Missing required fields' }, 400);
    }
    
    const internshipId = `int_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const internship = {
      id: internshipId,
      businessId: user.id,
      businessName: userProfile.businessName,
      title,
      description,
      requirements,
      course,
      stream: stream || 'all',
      deadline,
      positions: parseInt(positions),
      externalTestLink,
      status: 'open',
      createdAt: new Date().toISOString(),
      applicationsCount: 0,
    };
    
    await kv.set(`internship:${internshipId}`, internship);
    
    return c.json({ 
      success: true, 
      internship 
    });
    
  } catch (error) {
    console.log(`Error creating internship: ${error}`);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// GET ALL INTERNSHIPS
app.get("/make-server-09da9afe/internships", async (c) => {
  try {
    const internships = await kv.getByPrefix('internship:');
    
    // Filter out closed internships that are past deadline
    const activeInternships = (internships || []).filter((internship: any) => {
      if (internship.status === 'closed') return false;
      const deadline = new Date(internship.deadline);
      const now = new Date();
      return deadline > now;
    });
    
    return c.json({ internships: activeInternships });
    
  } catch (error) {
    console.log(`Error getting internships: ${error}`);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// GET BUSINESS INTERNSHIPS (Business only)
app.get("/make-server-09da9afe/internships/my", async (c) => {
  try {
    const { user, error } = await getAuthenticatedUser(c.req.raw);
    if (error) {
      return c.json({ error }, 401);
    }
    
    const userProfile = await kv.get(`user:${user.id}`);
    if (userProfile.role !== 'business') {
      return c.json({ error: 'Only businesses can access this endpoint' }, 403);
    }
    
    const allInternships = await kv.getByPrefix('internship:');
    const myInternships = (allInternships || []).filter((int: any) => int.businessId === user.id);
    
    return c.json({ internships: myInternships });
    
  } catch (error) {
    console.log(`Error getting business internships: ${error}`);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// UPDATE INTERNSHIP
app.put("/make-server-09da9afe/internships/:id", async (c) => {
  try {
    const { user, error } = await getAuthenticatedUser(c.req.raw);
    if (error) {
      return c.json({ error }, 401);
    }
    
    const internshipId = c.req.param('id');
    const internship = await kv.get(`internship:${internshipId}`);
    
    if (!internship) {
      return c.json({ error: 'Internship not found' }, 404);
    }
    
    if (internship.businessId !== user.id) {
      return c.json({ error: 'Unauthorized to update this internship' }, 403);
    }
    
    const body = await c.req.json();
    const updatedInternship = {
      ...internship,
      ...body,
      id: internship.id,
      businessId: internship.businessId,
      businessName: internship.businessName,
    };
    
    await kv.set(`internship:${internshipId}`, updatedInternship);
    
    return c.json({ success: true, internship: updatedInternship });
    
  } catch (error) {
    console.log(`Error updating internship: ${error}`);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// DELETE INTERNSHIP
app.delete("/make-server-09da9afe/internships/:id", async (c) => {
  try {
    const { user, error } = await getAuthenticatedUser(c.req.raw);
    if (error) {
      return c.json({ error }, 401);
    }
    
    const internshipId = c.req.param('id');
    const internship = await kv.get(`internship:${internshipId}`);
    
    if (!internship) {
      return c.json({ error: 'Internship not found' }, 404);
    }
    
    if (internship.businessId !== user.id) {
      return c.json({ error: 'Unauthorized to delete this internship' }, 403);
    }
    
    await kv.del(`internship:${internshipId}`);
    
    return c.json({ success: true });
    
  } catch (error) {
    console.log(`Error deleting internship: ${error}`);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// SUBMIT APPLICATION (Student only)
app.post("/make-server-09da9afe/applications", async (c) => {
  try {
    const { user, error } = await getAuthenticatedUser(c.req.raw);
    if (error) {
      return c.json({ error }, 401);
    }
    
    const userProfile = await kv.get(`user:${user.id}`);
    if (userProfile.role !== 'student') {
      return c.json({ error: 'Only students can submit applications' }, 403);
    }
    
    const body = await c.req.json();
    const { internshipId, cvFileId, coverLetter, additionalDocuments } = body;
    
    if (!internshipId || !cvFileId) {
      return c.json({ error: 'Internship ID and CV are required' }, 400);
    }
    
    // Get internship details
    const internship = await kv.get(`internship:${internshipId}`);
    if (!internship) {
      return c.json({ error: 'Internship not found' }, 404);
    }
    
    // Check if internship is still open
    if (internship.status === 'closed') {
      return c.json({ error: 'This internship is closed' }, 400);
    }
    
    // Check deadline
    const deadline = new Date(internship.deadline);
    if (deadline < new Date()) {
      return c.json({ error: 'Application deadline has passed' }, 400);
    }
    
    // Check if student's course matches
    if (internship.course !== userProfile.course) {
      return c.json({ error: 'This internship is not for your course' }, 400);
    }
    
    // Check if stream matches (if specified)
    if (internship.stream !== 'all' && internship.stream !== userProfile.stream) {
      return c.json({ error: 'This internship is not for your stream' }, 400);
    }
    
    // Check if student has already applied to this company
    const allApplications = await kv.getByPrefix('application:');
    const existingApplication = (allApplications || []).find((app: any) => 
      app.studentId === user.id && 
      app.businessId === internship.businessId &&
      app.status !== 'retracted'
    );
    
    if (existingApplication) {
      return c.json({ error: 'You already have an active application with this company' }, 400);
    }
    
    // Create application
    const applicationId = `app_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const application = {
      id: applicationId,
      studentId: user.id,
      studentName: userProfile.name,
      studentEmail: userProfile.email,
      studentCourse: userProfile.course,
      studentStream: userProfile.stream,
      internshipId,
      internshipTitle: internship.title,
      businessId: internship.businessId,
      businessName: internship.businessName,
      cvFileId,
      coverLetter,
      additionalDocuments,
      status: 'submitted',
      submittedAt: new Date().toISOString(),
    };
    
    await kv.set(`application:${applicationId}`, application);
    
    // Update internship applications count
    const updatedInternship = {
      ...internship,
      applicationsCount: (internship.applicationsCount || 0) + 1,
    };
    await kv.set(`internship:${internshipId}`, updatedInternship);
    
    return c.json({ 
      success: true, 
      application 
    });
    
  } catch (error) {
    console.log(`Error submitting application: ${error}`);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// GET STUDENT APPLICATIONS
app.get("/make-server-09da9afe/applications/my", async (c) => {
  try {
    const { user, error } = await getAuthenticatedUser(c.req.raw);
    if (error) {
      return c.json({ error }, 401);
    }
    
    const userProfile = await kv.get(`user:${user.id}`);
    if (userProfile.role !== 'student') {
      return c.json({ error: 'Only students can access this endpoint' }, 403);
    }
    
    const allApplications = await kv.getByPrefix('application:');
    const myApplications = (allApplications || []).filter((app: any) => app.studentId === user.id);
    
    return c.json({ applications: myApplications });
    
  } catch (error) {
    console.log(`Error getting student applications: ${error}`);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// GET APPLICATIONS FOR INTERNSHIP (Business only)
app.get("/make-server-09da9afe/internships/:id/applications", async (c) => {
  try {
    const { user, error } = await getAuthenticatedUser(c.req.raw);
    if (error) {
      return c.json({ error }, 401);
    }
    
    const userProfile = await kv.get(`user:${user.id}`);
    if (userProfile.role !== 'business') {
      return c.json({ error: 'Only businesses can access this endpoint' }, 403);
    }
    
    const internshipId = c.req.param('id');
    const internship = await kv.get(`internship:${internshipId}`);
    
    if (!internship || internship.businessId !== user.id) {
      return c.json({ error: 'Unauthorized' }, 403);
    }
    
    const allApplications = await kv.getByPrefix('application:');
    const internshipApplications = (allApplications || []).filter(
      (app: any) => app.internshipId === internshipId
    );
    
    return c.json({ applications: internshipApplications });
    
  } catch (error) {
    console.log(`Error getting internship applications: ${error}`);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// RETRACT APPLICATION
app.put("/make-server-09da9afe/applications/:id/retract", async (c) => {
  try {
    const { user, error } = await getAuthenticatedUser(c.req.raw);
    if (error) {
      return c.json({ error }, 401);
    }
    
    const applicationId = c.req.param('id');
    const application = await kv.get(`application:${applicationId}`);
    
    if (!application) {
      return c.json({ error: 'Application not found' }, 404);
    }
    
    if (application.studentId !== user.id) {
      return c.json({ error: 'Unauthorized' }, 403);
    }
    
    // Check if before deadline
    const internship = await kv.get(`internship:${application.internshipId}`);
    if (internship) {
      const deadline = new Date(internship.deadline);
      if (deadline < new Date()) {
        return c.json({ error: 'Cannot retract application after deadline' }, 400);
      }
    }
    
    const updatedApplication = {
      ...application,
      status: 'retracted',
      retractedAt: new Date().toISOString(),
    };
    
    await kv.set(`application:${applicationId}`, updatedApplication);
    
    return c.json({ success: true, application: updatedApplication });
    
  } catch (error) {
    console.log(`Error retracting application: ${error}`);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// ADMIN: Get all users
app.get("/make-server-09da9afe/admin/users", async (c) => {
  try {
    const { user, error } = await getAuthenticatedUser(c.req.raw);
    if (error) {
      return c.json({ error }, 401);
    }
    
    const userProfile = await kv.get(`user:${user.id}`);
    if (userProfile.role !== 'admin') {
      return c.json({ error: 'Admin access required' }, 403);
    }
    
    const users = await kv.getByPrefix('user:');
    const filteredUsers = (users || []).filter((u: any) => u.id && u.email);
    
    return c.json({ users: filteredUsers });
    
  } catch (error) {
    console.log(`Error getting users: ${error}`);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// ADMIN: Deactivate/Activate user
app.put("/make-server-09da9afe/admin/users/:id/status", async (c) => {
  try {
    const { user, error } = await getAuthenticatedUser(c.req.raw);
    if (error) {
      return c.json({ error }, 401);
    }
    
    const userProfile = await kv.get(`user:${user.id}`);
    if (userProfile.role !== 'admin') {
      return c.json({ error: 'Admin access required' }, 403);
    }
    
    const targetUserId = c.req.param('id');
    const body = await c.req.json();
    const { active } = body;
    
    const targetUser = await kv.get(`user:${targetUserId}`);
    if (!targetUser) {
      return c.json({ error: 'User not found' }, 404);
    }
    
    const updatedUser = {
      ...targetUser,
      active: active === true,
    };
    
    await kv.set(`user:${targetUserId}`, updatedUser);
    
    return c.json({ success: true, user: updatedUser });
    
  } catch (error) {
    console.log(`Error updating user status: ${error}`);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// WIL COORDINATOR: Get students and placements
app.get("/make-server-09da9afe/coordinator/students", async (c) => {
  try {
    const { user, error } = await getAuthenticatedUser(c.req.raw);
    if (error) {
      return c.json({ error }, 401);
    }
    
    const userProfile = await kv.get(`user:${user.id}`);
    if (userProfile.role !== 'wil_coordinator') {
      return c.json({ error: 'WIL Coordinator access required' }, 403);
    }
    
    const allUsers = await kv.getByPrefix('user:');
    const students = (allUsers || []).filter((u: any) => 
      u.role === 'student' && u.course === userProfile.course
    );
    
    return c.json({ students });
    
  } catch (error) {
    console.log(`Error getting students: ${error}`);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// WIL COORDINATOR: Get businesses
app.get("/make-server-09da9afe/coordinator/businesses", async (c) => {
  try {
    const { user, error } = await getAuthenticatedUser(c.req.raw);
    if (error) {
      return c.json({ error }, 401);
    }
    
    const userProfile = await kv.get(`user:${user.id}`);
    if (userProfile.role !== 'wil_coordinator') {
      return c.json({ error: 'WIL Coordinator access required' }, 403);
    }
    
    const allInternships = await kv.getByPrefix('internship:');
    const courseInternships = (allInternships || []).filter((int: any) => 
      int.course === userProfile.course
    );
    
    const businessIds = [...new Set(courseInternships.map((int: any) => int.businessId))];
    const businesses = await Promise.all(
      businessIds.map(id => kv.get(`user:${id}`))
    );
    
    return c.json({ businesses: businesses.filter(b => b !== null) });
    
  } catch (error) {
    console.log(`Error getting businesses: ${error}`);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// NEWSLETTER SUBSCRIPTION
app.post("/make-server-09da9afe/newsletter/subscribe", async (c) => {
  try {
    const body = await c.req.json();
    const { email } = body;
    
    if (!email) {
      return c.json({ error: 'Email is required' }, 400);
    }
    
    const subscription = {
      email,
      subscribedAt: new Date().toISOString(),
    };
    
    await kv.set(`newsletter:${email}`, subscription);
    
    return c.json({ success: true });
    
  } catch (error) {
    console.log(`Error subscribing to newsletter: ${error}`);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// BUG REPORT
app.post("/make-server-09da9afe/bug-report", async (c) => {
  try {
    const body = await c.req.json();
    const { title, description, userEmail, priority } = body;
    
    if (!title || !description) {
      return c.json({ error: 'Title and description are required' }, 400);
    }
    
    const bugId = `bug_${Date.now()}`;
    const bugReport = {
      id: bugId,
      title,
      description,
      userEmail,
      priority: priority || 'medium',
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    
    await kv.set(`bug:${bugId}`, bugReport);
    
    return c.json({ success: true, bugId });
    
  } catch (error) {
    console.log(`Error submitting bug report: ${error}`);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

// GET BUG REPORTS (Admin only)
app.get("/make-server-09da9afe/admin/bug-reports", async (c) => {
  try {
    const { user, error } = await getAuthenticatedUser(c.req.raw);
    if (error) {
      return c.json({ error }, 401);
    }
    
    const userProfile = await kv.get(`user:${user.id}`);
    if (userProfile.role !== 'admin') {
      return c.json({ error: 'Admin access required' }, 403);
    }
    
    const bugReports = await kv.getByPrefix('bug:');
    
    return c.json({ bugReports: bugReports || [] });
    
  } catch (error) {
    console.log(`Error getting bug reports: ${error}`);
    return c.json({ error: `Server error: ${error.message}` }, 500);
  }
});

Deno.serve(app.fetch);
