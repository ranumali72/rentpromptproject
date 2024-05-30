import Image from "next/image";
import { getServerSideUser } from "@/lib/payload-utils";
import { cookies } from "next/headers";
import { User } from '@/server/payload-types'


const UserProfile = async () => {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);

  return (
    <>
      <div className="bg-card rounded-xl pb-3 mb-4">
        <div
          className="relative mt-1 flex h-40 w-full justify-center rounded-t-lg bg-cover pb-6"
          style={{ backgroundImage: `url('/img/community3.jpg')` }}
        >
          <div className="absolute -bottom-12 flex h-[87px] w-[87px] items-center justify-center rounded-full border-[4px] border-white bg-pink-400 dark:!border-navy-700">
            <Image
              width="2"
              height="20"
              className="h-full w-full rounded-full"
              src="/img/community3.jpg"
              alt=""
            />
          </div>
        </div>

        {/* Name and position */}
        <div className="mt-16 flex flex-col items-center">
          <h4 className="text-xl font-bold text-navy-700 dark:text-white">
            {user ? user.email : "  "}
            {user && user.id }
          </h4>
          <h5 className="text-base font-normal text-slate-400">
            {user ? user.role : "  "}
          </h5>
        </div>

        {/* Post followers */}
        <div className="my-4 flex gap-4 md:!gap-14 justify-center text-white">
          <div className="flex flex-col items-center justify-center">
            <h4 className="text-2xl font-bold text-navy-700 dark:text-white">
              17
            </h4>
            <p className="text-sm font-normal text-slate-400">
              Product listing
            </p>
          </div>
          <div className="flex flex-col items-center justify-center">
            <h4 className="text-2xl font-bold text-navy-700 dark:text-white">
              9.7K
            </h4>
            <p className="text-sm font-normal text-slate-400">Followers</p>
          </div>
          <div className="flex flex-col items-center justify-center">
            <h4 className="text-2xl font-bold text-navy-700 dark:text-white">
              434
            </h4>
            <p className="text-sm font-normal text-slate-400">Following</p>
          </div>
        </div>
      </div>
    </>
  );
};
export default UserProfile;
