

import { Access, PayloadRequest } from 'payload/types';
import { User } from '../../../../server/payload-types'
import payload from 'payload';

const readAccess: any = async({ req }: { req: PayloadRequest }) => {
  const user = req.user as User | undefined;
  if (!user) {
    // If user is not logged in, only show approved bounties
    return {
      status: {
        equals: 'approved',
      },
    };
  }

  const url = req.headers.referer || '';
  const isAdmin = user?.role?.includes('admin');
  const isDashboard = url.includes('/sell/collections/courses');

  // Means user is in dashboard
  if(isDashboard){
    if (isAdmin) {return true}
    else {
      const userCourse = await payload.find({
        collection: 'courses',
        where: {
          user: {
            equals: user.id,
          },
        },
        limit: 0, // Setting limit to 0 will fetch all documents
      });

      return {
        id: {
          in: userCourse.docs.map((course: any) => course.id),
        },
      };
    }
  }
  else {
    return {
      status: {
        equals: 'approved',
      },
    };
  }
};

export default readAccess;
