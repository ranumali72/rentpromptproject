

import { Access, PayloadRequest } from 'payload/types';
import { User } from '../../../../server/payload-types'

const isAdminOrHasAccess: any = async({ req }: { req: PayloadRequest }) => {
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
  const isDashboard = url.includes('/sell/collections/blogs');

  // Means user is in dashboard
  if(isDashboard){
    if (isAdmin) {return true}
    else {
      return {
        status: {
          equals: 'approved',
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

export default isAdminOrHasAccess;
