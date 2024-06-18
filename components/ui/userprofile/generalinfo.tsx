"use client";

import { useState } from "react";
import InfoBox from "./infobox";
interface MenuItemProps {
  user: Record<string, any>;
}
const GeneralInfo = ({ user }: MenuItemProps) => {
  const [userData, setUserData] = useState(user);

  const onUpdate = (index: string, newValue: string) => {
    // Assuming you want to update the user data directly in this component
    const updatedUserData = { ...userData };
    updatedUserData[index] = newValue; // Assuming index corresponds to a key in user object
    setUserData(updatedUserData);
  };
  return (
    <>
      <div className="bg-card rounded-xl px-4 py-10">
        <div className=" mb-8 w-full ">
          <h2 className="text-2xl font-bold text-navy-700 dark:text-white">
            General Information
          </h2>
          <p className="mt-2 text-base text-slate-400">
            As we live, our hearts turn colder. Cause pain is what we go through
            as we become older. We get insulted by others, lose trust for those
            others. We get back stabbed by friends. It becomes harder for us to
            give others a hand. We get our heart broken by people we love, even
            that we give them all...
          </p>
        </div>
        {/* Cards */}
        <InfoBox user={user} onUpdate={onUpdate} />
      </div>
    </>
  );
};
export default GeneralInfo;
