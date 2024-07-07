import type { User } from '../../../server/payload-types'

// export const checkRole = (allRoles: User['role'] = [], user?: User): boolean => {
//   if (user) {
//     if (
//       allRoles?.some(role => {
//         return user?.role?.some(individualRole => {
//           return individualRole === role
//         })
//       })
//     )
//       return true
//   }

//   return false
// }



export const checkRole = (roles: User['role'][], user?: User): boolean => {
    if (user && user.role) {
      return roles.includes(user.role);
    }
    return false;
  }

