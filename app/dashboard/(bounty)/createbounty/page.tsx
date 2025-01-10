import CreateBountyForm from "@/components/bountysteps/createform";
import { getServerSideUser } from "@/lib/payload-utils";
import { cookies } from "next/headers";
import React from "react";


const CreateBounty = async () => {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);
  return <div>
    <CreateBountyForm user={user}/>
  </div>;
};

export default CreateBounty;
