// //payload navbar 
// import React, { createContext, useContext, useEffect, useState } from 'react'
// import { useTranslation } from 'react-i18next'
// import { NavLink } from 'react-router-dom'
// import './index.scss'

// //import type { EntityToGroup, Group } from '../../../utilities/groupNavItems'
// //import { getTranslation } from '../../../../utilities/getTranslation'
// //import { EntityType, groupNavItems } from '../../../utilities/groupNavItems'
// //import Chevron from '../../icons/Chevron'
// //import { useAuth } from '../../utilities/Auth'
// //import { useConfig } from '../../utilities/Config'
// //import RenderCustomComponent from '../../utilities/RenderCustomComponent'
// //import { Hamburger } from '../Hamburger'
// //import Logout from '../Logout'
// //import NavGroup from '../NavGroup'

// import type { EntityToGroup , Group  } from 'payload/dist/admin/utilities/groupNavItems'
// //import { EntityType } from 'payload/dist/admin/utilities/groupNavItems'
// import { EntityType , groupNavItems } from 'payload/dist/admin/utilities/groupNavItems'
// import { getTranslation } from '../utilities/EditDepth/getTranslation'
// import { useConfig } from 'payload/dist/admin/components/utilities/Config'
// import { useAuth } from '../utilities/EditDepth/Auth'
// //import { useAuth } from '@/app/hooks/use-auth'
// import { ChevronDown } from 'lucide-react'
// import RenderCustomComponent from '../utilities/EditDepth/RenderCustomComponent'
// import { Hamburger } from '../elements/Hamburger'
// import Logout from './Logout'
// import NavGroup from './NavGroup'
// import { useNav } from './context'
// import { Permissions , User } from 'payload/dist/auth'

// import type { i18n as Ii18n } from 'i18next';
// import { AuthContext } from '../utilities/EditDepth/Auth/types'

// //export declare function groupNavItems(entities: EntityToGroup[], i18n: Ii18n): Group[];

// const baseClass = 'nav'

// //const useAuthLocal = <T = User,>(): AuthContext<T> => useContext(Context) as AuthContext<T>
// export const Nav = () => {

//   const { navOpen, navRef, setNavOpen } = useNav()
//   const {  user } = useAuth()
//   //const {  user } = useAuthLocal() // Use the locally defined function
//   const [groups, setGroups] = useState<Group[]>([])
//   const { i18n } = useTranslation('general')

//   //console.log("navbar called");
// console.log( "navbar", user);
// if (user) {
//     console.log(user);
// } else {
//     console.error('User is undefined');
// }

//   const {
//     admin: {
//       components: { afterNavLinks, beforeNavLinks },
//     },
//     collections,
//     globals,
//     routes: { admin },
//   } = useConfig()

//   useEffect(() => {
//     return setGroups(
//       groupNavItems(
//         [
//           ...collections
//             .filter(
//               ({ admin: { hidden } }) => !(typeof hidden === 'function' ? hidden({ user}) : hidden)
//             )
//             .map((collection) => {
//               const entityToGroup: EntityToGroup = {
//                 entity: collection,
//                 type: EntityType.collection,
//               }

//               return entityToGroup
//             }),
//           ...globals
//             .filter(
//               ({ admin: { hidden } }) => !(typeof hidden === 'function' ? hidden({ user }) : hidden)
//             )
//             .map((global) => {
//               const entityToGroup: EntityToGroup = {
//                 entity: global,
//                 type: EntityType.global,
//               }

//               return entityToGroup
//             }),
//         ],
//        // permissions,
//         i18n
//       )
//     )
//   // }, [collections, globals, permissions, i18n, i18n.language, user])
// }, [collections, globals, i18n, i18n.language, user])

//   return (
//     <aside className={[baseClass, navOpen && `${baseClass}--nav-open`].filter(Boolean).join(' ')}>
//       <div className={`${baseClass}__scroll`} ref={navRef}>
//         <nav className={`${baseClass}__wrap`}>
//           {Array.isArray(beforeNavLinks) &&
//             beforeNavLinks.map((Component, i) => <Component key={i} />)}
//           {groups.map(({ entities, label }, key) => {
//             return (
//               <NavGroup {...{ key, label }}>
//                 {entities.map(({ entity, type }, i) => {
//                   let entityLabel
//                   let href
//                   let id

//                   if (type === EntityType.collection) {
//                     href = `${admin}/collections/${entity.slug}`
//                     entityLabel = getTranslation(entity.labels.plural, i18n)
//                     id = `nav-${entity.slug}`
//                   }

//                   if (type === EntityType.global) {
//                     href = `${admin}/globals/${entity.slug}`
//                     entityLabel = getTranslation(entity.label, i18n)
//                     id = `nav-global-${entity.slug}`
//                   }

//                   return (
//                     <NavLink
//                       activeClassName="active"
//                       className={`${baseClass}__link`}
//                       id={id}
//                       key={i}
//                       tabIndex={!navOpen ? -1 : undefined}
//                       //to={href}
//                       to={href ?? '/'}
//                     >
//                       <span className={`${baseClass}__link-icon`}>
//                         <ChevronDown direction="right" />
//                       </span>
//                       <span className={`${baseClass}__link-label`}>{entityLabel as string}</span>
//                     </NavLink>
//                   )
//                 })}
//               </NavGroup>
//             )
//           })}
//           {Array.isArray(afterNavLinks) &&
//             afterNavLinks.map((Component, i) => <Component key={i} />)}
//           <div className={`${baseClass}__controls`}>
//             <Logout tabIndex={!navOpen ? -1 : undefined} />
//           </div>
//         </nav>
//       </div>
//       <div className={`${baseClass}__header`}>
//         <div className={`${baseClass}__header-content`}>
//           <button
//             className={`${baseClass}__mobile-close`}
//             onClick={() => {
//               setNavOpen(false)
//             }}
//             tabIndex={!navOpen ? -1 : undefined}
//             type="button"
//           >
//             <Hamburger isActive />
//           </button>
//         </div>
//       </div>
//     </aside>
//   )
// }

// export const Navbar: React.FC = () => {
//   const {
//     admin: {
//       components: { Nav: CustomNav } = {
//         Nav: undefined,
//       },
//     } = {},
//   } = useConfig()

//   return <RenderCustomComponent CustomComponent={CustomNav} DefaultComponent={Nav} />
// }














 import React from 'react';

  const baseClass = 'nav'
 const Nav = () => { 
   return (
     <div className="custom-navbar">
       <div className="custom-elements">
            <h1>hello navbar</h1>
       </div>
     </div>
   );
 };

 export default Nav; 
