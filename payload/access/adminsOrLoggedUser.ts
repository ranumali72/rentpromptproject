import { checkRole } from '../collections/Users/checkRole'
import { FieldAccess } from 'payload/types'


export const adminsOrLoggedUser: FieldAccess = ({ req: { user } }) => {
  if (checkRole(['admin'], user)) {
    return true
  }

  return !!user
}
