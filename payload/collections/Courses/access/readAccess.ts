
import { Access, PayloadRequest } from 'payload/types';
import { User } from '../../../../server/payload-types'
import payload from 'payload';

const readAccess: any = async({ req }: { req: PayloadRequest}) => {
  const user = req.user as User | undefined;
  const url = req.headers.referer || '';
  const isAdmin = user?.role?.includes('admin');
  const isDashboard = url.includes('/admin/collections/courses');

  // For non-authenticated users
  if (!user) {
    // Block dashboard access for non-authenticated users
    if (isDashboard) {
      return false;
    }
    // Allow public access to approved courses (like workshops do)
    return {
      status: {
        equals: 'approved',
      },
    };
  }


  // For dashboard access
  if (isDashboard) {
    // Admins can see all courses in dashboard
    if (isAdmin) {
      return true;
    }
    
    // Non-admin users can only see approved courses in dashboard
    return {
      status: { equals: 'approved' }
    };
  }
  
  // For API/frontend access
  // Admins can read all courses
  if (isAdmin) {
    return true;
  }
  
  // Everyone else can only read approved courses
  return {
    status: {
      equals: 'approved',
    },
  };
};

export default readAccess;
